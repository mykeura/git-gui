# SPDX-FileCopyrightText: 2026 Miguel Euraque
# SPDX-License-Identifier: MIT

"""End-to-end tests for dashboard/plugin_api.py against a real git repo."""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "dashboard"))

import plugin_api  # noqa: E402

app = FastAPI()
app.include_router(plugin_api.router)
client = TestClient(app)


def git(repo: Path, *args: str) -> str:
    proc = subprocess.run(
        ["git", "-c", "user.name=Tester", "-c", "user.email=t@example.com",
         "-c", "core.quotepath=off", *args],
        cwd=repo, capture_output=True, text=True, check=True,
    )
    return proc.stdout.strip()


def write(repo: Path, name: str, content: bytes | str) -> None:
    path = repo / name
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(content, bytes):
        path.write_bytes(content)
    else:
        path.write_text(content)


@pytest.fixture()
def repo(tmp_path: Path) -> Path:
    r = tmp_path / "proj"
    r.mkdir()
    git(r, "init", "-b", "main")

    # c1 on main: a.txt, obsolete.txt
    write(r, "a.txt", "alpha\n")
    write(r, "obsolete.txt", "old\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "initial commit")
    c1 = git(r, "rev-parse", "HEAD")
    git(r, "tag", "v0.1")  # lightweight tag on c1
    git(r, "update-ref", "refs/remotes/origin/main", c1)  # a remote ref without a remote

    # feature branch: two commits
    git(r, "checkout", "-b", "feature")
    write(r, "feat.txt", "feat one\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "feature one")
    write(r, "a.txt", "alpha feature edit\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "feature two")

    # unmerged branch off c1
    git(r, "checkout", "-b", "unmerged", c1)
    write(r, "solo.txt", "solo\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "unmerged work")

    # main: rename a.txt->moved.txt (a.txt has the feature edit in the merge;
    # do the rename after merging so the rename is detected cleanly)
    git(r, "checkout", "main")
    git(r, "merge", "--no-ff", "-m", "merge feature", "feature")
    git(r, "mv", "a.txt", "moved.txt")
    git(r, "rm", "-q", "obsolete.txt")
    write(r, "bin.dat", b"\x00\x01\x02\x00\xff binary\x00")
    git(r, "add", "-A")
    git(r, "commit", "-m", "rename, delete and binary")
    git(r, "tag", "-a", "-m", "release", "v1.0")  # annotated tag on HEAD
    return r


@pytest.fixture()
def empty_repo(tmp_path: Path) -> Path:
    r = tmp_path / "empty"
    r.mkdir()
    git(r, "init", "-b", "main")
    return r


@pytest.fixture()
def merge_repo(tmp_path: Path) -> Path:
    """Two-parent merge where each side contributes a distinct file:
    diffing against parent 1 shows ``side.txt``, against parent 2 ``main.txt``."""
    r = tmp_path / "merge"
    r.mkdir()
    git(r, "init", "-b", "main")
    write(r, "base.txt", "base\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "base commit")

    git(r, "checkout", "-b", "side")
    write(r, "side.txt", "from side\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "side work")

    git(r, "checkout", "main")
    write(r, "main.txt", "from main\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "main work")
    git(r, "merge", "--no-ff", "-m", "merge side into main", "side")
    return r


@pytest.fixture()
def octopus_repo(tmp_path: Path) -> Path:
    """Three-parent octopus merge: main's own commit plus two side branches,
    each adding one distinct file."""
    r = tmp_path / "octopus"
    r.mkdir()
    git(r, "init", "-b", "main")
    write(r, "base.txt", "base\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "base commit")
    write(r, "main.txt", "from main\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "main work")

    git(r, "checkout", "-b", "one")
    write(r, "one.txt", "from one\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "one work")

    git(r, "checkout", "-b", "two", "main")
    write(r, "two.txt", "from two\n")
    git(r, "add", "-A")
    git(r, "commit", "-m", "two work")

    git(r, "checkout", "main")
    git(r, "merge", "--no-ff", "-m", "octopus merge", "one", "two")
    return r


def parent_shas(repo: Path, rev: str = "HEAD") -> list[str]:
    return git(repo, "show", "-s", "--format=%P", rev).split()


def get_commit(repo: Path, sha: str, parent: str | None = None):
    params = {"cwd": str(repo), "sha": sha}
    if parent is not None:  # keep "" / " " so they reach the endpoint
        params["parent"] = parent
    return client.get("/commit", params=params)


def get_diff(repo: Path, sha: str, path: str, parent: str | None = None):
    params = {"cwd": str(repo), "sha": sha, "path": path}
    if parent is not None:
        params["parent"] = parent
    return client.get("/diff", params=params)


def changed_paths(body: dict) -> set[str]:
    return {f["path"] for f in body["files"]}


def detail(resp) -> dict:
    body = resp.json()["detail"]
    assert isinstance(body, dict) and "code" in body
    return body


# --- /repo ------------------------------------------------------------------


def test_repo_not_a_repo(tmp_path: Path):
    resp = client.get("/repo", params={"cwd": str(tmp_path)})
    assert resp.status_code == 200
    assert resp.json()["isRepo"] is False
    assert resp.json()["upstream"] is None
    assert resp.json()["ahead"] is None
    assert resp.json()["behind"] is None


def test_repo_empty(empty_repo: Path):
    body = client.get("/repo", params={"cwd": str(empty_repo)}).json()
    assert body["isRepo"] is True
    assert body["root"] == str(empty_repo)
    assert body["head"] is None and body["branch"] == "main"
    assert body["detached"] is False and body["empty"] is True
    assert body["refsHash"]
    assert body["upstream"] is None and body["ahead"] is None and body["behind"] is None


def test_repo_summary(repo: Path):
    body = client.get("/repo", params={"cwd": str(repo)}).json()
    assert body["isRepo"] is True
    assert body["root"] == str(repo)
    assert body["name"] == "proj"
    assert body["branch"] == "main"
    assert body["detached"] is False
    assert body["empty"] is False
    assert len(body["head"]) == 40


def test_repo_from_subdir(repo: Path):
    sub = repo / "deep" / "nested"
    sub.mkdir(parents=True)
    body = client.get("/repo", params={"cwd": str(sub)}).json()
    assert body["isRepo"] is True and body["root"] == str(repo)


def test_repo_refs_hash_changes_on_commit(repo: Path):
    first = client.get("/repo", params={"cwd": str(repo)}).json()["refsHash"]
    again = client.get("/repo", params={"cwd": str(repo)}).json()["refsHash"]
    assert first and first == again
    write(repo, "another.txt", "more\n")
    git(repo, "add", "-A")
    git(repo, "commit", "-m", "another")
    after = client.get("/repo", params={"cwd": str(repo)}).json()["refsHash"]
    assert after != first


def test_repo_refs_hash_changes_on_branch_switch(repo: Path):
    first = client.get("/repo", params={"cwd": str(repo)}).json()["refsHash"]
    git(repo, "checkout", "feature")
    after = client.get("/repo", params={"cwd": str(repo)}).json()["refsHash"]
    assert after != first
    git(repo, "checkout", "main")


# --- /repo upstream ahead/behind ---------------------------------------------


def tracking_clone(tmp_path: Path) -> tuple[Path, Path]:
    """``(clone, bare_remote)`` — a clone of a local bare remote whose ``main``
    tracks ``origin/main``. Filesystem-only: no network involved."""
    remote = tmp_path / "remote.git"
    git(tmp_path, "init", "--bare", "-b", "main", str(remote))
    seed = tmp_path / "seed"
    seed.mkdir()
    git(seed, "init", "-b", "main")
    write(seed, "base.txt", "base\n")
    git(seed, "add", "-A")
    git(seed, "commit", "-m", "base")
    git(seed, "remote", "add", "origin", str(remote))
    git(seed, "push", "-u", "origin", "main")
    clone = tmp_path / "clone"
    git(tmp_path, "clone", str(remote), str(clone))
    return clone, remote


def land_on_remote(tmp_path: Path, remote: Path, tag: str, count: int = 1) -> None:
    """Push ``count`` commits onto the bare remote's ``main`` via a peer clone."""
    peer = tmp_path / f"peer-{tag}"
    git(tmp_path, "clone", str(remote), str(peer))
    for i in range(count):
        write(peer, f"{tag}-{i}.txt", f"{tag} {i}\n")
        git(peer, "add", "-A")
        git(peer, "commit", "-m", f"{tag} {i}")
    git(peer, "push", "origin", "main")


def local_commits(repo: Path, tag: str, count: int = 1) -> None:
    for i in range(count):
        write(repo, f"{tag}-{i}.txt", f"{tag} {i}\n")
        git(repo, "add", "-A")
        git(repo, "commit", "-m", f"{tag} {i}")


def repo_status(path: Path) -> dict:
    body = client.get("/repo", params={"cwd": str(path)}).json()
    assert body["isRepo"] is True
    return body


def tracking_state(path: Path) -> tuple[str | None, int | None, int | None]:
    body = repo_status(path)
    return body["upstream"], body["ahead"], body["behind"]


def test_repo_upstream_missing_dir(tmp_path: Path):
    body = client.get("/repo", params={"cwd": str(tmp_path / "nope")}).json()
    assert body["isRepo"] is False
    assert body["upstream"] is None and body["ahead"] is None and body["behind"] is None


def test_repo_upstream_empty_repo(empty_repo: Path):
    body = repo_status(empty_repo)
    assert body["head"] is None
    assert (body["upstream"], body["ahead"], body["behind"]) == (None, None, None)


def test_repo_upstream_detached_head(tmp_path: Path):
    clone, _ = tracking_clone(tmp_path)
    git(clone, "checkout", "--detach", "HEAD")
    body = repo_status(clone)
    assert body["detached"] is True
    assert (body["upstream"], body["ahead"], body["behind"]) == (None, None, None)


def test_repo_upstream_branch_without_upstream(tmp_path: Path):
    clone, _ = tracking_clone(tmp_path)
    git(clone, "checkout", "-b", "local-only")
    body = repo_status(clone)
    assert body["branch"] == "local-only"
    assert (body["upstream"], body["ahead"], body["behind"]) == (None, None, None)


def test_repo_upstream_in_sync(tmp_path: Path):
    clone, _ = tracking_clone(tmp_path)
    assert tracking_state(clone) == ("origin/main", 0, 0)


def test_repo_upstream_local_ahead(tmp_path: Path):
    clone, _ = tracking_clone(tmp_path)
    local_commits(clone, "local", 2)
    assert tracking_state(clone) == ("origin/main", 2, 0)


def test_repo_upstream_behind(tmp_path: Path):
    clone, remote = tracking_clone(tmp_path)
    land_on_remote(tmp_path, remote, "remote", 2)
    git(clone, "fetch", "origin")
    assert tracking_state(clone) == ("origin/main", 0, 2)


def test_repo_upstream_diverged(tmp_path: Path):
    clone, remote = tracking_clone(tmp_path)
    local_commits(clone, "local", 2)
    land_on_remote(tmp_path, remote, "remote", 1)
    git(clone, "fetch", "origin")
    assert tracking_state(clone) == ("origin/main", 2, 1)


def test_upstream_status_short_circuits(repo: Path):
    """No HEAD (unborn) or no branch (detached) skips the git probes entirely."""
    head = git(repo, "rev-parse", "HEAD")
    assert plugin_api._upstream_status(str(repo), None, "main") == (None, None, None)
    assert plugin_api._upstream_status(str(repo), head, None) == (None, None, None)


# --- /graph -----------------------------------------------------------------


def test_graph_commits_and_refs(repo: Path):
    body = client.get("/graph", params={"cwd": str(repo)}).json()
    commits = body["commits"]
    assert len(commits) == 6  # c1, 2 feature, 1 unmerged, merge, rename/bin commit
    assert commits[0]["subject"] == "rename, delete and binary"
    merge = next(c for c in commits if c["subject"] == "merge feature")
    assert len(merge["parents"]) == 2

    top = commits[0]
    names = {(r["type"], r["name"]): r for r in top["refs"]}
    assert ("head", "HEAD") in names and names[("head", "HEAD")]["current"] is True
    assert ("branch", "main") in names and names[("branch", "main")]["current"] is True
    assert ("tag", "v1.0") in names

    c1 = next(c for c in commits if c["subject"] == "initial commit")
    c1_names = {(r["type"], r["name"]) for r in c1["refs"]}
    assert ("tag", "v0.1") in c1_names
    assert ("remote", "origin/main") in c1_names


def test_graph_empty_repo(empty_repo: Path):
    body = client.get("/graph", params={"cwd": str(empty_repo)}).json()
    assert body == {"commits": [], "hasMore": False}


def test_graph_pagination(repo: Path):
    page1 = client.get("/graph", params={"cwd": str(repo), "limit": 3}).json()
    assert len(page1["commits"]) == 3 and page1["hasMore"] is True
    page2 = client.get(
        "/graph",
        params={"cwd": str(repo), "limit": 3, "skip": 3},
    ).json()
    assert len(page2["commits"]) == 3 and page2["hasMore"] is False
    page3 = client.get(
        "/graph",
        params={"cwd": str(repo), "limit": 3, "skip": 6},
    ).json()
    assert len(page3["commits"]) == 0 and page3["hasMore"] is False
    seen = {c["sha"] for c in page1["commits"] + page2["commits"]}
    assert len(seen) == 6


def test_graph_not_a_repo(tmp_path: Path):
    resp = client.get("/graph", params={"cwd": str(tmp_path)})
    assert resp.status_code == 404
    assert detail(resp)["code"] == "not_a_repo"


# --- /refs ------------------------------------------------------------------


def test_refs(repo: Path):
    body = client.get("/refs", params={"cwd": str(repo)}).json()
    branches = {b["name"]: b for b in body["branches"]}
    assert set(branches) == {"main", "feature", "unmerged"}
    assert branches["main"]["current"] is True
    assert branches["feature"]["current"] is False
    assert branches["main"]["upstream"] is None
    assert [r["name"] for r in body["remotes"]] == ["origin/main"]

    tags = {t["name"]: t["sha"] for t in body["tags"]}
    assert set(tags) == {"v0.1", "v1.0"}
    c1 = git(repo, "rev-list", "-n", "1", "v0.1")
    head = git(repo, "rev-parse", "HEAD")
    assert tags["v0.1"] == c1
    assert tags["v1.0"] == head  # annotated tag peeled to the commit


# --- /commit ----------------------------------------------------------------


def test_commit_detail(repo: Path):
    head = git(repo, "rev-parse", "HEAD")
    body = client.get("/commit", params={"cwd": str(repo), "sha": head}).json()
    assert body["sha"] == head
    assert body["subject"] == "rename, delete and binary"
    assert body["author"]["name"] == "Tester"
    assert body["committer"]["email"] == "t@example.com"

    files = {f["path"]: f for f in body["files"]}
    assert files["moved.txt"]["status"] == "R"
    assert files["moved.txt"]["oldPath"] == "a.txt"
    assert files["obsolete.txt"]["status"] == "D"
    assert files["bin.dat"]["status"] == "A"
    assert files["bin.dat"]["additions"] is None  # binary
    assert files["bin.dat"]["deletions"] is None
    assert isinstance(files["moved.txt"]["additions"], (int, type(None)))


def test_commit_root(repo: Path):
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
    body = client.get("/commit", params={"cwd": str(repo), "sha": root_sha}).json()
    assert body["parents"] == []
    assert body["subject"] == "initial commit"
    statuses = {f["path"]: f["status"] for f in body["files"]}
    assert statuses == {"a.txt": "A", "obsolete.txt": "A"}


def test_commit_merge_parents(repo: Path):
    merge_sha = git(repo, "rev-list", "--merges", "-n", "1", "HEAD")
    body = client.get("/commit", params={"cwd": str(repo), "sha": merge_sha}).json()
    assert len(body["parents"]) == 2
    # files diffed against the FIRST parent: the feature work landed by the merge
    assert "feat.txt" in {f["path"] for f in body["files"]}


def test_commit_bad_sha(repo: Path):
    resp = client.get("/commit", params={"cwd": str(repo), "sha": "notasha!!"})
    assert resp.status_code == 400
    assert detail(resp)["code"] == "bad_request"


def test_commit_unknown_sha(repo: Path):
    resp = client.get("/commit", params={"cwd": str(repo), "sha": "deadbeef" * 5})
    assert resp.status_code == 404
    assert detail(resp)["code"] == "not_found"


# --- /diff ------------------------------------------------------------------


def test_diff_text_file(repo: Path):
    head = git(repo, "rev-parse", "HEAD")
    body = client.get("/diff", params={"cwd": str(repo), "sha": head, "path": "moved.txt"}).json()
    assert body["binary"] is False
    assert body["truncated"] is False
    assert "rename from a.txt" in body["diff"]
    assert "rename to moved.txt" in body["diff"]
    assert "new file mode" not in body["diff"]


def test_diff_rename_source_becomes_directory(repo: Path):
    git(repo, "mv", "moved.txt", "new.txt")
    write(repo, "moved.txt/unrelated", "unrelated content\n")
    git(repo, "add", "-A")
    git(repo, "commit", "-m", "reuse old filename as a directory")
    head = git(repo, "rev-parse", "HEAD")
    patch = get_diff(repo, head, "new.txt").json()["diff"]
    assert "rename from moved.txt" in patch
    assert "rename to new.txt" in patch
    assert "unrelated" not in patch


def test_diff_binary(repo: Path):
    head = git(repo, "rev-parse", "HEAD")
    body = client.get("/diff", params={"cwd": str(repo), "sha": head, "path": "bin.dat"}).json()
    assert body["binary"] is True


def test_diff_root_commit(repo: Path):
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
    body = client.get("/diff", params={"cwd": str(repo), "sha": root_sha, "path": "a.txt"}).json()
    assert "+alpha" in body["diff"]
    assert body["binary"] is False


def test_diff_truncation(repo: Path, monkeypatch):
    monkeypatch.setattr(plugin_api, "_DIFF_CAP_BYTES", 64)
    head = git(repo, "rev-parse", "HEAD")
    body = client.get("/diff", params={"cwd": str(repo), "sha": head, "path": "moved.txt"}).json()
    assert body["truncated"] is True
    assert len(body["diff"]) <= 64


def test_diff_unknown_sha(repo: Path):
    resp = client.get("/diff", params={"cwd": str(repo), "sha": "deadbeef" * 5, "path": "a.txt"})
    assert resp.status_code == 404
    assert detail(resp)["code"] == "not_found"


@pytest.mark.parametrize("root_commit", [True, False])
@pytest.mark.parametrize("name", ["-foo", "foo*", "foo?", "foo[1]", ":(glob)foo*"])
def test_diff_literal_filename(tmp_path: Path, name: str, root_commit: bool):
    git(tmp_path, "init", "-b", "main")
    if not root_commit:
        git(tmp_path, "commit", "--allow-empty", "-m", "base")
    write(tmp_path, name, "selected\n")
    write(tmp_path, "foo1", "unrelated\n")
    git(tmp_path, "add", "-A")
    git(tmp_path, "commit", "-m", "add files")
    head = git(tmp_path, "rev-parse", "HEAD")
    resp = client.get("/diff", params={"cwd": str(tmp_path), "sha": head, "path": name})
    assert resp.status_code == 200
    patch = resp.json()["diff"]
    assert "+selected" in patch
    assert "unrelated" not in patch


def test_diff_binary_markers_in_text(repo: Path):
    write(repo, "notes.txt", "Binary files a and b differ\nGIT binary patch\n")
    git(repo, "add", "notes.txt")
    git(repo, "commit", "-m", "document binary patches")
    head = git(repo, "rev-parse", "HEAD")
    body = client.get("/diff", params={"cwd": str(repo), "sha": head, "path": "notes.txt"}).json()
    assert body["binary"] is False
    assert "+Binary files a and b differ" in body["diff"]


# --- selectable merge parent ------------------------------------------------


def test_diff_tree_accepts_no_textconv_flag(repo: Path):
    """``--no-textconv`` must be a valid ``diff-tree`` option (else git exits
    non-zero and ``_run_git`` raises ``git_failed``)."""
    head = git(repo, "rev-parse", "HEAD")
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]

    from_parent = plugin_api._diff_tree(str(repo), head, root_sha, ["--name-status"])
    assert "moved.txt" in from_parent and "obsolete.txt" in from_parent

    from_root = plugin_api._diff_tree(str(repo), root_sha, None, ["--name-status"])
    assert "a.txt" in from_root and "obsolete.txt" in from_root


def test_diff_disables_textconv_helpers(merge_repo: Path, tmp_path: Path):
    """A configured textconv driver must never run behind ``/diff``."""
    helper = tmp_path / "textconv.sh"
    helper.write_text("#!/bin/sh\nprintf 'CONVERTED\\n'\n")
    helper.chmod(0o755)
    git(merge_repo, "config", "diff.fake.textconv", str(helper))
    write(merge_repo, ".gitattributes", "*.txt diff=fake\n")

    head = git(merge_repo, "rev-parse", "HEAD")
    body = get_diff(merge_repo, head, "side.txt", "1").json()
    assert body["binary"] is False and body["empty"] is False
    assert "CONVERTED" not in body["diff"]
    assert "+from side" in body["diff"]


def test_commit_merge_default_is_first_parent(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    p1, p2 = parent_shas(merge_repo)

    body = get_commit(merge_repo, head).json()
    assert body["parents"] == [p1, p2]
    assert body["parent"] == p1
    assert body["parentIndex"] == 1
    assert changed_paths(body) == {"side.txt"}
    assert {f["path"]: f["status"] for f in body["files"]} == {"side.txt": "A"}


def test_commit_merge_parent_index_selects_file_list(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    p1, p2 = parent_shas(merge_repo)
    default = get_commit(merge_repo, head).json()

    first = get_commit(merge_repo, head, "1").json()
    assert first["parent"] == p1 and first["parentIndex"] == 1
    assert changed_paths(first) == {"side.txt"}
    assert first["files"] == default["files"]

    second = get_commit(merge_repo, head, "2").json()
    assert second["parent"] == p2 and second["parentIndex"] == 2
    assert changed_paths(second) == {"main.txt"}
    assert {f["path"]: f["status"] for f in second["files"]} == {"main.txt": "A"}


def test_commit_merge_parent_by_full_and_abbreviated_sha(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    p2 = parent_shas(merge_repo)[1]

    by_full = get_commit(merge_repo, head, p2).json()
    assert by_full["parent"] == p2 and by_full["parentIndex"] == 2
    assert changed_paths(by_full) == {"main.txt"}

    for abbrev in (p2[:8], p2[:12]):
        body = get_commit(merge_repo, head, abbrev).json()
        assert body["parent"] == p2 and body["parentIndex"] == 2
        assert body["files"] == by_full["files"]


def test_diff_merge_default_matches_first_parent(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    default = get_diff(merge_repo, head, "side.txt").json()
    explicit = get_diff(merge_repo, head, "side.txt", "1").json()
    assert default["parent"] == explicit["parent"] == parent_shas(merge_repo)[0]
    assert default["parentIndex"] == 1
    assert default["diff"] == explicit["diff"]
    assert default["empty"] is False


def test_diff_merge_parent_switching(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    p1, p2 = parent_shas(merge_repo)

    first = get_diff(merge_repo, head, "side.txt", "1").json()
    assert first["parent"] == p1 and first["parentIndex"] == 1
    assert first["empty"] is False and first["binary"] is False
    assert "+from side" in first["diff"]

    # side.txt is exactly the file parent 2 introduced: no changes against it
    second = get_diff(merge_repo, head, "side.txt", "2").json()
    assert second["parent"] == p2 and second["parentIndex"] == 2
    assert second["empty"] is True
    assert second["diff"] == ""
    assert second["binary"] is False and second["truncated"] is False

    # mirrored: main.txt is unchanged against parent 1, changed against parent 2
    mirror_first = get_diff(merge_repo, head, "main.txt", "1").json()
    assert mirror_first["empty"] is True and mirror_first["diff"] == ""
    mirror_second = get_diff(merge_repo, head, "main.txt", "2").json()
    assert mirror_second["empty"] is False and "+from main" in mirror_second["diff"]


def test_octopus_commit_parents(octopus_repo: Path):
    head = git(octopus_repo, "rev-parse", "HEAD")
    parents = parent_shas(octopus_repo)
    assert len(parents) == 3

    expected = {1: {"one.txt", "two.txt"}, 2: {"two.txt"}, 3: {"one.txt"}}
    for idx, paths in expected.items():
        body = get_commit(octopus_repo, head, str(idx)).json()
        assert body["parent"] == parents[idx - 1]
        assert body["parentIndex"] == idx
        assert changed_paths(body) == paths

    default = get_commit(octopus_repo, head).json()
    assert default["parent"] == parents[0] and default["parentIndex"] == 1


def test_octopus_diff_parents(octopus_repo: Path):
    head = git(octopus_repo, "rev-parse", "HEAD")
    parents = parent_shas(octopus_repo)

    vs_first = get_diff(octopus_repo, head, "one.txt", "1").json()
    assert vs_first["parent"] == parents[0] and vs_first["parentIndex"] == 1
    assert vs_first["empty"] is False and "+from one" in vs_first["diff"]

    # parent 2 is the branch that introduced one.txt
    vs_second = get_diff(octopus_repo, head, "one.txt", "2").json()
    assert vs_second["parent"] == parents[1] and vs_second["parentIndex"] == 2
    assert vs_second["empty"] is True and vs_second["diff"] == ""

    vs_third = get_diff(octopus_repo, head, "one.txt", "3").json()
    assert vs_third["parent"] == parents[2] and vs_third["parentIndex"] == 3
    assert vs_third["empty"] is False and "+from one" in vs_third["diff"]


def test_commit_root_reports_no_parent(repo: Path):
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
    body = get_commit(repo, root_sha).json()
    assert body["parents"] == []
    assert body["parent"] is None and body["parentIndex"] is None


def test_commit_root_rejects_explicit_parent(repo: Path):
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
    resp = get_commit(repo, root_sha, "1")
    assert resp.status_code == 400
    assert detail(resp)["code"] == "bad_request"
    assert "root commit" in detail(resp)["message"]


def test_diff_root_reports_no_parent(repo: Path):
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
    body = get_diff(repo, root_sha, "a.txt").json()
    assert body["parent"] is None and body["parentIndex"] is None
    assert body["empty"] is False and "+alpha" in body["diff"]


def test_diff_root_rejects_explicit_parent(repo: Path):
    root_sha = git(repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]
    resp = get_diff(repo, root_sha, "a.txt", "1")
    assert resp.status_code == 400
    assert detail(resp)["code"] == "bad_request"


@pytest.mark.parametrize("parent", ["0", "-1", "3", "", " ", "HEAD~1", "deadbeef" * 5])
def test_commit_invalid_parent_rejected(merge_repo: Path, parent: str):
    head = git(merge_repo, "rev-parse", "HEAD")
    resp = get_commit(merge_repo, head, parent)
    assert resp.status_code == 400
    assert detail(resp)["code"] == "bad_request"


@pytest.mark.parametrize("parent", ["0", "-1", "3", "", " ", "HEAD~1", "deadbeef" * 5])
def test_diff_invalid_parent_rejected(merge_repo: Path, parent: str):
    head = git(merge_repo, "rev-parse", "HEAD")
    resp = get_diff(merge_repo, head, "side.txt", parent)
    assert resp.status_code == 400
    assert detail(resp)["code"] == "bad_request"


def test_parent_must_be_a_direct_parent(merge_repo: Path):
    """A valid, existing commit that is merely an ancestor is not selectable."""
    head = git(merge_repo, "rev-parse", "HEAD")
    root_sha = git(merge_repo, "rev-list", "--max-parents=0", "HEAD").splitlines()[0]

    for resp in (
        get_commit(merge_repo, head, root_sha),
        get_commit(merge_repo, head, root_sha[:8]),
        get_diff(merge_repo, head, "base.txt", root_sha),
    ):
        assert resp.status_code == 400
        assert detail(resp)["code"] == "bad_request"
        assert "not a parent" in detail(resp)["message"]


def test_parent_index_out_of_range_reports_index(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    body = detail(get_commit(merge_repo, head, "3"))
    assert body["message"] == "parent index out of range: 3"


def test_empty_parent_reports_invalid(merge_repo: Path):
    head = git(merge_repo, "rev-parse", "HEAD")
    for value in ("", "   "):
        assert detail(get_commit(merge_repo, head, value))["message"] == "invalid parent"


# --- git env ----------------------------------------------------------------


def test_git_env_is_allowlisted(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "secret")
    monkeypatch.setenv("GIT_DIR", "/bogus")
    env = plugin_api._git_env()
    assert "OPENAI_API_KEY" not in env
    assert "GIT_DIR" not in env
    assert "PATH" in env
    assert env["GIT_TERMINAL_PROMPT"] == "0"


def test_git_env_is_computed_per_call(monkeypatch):
    monkeypatch.setenv("PATH", os.environ["PATH"] + os.pathsep + "/git-gui-test-path")
    assert plugin_api._git_env()["PATH"] == os.environ["PATH"]
    assert plugin_api._git_env()["PATH"].endswith("/git-gui-test-path")


def test_sha256_commit_ids_are_accepted(tmp_path: Path):
    r = tmp_path / "sha256"
    r.mkdir()
    git(r, "init", "--object-format=sha256", "-b", "main")
    write(r, "file.txt", "sha256 commit\n")
    git(r, "add", "file.txt")
    git(r, "commit", "-m", "sha256 commit")

    head = git(r, "rev-parse", "HEAD")
    assert len(head) == 64
    body = get_commit(r, head)
    assert body.status_code == 200
    assert body.json()["sha"] == head
    assert "+sha256 commit" in get_diff(r, head, "file.txt").json()["diff"]

    write(r, "file.txt", "next version\n")
    git(r, "commit", "-am", "second")
    tip = git(r, "rev-parse", "HEAD")
    assert get_commit(r, tip, head).json()["parent"] == head
    assert "+next version" in get_diff(r, tip, "file.txt", head).json()["diff"]


def test_unborn_orphan_branch_does_not_hide_other_history(tmp_path: Path):
    r = tmp_path / "orphan"
    r.mkdir()
    git(r, "init", "-b", "main")
    write(r, "file.txt", "history on main\n")
    git(r, "add", "file.txt")
    git(r, "commit", "-m", "history on main")
    git(r, "checkout", "--orphan", "fresh")

    body = client.get("/repo", params={"cwd": str(r)}).json()
    assert body["branch"] == "fresh"
    assert body["head"] is None
    assert body["empty"] is False

    graph = client.get("/graph", params={"cwd": str(r)}).json()
    assert any(c["subject"] == "history on main" for c in graph["commits"])
