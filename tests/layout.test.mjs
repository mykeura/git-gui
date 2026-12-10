// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT
// Regression tests for the /git-gui header and graph column layout.
//
// Bug 1: the GRAPH column head clipped its localized label ("GRAPHE", "GRAFO",
// "GRAPH") at low lane counts, and a persisted narrow width or a one-lane graph
// could shrink the column below the label. Fix: GRAPH_COL_MIN floors both the
// computed width and the resizer, and the col heads ellipsize as a backstop.
//
// Bug 2: the header's flex spacer sat *before* the remotes toggle and refresh
// button, pushing them to the top-right corner under Hermes Desktop's window
// controls (minimize/maximize/close). Fix: move the controls right after the
// commit count, put the spacer last, reserve `padding-inline-end` for the
// titlebar chrome, and truncate long repo/branch names.
//
// These read desktop-src sources as text: there is no JSX renderer in the test
// harness, and the invariants are structural (element order, token presence).

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const source = name => readFileSync(new URL(`../desktop-src/${name}`, import.meta.url), 'utf8')

const page = source('page.jsx')
const css = source('styles.css')

const headerJsx = () => {
  const open = page.indexOf('<header className="gg-header">')
  assert.notEqual(open, -1, '<header className="gg-header"> is missing from page.jsx')
  const close = page.indexOf('</header>', open)
  assert.notEqual(close, -1, 'the gg-header element is never closed')
  return page.slice(open, close)
}

const at = (src, needle) => {
  const i = src.indexOf(needle)
  assert.notEqual(i, -1, `page.jsx no longer contains ${needle}`)
  return i
}

const assertBefore = (src, first, second) =>
  assert.ok(
    at(src, first) < at(src, second),
    `${first} must come before ${second} in the header DOM order`,
  )

// Declaration block of a flat CSS rule; '' when the rule is gone.
const rule = selector => {
  const open = css.indexOf(`${selector} {`)
  if (open < 0) return ''
  const close = css.indexOf('}', open)
  assert.notEqual(close, -1, `unterminated ${selector} rule in styles.css`)
  return css.slice(open, close)
}

test('header places remotes toggle and refresh right after commit count, away from window controls', () => {
  const header = headerJsx()
  assertBefore(header, 'gg-header-count', 'gg-remote-toggle')
  assertBefore(header, 'gg-remote-toggle', 'gg-icon-btn')
  assertBefore(header, 'gg-icon-btn', 'gg-header-spacer')
  // The spacer must be last so free space sits on the right under the window
  // controls instead of pushing the remotes toggle and refresh button there.
  const spacer = at(header, 'gg-header-spacer')
  for (const trail of ['gg-remote-toggle', 'gg-icon-btn', 'gg-sync', 'gg-header-count']) {
    assert.ok(at(header, trail) < spacer, `${trail} must not follow the spacer`)
  }
})

test('ahead/behind indicators sit between refresh and the spacer, and stay compact', () => {
  const header = headerJsx()
  // Order: refresh button, then the sync wrapper, then the flexible spacer.
  assertBefore(header, 'gg-icon-btn', 'gg-sync')
  assertBefore(header, 'gg-sync', 'gg-header-spacer')
  // Both codicons must live inside the wrapper (i.e. after it, before the spacer).
  assertBefore(header, 'gg-sync', 'arrow-up')
  assertBefore(header, 'arrow-up', 'arrow-down')
  assertBefore(header, 'arrow-down', 'gg-header-spacer')
  // The wrapper carries both counters and the active-state modifier.
  assert.match(header, /className="gg-sync"/)
  assert.match(header, /gg-sync-item\$\{[^}]*gg-sync-active/)
  assert.match(header, /repo\?\.upstream/)
  // `flex: none` keeps the counters from being squeezed by the labels.
  const block = rule('.gg-sync')
  assert.ok(block, '.gg-sync rule is missing from styles.css')
  assert.match(block, /flex:\s*none/, '.gg-sync must not shrink')
  assert.match(block, /display:\s*inline-flex/)
  assert.match(rule('.gg-sync-item'), /font-variant-numeric:\s*tabular-nums/)
  assert.match(rule('.gg-sync-active'), /font-weight:\s*600/)
})

test('.gg-header reserves room for the window controls', () => {
  // padding-inline-end lives on the container (not on each label) so the
  // reserved titlebar width applies once and RTL mirrors it.
  assert.match(rule('.gg-header') + '}', /padding-inline-end:\s*max\(/)
})

test('.gg-header labels truncate instead of overflowing', () => {
  for (const selector of ['.gg-header-title', '.gg-header-branch']) {
    const block = rule(selector)
    assert.ok(block, `${selector} rule is missing from styles.css`)
    assert.match(block, /min-width:\s*0/, `${selector} must be shrinkable`)
    assert.match(block, /overflow:\s*hidden/, `${selector} must clip its overflow`)
    assert.match(block, /text-overflow:\s*ellipsis/, `${selector} must ellipsize`)
    assert.match(block, /white-space:\s*nowrap/, `${selector} must stay on one line`)
  }
})

test('.gg-colhead ellipsizes its localized label', () => {
  const block = rule('.gg-colhead')
  assert.ok(block, '.gg-colhead rule is missing from styles.css')
  assert.match(block, /min-width:\s*0/)
  assert.match(block, /overflow:\s*hidden/)
  assert.match(block, /text-overflow:\s*ellipsis/)
  assert.match(block, /white-space:\s*nowrap/)
})

test('page.jsx floors the graph column at GRAPH_COL_MIN', () => {
  assert.match(
    page,
    /\{[^}]*\bGRAPH_COL_MIN\b[^}]*\}\s*from\s*'\.\/graph'/,
    'GRAPH_COL_MIN must be imported from ./graph (re-exported from lanes.js)',
  )
  assert.ok(
    page.includes('const graphW = Math.max(GRAPH_COL_MIN,'),
    'graphW must be clamped up to GRAPH_COL_MIN',
  )
  assert.match(
    page,
    /clamp\(graphW \+ d, GRAPH_COL_MIN,/,
    'the graph Resizer lower bound must be GRAPH_COL_MIN',
  )
  assert.match(
    page,
    /graphWidth\(maxLanes\) \+ 160/,
    'the graph Resizer upper bound must stay relative to graphWidth(maxLanes)',
  )
})

test('graph column geometry is shared, not duplicated in the page', () => {
  assert.match(
    page,
    /import \{[^}]*\bgraphWidth\b[^}]*\} from '\.\/graph'/,
    'page.jsx must take graphWidth from ./graph',
  )
  assert.ok(
    !/export const LANE_W/.test(page),
    'page.jsx must not redeclare lane geometry',
  )
})
