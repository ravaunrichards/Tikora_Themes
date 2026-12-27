import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { validateThemeManifest } from '../build/types/packages/theme-schema/src/index.js'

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
