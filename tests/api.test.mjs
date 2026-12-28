// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT
// normalizeError: gate-style 404 (plain-string detail) → backend_disabled;
// backend-coded 404s map to their own kinds; everything else → error.

import assert from 'node:assert/strict'
import { test } from 'node:test'

import { bindApi, getCommit, getDiff, normalizeError } from '../desktop-src/api.js'

const httpErr = (status, body) =>
  Object.assign(new Error(`${status}: ${JSON.stringify(body)}`), { statusCode: status })

test('gate 404 string detail → backend_disabled', () => {
  assert.equal(normalizeError(httpErr(404, { detail: 'Plugin not found' })).kind, 'backend_disabled')
  assert.equal(normalizeError(httpErr(404, { detail: 'Not Found' })).kind, 'backend_disabled')
})

test('Webapp BrowserApiError distinguishes a disabled backend from a missing commit', () => {
  const browserError = (status, detail) => {
    const body = JSON.stringify({ detail })
    return Object.assign(new Error(`${status}: ${body}`), { name: 'BrowserApiError', status, body })
  }
  assert.equal(normalizeError(browserError(404, 'Plugin not found')).kind, 'backend_disabled')
  assert.equal(normalizeError(browserError(404, 'Not Found')).kind, 'backend_disabled')
  assert.deepEqual(normalizeError(browserError(404, { code: 'not_found', message: 'unknown commit' })), {
    kind: 'not_found', message: 'unknown commit',
  })
  assert.equal(normalizeError(browserError(500, 'Plugin not found')).kind, 'error')
})

test('coded 404s map to their kinds', () => {
  assert.equal(normalizeError(httpErr(404, { detail: { code: 'not_found', message: 'unknown commit' } })).kind, 'not_found')
  assert.equal(normalizeError(httpErr(404, { detail: { code: 'not_a_repo', message: 'not a repo' } })).kind, 'not_a_repo')
})

test('git_missing and generic errors', () => {
  assert.equal(normalizeError(httpErr(500, { detail: { code: 'git_missing', message: 'no git' } })).kind, 'git_missing')
  assert.equal(normalizeError(httpErr(500, { detail: { code: 'git_failed', message: 'boom' } })).kind, 'error')
  assert.equal(normalizeError(new Error('network down')).kind, 'error')
})

// --- merge parent query -------------------------------------------------
// The drawer only sends `parent` when a merge commit is compared against
// something other than the default first parent; the backend treats an
// absent parameter as parents[0], so the query string must stay clean.

/** Bind a fake `rest` that records every path it is asked for. */
function recorder() {
  const calls = []
  bindApi({ rest: async path => { calls.push(path); return {} } })
  return calls
}

test('getCommit omits the parent query when no parent is given', async () => {
  const calls = recorder()
  await getCommit('/tmp/repo', 'aaa111')
  await getCommit('/tmp/repo', 'aaa111', null)
  await getCommit('/tmp/repo', 'aaa111', undefined)
  assert.deepEqual(calls, [
    '/commit?cwd=%2Ftmp%2Frepo&sha=aaa111',
    '/commit?cwd=%2Ftmp%2Frepo&sha=aaa111',
    '/commit?cwd=%2Ftmp%2Frepo&sha=aaa111',
  ])
})

test('getCommit appends a URL-encoded parent (sha or 1-based index)', async () => {
  const calls = recorder()
  await getCommit('/tmp/repo', 'aaa111', 'bbb222')
  await getCommit('/tmp/repo', 'aaa111', 'ccc333')
  await getCommit('/tmp/repo', 'aaa111', 2)
  assert.deepEqual(calls, [
    '/commit?cwd=%2Ftmp%2Frepo&sha=aaa111&parent=bbb222',
    '/commit?cwd=%2Ftmp%2Frepo&sha=aaa111&parent=ccc333',
    '/commit?cwd=%2Ftmp%2Frepo&sha=aaa111&parent=2',
  ])
})

test('getDiff omits the parent query when no parent is given', async () => {
  const calls = recorder()
  await getDiff('/tmp/repo', 'aaa111', 'src/a b.js')
  await getDiff('/tmp/repo', 'aaa111', 'src/a b.js', null)
  assert.deepEqual(calls, [
    '/diff?cwd=%2Ftmp%2Frepo&sha=aaa111&path=src%2Fa%20b.js',
    '/diff?cwd=%2Ftmp%2Frepo&sha=aaa111&path=src%2Fa%20b.js',
  ])
})

test('getDiff appends a URL-encoded parent alongside cwd/sha/path', async () => {
  const calls = recorder()
  await getDiff('/tmp/repo', 'aaa111', 'src/a b.js', 'bbb222')
  assert.deepEqual(calls, [
    '/diff?cwd=%2Ftmp%2Frepo&sha=aaa111&path=src%2Fa%20b.js&parent=bbb222',
  ])
})
