# Changelog

## 0.1.5

- Fixed: diffs now work for files whose names look like options or path patterns, for renamed files compared against their source parent, and for repositories using SHA-256 commit IDs. Binary detection only matches Git's real binary markers instead of text that happens to mention "Binary files", and a repository with an unborn branch but history on another branch is no longer shown as empty.
- Fixed: moving to another repository resets the selected commit, drawer and compare state, and stale pagination responses are discarded so an older load can't overwrite a newer graph.
- Fixed: HTTP status errors from the Hermes Webapp are recognized the same way as Electron's, so error messages show the backend's detail.
- Dev: layout benchmarks are more stable (uncached runs with a median budget).

## 0.1.4

- New: read-only upstream drift in the page header — ahead/behind counters show how many local commits are not pushed and how many remote commits are not pulled, with a tooltip naming the upstream. Strictly read-only: no fetch, so the numbers are as fresh as your last fetch, and the pair is hidden when the branch has no upstream. The new strings ship in all nine locales.
- Fixed: the graph column no longer clips its heading at narrow widths or with a single lane — cells, column head and resizer now share one geometry with a minimum width — and the header controls (remotes toggle, refresh) moved left of the spacer so a long repository or branch name can't slide them under the window buttons.
- Column headings gained hover tooltips, and the layout geometry is covered by tests.

## 0.1.3

- Fixed: texts in the side pane, the `/git-gui` page, the commit drawer, and the empty states now appear properly translated in all nine languages instead of showing raw key codes.
- Compare merge commits against any parent: on a merge commit you can now see which parent the changes are being compared against and switch between parents right from the commit summary or the diff view. The filename stays visible above the diff, a clear notice tells you when a file has no changes against the selected parent, and switching parents keeps your place instead of sending you back to the top.
- Keyboard navigation and smoother interaction: you can now move through and open commits and files with the keyboard, and adjust the column dividers with the arrow keys.

A warm thank-you to borrowjack and AnoncracyHQ for their valuable feedback, which helped identify and shape these fixes and improvements.

## 0.1.2

- git subprocesses now receive a minimal allowlisted environment (no inherited API keys); diffs disable external diff/textconv helpers.

## 0.1.1

- Fixed: the page and pane crashed with "Cannot read properties of null (reading 'scrollTop')" while scrolling or loading more history.
- Fixed: the list now measures its real height (it was stuck at 600px).
- Fixed: the column resizers no longer error on mouse release and no longer select text.
- Docs: rewritten user README with screenshots.
- Dev: demo-repo + screenshot scripts, smoke harness.
- Fixed: branches created one after another no longer share the same color.

## 0.1.0

- Read-only lane-based commit graph for Hermes Desktop: compact right-sidebar pane and a full `/git-gui` page (BRANCH / TAG | GRAPH | COMMIT MESSAGE).
- Commit detail drawer: message, author/committer, parents, changed files (path/tree), per-file unified diff, binary/truncated notices.
- Python read-only backend (`/repo`, `/graph`, `/refs`, `/commit`, `/diff`) with polling via a `refsHash` fingerprint — history re-reads only when refs move.
- Nine locales (en, es, fr, de, ru, ja, zh, zh-hant, ar) with RTL support; theme-aware colors from the Hermes palette.
