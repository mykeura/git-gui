// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildSync } from 'esbuild'
import { atom } from 'nanostores'

const { outputFiles } = buildSync({
  entryPoints: ['desktop-src/store.js'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  alias: { '@hermes/plugin-sdk': 'nanostores' },
})
const store = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`)

test('changing cwd clears the selected commit, pending scroll, and drawer state', () => {
  const cwd = atom('/repo-a')
  const unsubscribe = cwd.listen(store.clearRepoSelection)

  store.selectCommit('commit-a')
  store.$scrollToSha.set('commit-a')
  store.$drawerView.set({ diff: 'src/file.js' })
  store.setCompareParent('parent-a')
  store.setDrawerOpen(true)

  cwd.set('/repo-b')

  assert.equal(store.$selectedSha.get(), null)
  assert.equal(store.$scrollToSha.get(), null)
  assert.equal(store.$drawerView.get(), 'files')
  assert.equal(store.$compareParent.get(), null)
  assert.equal(store.$drawerOpen.get(), false)
  unsubscribe()
})
