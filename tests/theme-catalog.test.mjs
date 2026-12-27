import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'

const root = process.cwd()
const catalog = JSON.parse(await readFile(join(root, 'themes/catalog/themes.json'), 'utf8'))

test('catalog contains all fifteen unique theme families', () => {
  assert.equal(catalog.totalCategories, 15)
  assert.equal(catalog.entries.length, 15)
  assert.equal(new Set(catalog.entries.map((entry) => entry.category)).size, 15)
  assert.equal(new Set(catalog.entries.map((entry) => entry.id)).size, 15)
})

test('catalog preserves release status for reference and draft packs', () => {
  assert.equal(catalog.entries.filter((entry) => entry.status === 'reference').length, 3)
  assert.equal(catalog.entries.filter((entry) => entry.status === 'draft').length, 12)
})

test('every catalog manifest exists and matches its entry', async () => {
  for (const entry of catalog.entries) {
    assert.ok(entry.manifest, `Missing manifest for ${entry.id}`)
    const manifestPath = join(root, entry.manifest)
    await access(manifestPath)
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
    assert.equal(manifest.id, entry.id)
    assert.equal(manifest.category, entry.category)
    assert.equal(manifest.metadata.status, entry.status)
  }
})
