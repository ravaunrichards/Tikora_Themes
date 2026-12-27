import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { validateThemeManifest } from '../build/types/packages/theme-schema/src/index.js'
import { resolveTheme } from '../build/types/packages/theme-engine/src/index.js'

const manifestPaths = [
  'themes/dark/tikora-dark/theme.json',
  'themes/light/tikora-light/theme.json',
  'themes/amoled/tikora-amoled/theme.json',
]

for (const path of manifestPaths) {
  test(`validates ${path}`, async () => {
    const manifest = JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'))
    const result = validateThemeManifest(manifest)
    assert.equal(result.valid, true, result.errors.join('\n'))
  })
}

test('rejects unsafe theme identifiers', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  source.id = '../unexpected'
  const result = validateThemeManifest(source)
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((error) => error.includes('kebab-case')))
})

test('rejects unsupported platforms', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  source.compatibility.platforms = ['web', 'unknown-platform']
  const result = validateThemeManifest(source)
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((error) => error.includes('platform')))
})

test('rejects unexpected top-level properties', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  source.injected = 'not-allowed'
  const result = validateThemeManifest(source)
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((error) => error.includes('not a supported property')))
})

test('rejects insufficient primary text contrast', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  source.tokens.color.text.primary = '#444444'
  const result = validateThemeManifest(source)
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((error) => error.includes('contrast')))
})

test('resolves theme values to the existing TIKORA CSS token contract', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  const resolved = resolveTheme(source, { platform: 'web' })
  assert.equal(resolved.cssVariables['--tk-brand-rose'], '#ff4d86')
  assert.equal(resolved.cssVariables['--tk-surface-canvas'], '#080a15')
  assert.equal(resolved.cssVariables['--tk-space-4'], '16px')
  assert.equal(resolved.cssVariables['--tk-radius-xl'], '24px')
})

test('applies reduced-motion preferences to resolved theme values', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  const resolved = resolveTheme(source, { platform: 'web', preferences: { reduceMotion: true } })
  assert.equal(resolved.cssVariables['--tk-motion-fast'], '0ms')
  assert.equal(resolved.cssVariables['--tk-motion-standard'], '0ms')
})

test('rejects a theme on a platform it does not support', async () => {
  const source = JSON.parse(await readFile(new URL('../themes/dark/tikora-dark/theme.json', import.meta.url), 'utf8'))
  source.compatibility.platforms = ['web']
  assert.throws(() => resolveTheme(source, { platform: 'android' }), /does not support/)
})
