// SPDX-FileCopyrightText: 2026 Miguel Euraque
// SPDX-License-Identifier: MIT
/**
 * i18n host-contract regression suite.
 *
 * Hermes Desktop resolves plugin strings by *dot-path traversal* into a nested
 * bundle (`key.split('.').reduce(...)`) and falls back active -> en -> raw key
 * (apps/desktop/src/i18n/runtime.ts:18-58). A flat bundle that stores literal
 * dotted keys (`'state.notRepo.title': '…'`) resolves to nothing and leaks the
 * raw key into the UI. These tests pin the contract:
 *
 *   1. all nine locales are registered,
 *   2. no bundle object key contains a dot (keys must be nested, not flat),
 *   3. every locale mirrors en's leaf paths, types and non-empty copy,
 *   4. the host's resolvePath/translateFrom semantics resolve every key in
 *      every locale, plus de spot-checks and every static JSX-referenced key.
 */

import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

import { LOCALES } from '../desktop-src/i18n.js'

const EXPECTED_LOCALES = ['en', 'es', 'fr', 'de', 'ru', 'ja', 'zh', 'zh-hant', 'ar']

// Plural/number-formatting arguments the UI actually feeds these functions.
const NUMERIC_ARGS = [0, 1, 2, 3, 5]

const isRecord = v => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Every leaf as dotPath -> value, walking nested objects. */
function collectLeaves(node, prefix = [], out = new Map()) {
  if (!isRecord(node)) return out
  for (const [key, value] of Object.entries(node)) {
    const path = [...prefix, key]
    if (isRecord(value)) collectLeaves(value, path, out)
    else out.set(path.join('.'), value)
  }
  return out
}

/** Every raw object key at any depth (used to forbid literal dots). */
function collectObjectKeys(node, out = []) {
  if (!isRecord(node)) return out
  for (const [key, value] of Object.entries(node)) {
    out.push(key)
    if (isRecord(value)) collectObjectKeys(value, out)
  }
  return out
}

/** Mirror of Hermes Desktop resolvePath (apps/desktop/src/i18n/runtime.ts). */
function resolvePath(source, key) {
  if (!isRecord(source)) return undefined
  return key.split('.').reduce((cur, part) => (isRecord(cur) ? cur[part] : undefined), source)
}

/** Mirror of translateFrom: active locale -> en -> raw key. */
function translateFrom(locale, key, ...args) {
  for (const candidate of [locale, 'en']) {
    const value = resolvePath(LOCALES[candidate], key)
    if (typeof value === 'function') return value(...args)
    if (typeof value === 'string') return value
  }
  return key
}

// --- Static keys referenced from JSX -------------------------------------

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'desktop-src')

// gate.jsx builds { status: [titleKey, descKey] } and calls t(copy[0]) with a
// variable, so these literals never appear inside a t('…') call. Keep them.
const GATE_COPY_KEYS = [
  'state.noCwd.title',
  'state.noCwd.desc',
  'state.notRepo.title',
  'state.notRepo.desc',
  'state.gitMissing.title',
  'state.gitMissing.desc',
  'state.backendOff.title',
  'state.backendOff.desc',
  'state.error.title'
]

function scanLiteralKeys() {
  const keys = new Set()
  for (const file of readdirSync(SRC_DIR)) {
    if (!file.endsWith('.jsx')) continue
    const text = readFileSync(join(SRC_DIR, file), 'utf8')
    for (const match of text.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) keys.add(match[1])
  }
  return keys
}

// --- Tests ----------------------------------------------------------------

test('all 9 locales present', () => {
  for (const loc of EXPECTED_LOCALES) {
    assert.ok(isRecord(LOCALES[loc]), `missing locale ${loc}`)
  }
})

test('locale bundles must not contain dotted flat keys', () => {
  for (const loc of EXPECTED_LOCALES) {
    const dotted = collectObjectKeys(LOCALES[loc]).filter(key => key.includes('.'))
    assert.deepEqual(
      dotted,
      [],
      `${loc} uses flat keys containing "." — the host traverses dot-paths and will leak raw keys`
    )
  }
})

test('every locale mirrors en with same leaf types and non-empty copy', () => {
  const enLeaves = collectLeaves(LOCALES.en ?? {})
  assert.ok(enLeaves.size > 0, 'en bundle is empty')

  for (const loc of EXPECTED_LOCALES) {
    const leaves = collectLeaves(LOCALES[loc] ?? {})

    // No missing keys and no extra keys relative to en.
    for (const path of enLeaves.keys()) {
      assert.ok(leaves.has(path), `${loc} missing key ${path}`)
    }
    for (const path of leaves.keys()) {
      assert.ok(enLeaves.has(path), `${loc} has extra key ${path}`)
    }

    for (const [path, value] of leaves) {
      const expected = enLeaves.get(path)
      assert.equal(typeof value, typeof expected, `${loc}.${path} type mismatch`)

      if (typeof value === 'string') {
        assert.ok(value.trim().length > 0, `${loc}.${path} is empty`)
        continue
      }

      assert.equal(typeof value, 'function', `${loc}.${path} is neither string nor function`)
      for (const n of NUMERIC_ARGS) {
        assert.ok(String(value(n)).trim().length > 0, `${loc}.${path}(${n}) is empty`)
      }
      if (path === 'chip.current') {
        assert.ok(String(value('main')).trim().length > 0, `${loc}.${path}('main') is empty`)
      }
    }
  }
})

test('every en leaf dot-path resolves in all 9 locales (no raw-key leaks)', () => {
  const enLeaves = collectLeaves(LOCALES.en ?? {})
  assert.ok(enLeaves.size > 0, 'en bundle is empty')

  for (const loc of EXPECTED_LOCALES) {
    for (const [path, expected] of enLeaves) {
      const resolved = resolvePath(LOCALES[loc], path)
      assert.notEqual(resolved, undefined, `${loc} cannot dot-traverse ${path}`)
      assert.equal(typeof resolved, typeof expected, `${loc}.${path} type mismatch`)

      const args = typeof expected === 'function'
        ? (path === 'chip.current' ? ['main'] : [1])
        : []
      assert.notEqual(translateFrom(loc, path, ...args), path, `${loc}.${path} leaked the raw key`)
    }
  }
})

test('de spot-checks resolve translated copy', () => {
  // Use resolvePath directly so the en fallback cannot mask a missing German
  // string.
  assert.equal(resolvePath(LOCALES.de, 'state.notRepo.title'), 'Kein Git-Repository')
  assert.equal(
    resolvePath(LOCALES.de, 'state.notRepo.desc'),
    'Das Arbeitsverzeichnis der Sitzung liegt nicht in einem Git-Repository.'
  )
  assert.equal(resolvePath(LOCALES.de, 'nav'), 'Git Gui')
})

test('every static key referenced from desktop-src/*.jsx resolves in all 9 locales', () => {
  const jsxKeys = scanLiteralKeys()
  assert.ok(
    jsxKeys.size >= 20,
    `expected to scan static t(...) keys from desktop-src/*.jsx, found ${jsxKeys.size}`
  )

  const required = new Set([...jsxKeys, ...GATE_COPY_KEYS])
  const enLeaves = collectLeaves(LOCALES.en ?? {})

  for (const key of required) {
    assert.ok(enLeaves.has(key), `static JSX key ${key} is not defined in en`)
    for (const loc of EXPECTED_LOCALES) {
      assert.notEqual(resolvePath(LOCALES[loc], key), undefined, `${loc} cannot dot-traverse static key ${key}`)
      assert.notEqual(translateFrom(loc, key, 1), key, `${loc}.${key} leaked the raw key`)
    }
  }
})
