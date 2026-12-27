import { access, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const categoryCatalog = JSON.parse(await readFile(join(root, 'themes/catalog/categories.json'), 'utf8'))
const themeCatalog = JSON.parse(await readFile(join(root, 'themes/catalog/themes.json'), 'utf8'))
const ids = categoryCatalog.categories.map((category) => category.id)
const themeIds = themeCatalog.entries.map((entry) => entry.id)

if (categoryCatalog.schemaVersion !== '1.0') throw new Error('Unsupported category catalog schema version.')
if (ids.length !== 15 || new Set(ids).size !== ids.length) throw new Error('Expected 15 unique theme categories.')
if (themeCatalog.schemaVersion !== '1.0') throw new Error('Unsupported theme catalog schema version.')
if (themeCatalog.totalCategories !== ids.length) throw new Error('Theme catalog category count does not match categories.json.')
if (themeCatalog.totalThemePacks !== themeCatalog.entries.filter((entry) => entry.manifest).length) {
  throw new Error('Theme catalog theme-pack count does not match its entries.')
}
if (themeIds.length !== ids.length || new Set(themeIds).size !== themeIds.length) {
  throw new Error('Theme catalog must contain exactly one unique entry per category.')
}

for (const id of ids) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid category ID: ${id}`)
  await access(join(root, 'themes', id, 'README.md'))
}

for (const entry of themeCatalog.entries) {
  if (!ids.includes(entry.category)) throw new Error(`Unknown theme category: ${entry.category}`)
  if (!entry.manifest) continue
  const path = join(root, entry.manifest)
  await access(path)
  const manifest = JSON.parse(await readFile(path, 'utf8'))
  if (manifest.id !== entry.id || manifest.category !== entry.category || manifest.metadata.status !== entry.status) {
    throw new Error(`Theme catalog entry does not match manifest: ${entry.id}`)
  }
}

console.log(`Theme catalog valid: ${ids.length} categories; ${themeCatalog.totalThemePacks} theme manifests.`)
