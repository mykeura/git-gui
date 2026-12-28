// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT

/** Each graph owns its lock and offset. Disposing it also discards late
 * responses, including errors, after a repository or refs change. */
export function createPager(fetchPage, setState) {
  let disposed = false
  let busy = false
  let offset = 0
  let hasMore = true

  async function loadMore() {
    if (disposed || busy || !hasMore) return
    busy = true
    if (offset) setState(s => ({ ...s, loadingMore: true }))
    try {
      const page = await fetchPage(offset)
      if (disposed) return
      offset += page.commits.length
      hasMore = page.hasMore
      setState(s => ({
        commits: [...s.commits, ...page.commits],
        hasMore: page.hasMore,
        loading: false,
        loadingMore: false,
        error: null,
      }))
    } catch (error) {
      if (!disposed) setState(s => ({ ...s, loading: false, loadingMore: false, error }))
    } finally {
      busy = false
    }
  }

  return { loadMore, dispose: () => { disposed = true } }
}
