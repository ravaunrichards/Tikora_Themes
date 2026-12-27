import { access, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const catalogPath = join(root, 'themes/catalog/categories.json')
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
const ids = catalog.categories.map((category) => category.id)

if (catalog.schemaVersion !== '1.0') throw new Error('Unsupported theme category catalog schema version.')
if (ids.length !== 15) throw new Error(`Expected 15 theme categories; found ${ids.length}.`)
if (new Set(ids).size !== ids.length) throw new Error('Theme category IDs must be unique.')

for (const id of ids) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid category ID: ${id}`)
  await access(join(root, 'themes', id, 'README.md'))
}

console.log(`Theme catalog valid: ${ids.length} unique categories.`)
