import { access, readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'

const root = process.cwd()
const metadataDirectory = join(root, 'assets/metadata')
const assetRecords = new Map()

for (const name of await readdir(metadataDirectory)) {
  if (!name.endsWith('.json') || name.endsWith('.template.json')) continue
  const path = join(metadataDirectory, name)
  const record = JSON.parse(await readFile(path, 'utf8'))
  if (!record.id || typeof record.id !== 'string') {
    throw new Error(`Asset record is missing a stable ID: ${path}`)
  }
  if (assetRecords.has(record.id)) throw new Error(`Duplicate asset ID: ${record.id}`)
  assetRecords.set(record.id, { ...record, metadataPath: path })
}

async function findThemeManifests(directory) {
  const found = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) found.push(...await findThemeManifests(path))
    else if (entry.name === 'theme.json') found.push(path)
  }
  return found
}

const manifests = await findThemeManifests(join(root, 'themes'))
const referencedAssets = new Set()

for (const manifestPath of manifests) {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
  for (const assetId of manifest.assets ?? []) {
    const record = assetRecords.get(assetId)
    if (!record) throw new Error(`Theme "${manifest.id}" references unregistered asset "${assetId}".`)
    referencedAssets.add(assetId)
  }
}

for (const [assetId, record] of assetRecords) {
  for (const key of ['source', 'runtime', 'previews']) {
    for (const file of record.files?.[key] ?? []) {
      const absolute = join(root, file)
      try {
        await access(absolute)
      } catch {
        throw new Error(`Asset "${assetId}" references a missing ${key} file: ${file}`)
      }
    }
  }
}

const modelPath = join(root, 'assets/3d/models/tikora-prism-emblem-v1.gltf')
const model = JSON.parse(await readFile(modelPath, 'utf8'))
if (model.asset?.version !== '2.0') throw new Error('TIKORA Prism Emblem must be a glTF 2.0 asset.')
if (!Array.isArray(model.meshes) || model.meshes.length !== 1) throw new Error('TIKORA Prism Emblem must contain one unified mesh.')
if (!Array.isArray(model.buffers) || model.buffers.length !== 1) throw new Error('TIKORA Prism Emblem must contain one embedded geometry buffer.')
const uri = model.buffers[0].uri
const match = typeof uri === 'string' ? uri.match(/^data:application\/octet-stream;base64,([A-Za-z0-9+/=]+)$/) : null
if (!match) throw new Error('TIKORA Prism Emblem geometry buffer must be embedded as base64.')
const decodedLength = Buffer.from(match[1], 'base64').length
if (decodedLength !== model.buffers[0].byteLength) {
  throw new Error(`TIKORA Prism Emblem buffer length mismatch: expected ${model.buffers[0].byteLength}, received ${decodedLength}.`)
}

console.log(`Theme assets valid: ${assetRecords.size} registered; ${referencedAssets.size} referenced; ${manifests.length} theme manifests.`)
console.log(`Validated glTF: ${relative(root, modelPath)} (${model.meshes.length} mesh, ${decodedLength.toLocaleString()} embedded bytes).`)
