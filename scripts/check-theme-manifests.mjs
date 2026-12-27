import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { validateThemeManifest } from '../build/types/packages/theme-schema/src/index.js'

async function findManifests(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const found = []
  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) found.push(...await findManifests(path))
    else if (entry.name === 'theme.json') found.push(path)
  }
  return found
}

const paths = await findManifests(join(process.cwd(), 'themes'))
if (paths.length < 3) throw new Error(`Expected at least 3 reference theme manifests; found ${paths.length}.`)

for (const path of paths) {
  const manifest = JSON.parse(await readFile(path, 'utf8'))
  const result = validateThemeManifest(manifest)
  if (!result.valid) throw new Error(`Invalid theme manifest at ${path}: ${result.errors.join(' ')}`)
}

console.log(`Theme manifests valid: ${paths.length}.`)
