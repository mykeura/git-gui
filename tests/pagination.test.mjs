// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict'
import { test } from 'node:test'

import { createPager } from '../desktop-src/pagination.js'

for (const outcome of ['resolve', 'reject']) {
  test(`a stale page cannot unlock a new graph on ${outcome}`, async () => {
    let state
    const requests = []
    function startGraph() {
      state = { commits: [], loading: true }
      return createPager(offset => new Promise((resolve, reject) => {
        requests.push({ offset, resolve, reject })
      }), update => { state = update(state) })
    }

    const old = startGraph()
    const first = old.loadMore()
    requests[0].resolve({ commits: ['old'], hasMore: true })
    await first
    const stale = old.loadMore()
    old.dispose()

    const current = startGraph()
    const initial = current.loadMore()
    requests[2].resolve({ commits: ['a'], hasMore: true })
    await initial
    const pending = current.loadMore()
    if (outcome === 'reject') requests[1].reject(new Error('stale'))
    else requests[1].resolve({ commits: ['obsolete'], hasMore: false })
    await stale
    assert.equal(state.loadingMore, true)
    assert.equal(state.error, null)
    current.loadMore()
    assert.deepEqual(requests.map(r => r.offset), [0, 1, 0, 1])
    requests[3].resolve({ commits: ['b'], hasMore: false })
    await pending
    assert.deepEqual(state.commits, ['a', 'b'])
    assert.equal(state.loadingMore, false)
  })
}

test('retry keeps the same offset and the final page stops pagination', async () => {
  const offsets = []
  let state = { commits: [], loading: true }
  const pager = createPager(async offset => {
    offsets.push(offset)
    if (offsets.length === 2) throw new Error('retry')
    return offset === 0
      ? { commits: ['a', 'b'], hasMore: true }
      : { commits: ['c'], hasMore: false }
  }, update => { state = update(state) })

  await pager.loadMore()
  await pager.loadMore()
  assert.equal(state.error.message, 'retry')
  assert.deepEqual(state.commits, ['a', 'b'])
  await pager.loadMore()
  await pager.loadMore()
  assert.deepEqual(offsets, [0, 2, 2])
  assert.deepEqual(state.commits, ['a', 'b', 'c'])
  assert.equal(state.error, null)
})
