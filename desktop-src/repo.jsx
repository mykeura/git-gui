// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT
/**
 * Git Gui data hooks. `/repo` is the cheap poll (15 s + window focus); its
 * `refsHash` fingerprints every ref, so the expensive `/graph` fetch only
 * re-runs when refs actually move. Pagination is manual (`useInfiniteQuery`
 * isn't in the SDK surface): `useCommitGraph` accumulates pages and resets
 * whenever cwd or refsHash changes.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { host, usePluginI18n, useQuery, useValue } from '@hermes/plugin-sdk'

import { getGraph, getRepo } from './api'
import { BackendGate, repoStatus } from './gate'
import { createPager } from './pagination'

const PAGE = 500

export function useRepo(cwd) {
  return useQuery({
    queryKey: ['git-gui', 'repo', cwd],
    queryFn: () => getRepo(cwd),
    enabled: Boolean(cwd),
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  })
}

const EMPTY = { commits: [], hasMore: false, loading: true, loadingMore: false, error: null }

export function useCommitGraph(cwd, enabled, refsHash) {
  const [state, setState] = useState(EMPTY)
  const pager = useRef(null)

  useEffect(() => {
    setState(EMPTY)
    if (!cwd || !enabled) return
    const current = createPager(offset => getGraph(cwd, offset, PAGE), setState)
    pager.current = current
    current.loadMore()
    return () => {
      current.dispose()
      pager.current = null
    }
  }, [cwd, enabled, refsHash])

  const loadMore = useCallback(() => pager.current?.loadMore(), [])

  return { ...state, loadMore }
}

export function useGitGui() {
  const cwd = useValue(host.state.cwd)
  const repoQuery = useRepo(cwd)
  const status = repoStatus(cwd, repoQuery)
  const repo = repoQuery.data
  const graph = useCommitGraph(cwd, status === 'ok', repo?.refsHash)
  return { cwd, repo, repoQuery, status, graph }
}

export function RepoSummary() {
  const t = usePluginI18n('git-gui')
  const { repo, repoQuery, status, graph } = useGitGui()

  return (
    <BackendGate
      status={status}
      message={repoQuery.error?.message}
      onRetry={() => repoQuery.refetch()}
    >
      <div className="gg-repo">
        <div className="gg-repo-name">{repo?.name}</div>
        <div className="gg-repo-sub">
          {repo?.empty ? t('emptyRepo') : repo?.branch ?? t('detached')}
          {graph.commits.length ? ` · ${t('commitCount', graph.commits.length)}${graph.hasMore ? '+' : ''}` : ''}
        </div>
      </div>
    </BackendGate>
  )
}
