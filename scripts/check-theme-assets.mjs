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
    if (!assetRecords.has(assetId)) {
      throw new Error(`Theme "${manifest.id}" references unregistered asset "${assetId}".`)
    }
    referencedAssets.add(assetId)
  }
}

for (const [assetId, record] of assetRecords) {
  for (const key of ['source', 'runtime', 'previews']) {
    for (const file of record.files?.[key] ?? []) {
      try {
        await access(join(root, file))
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
if (!Array.isArray(model.materials) || !model.materials.some((item) => item.pbrMetallicRoughness)) {
  throw new Error('TIKORA Prism Emblem must include at least one PBR material.')
}
if (!Array.isArray(model.buffers) || model.buffers.length !== 1) throw new Error('TIKORA Prism Emblem must contain one embedded geometry buffer.')

const uri = model.buffers[0].uri
const match = typeof uri === 'string'
  ? uri.match(/^data:application\/octet-stream;base64,([A-Za-z0-9+/=]+)$/)
  : null
if (!match) throw new Error('TIKORA Prism Emblem geometry buffer must be embedded as base64.')

const binary = Buffer.from(match[1], 'base64')
if (binary.length !== model.buffers[0].byteLength) {
  throw new Error(`TIKORA Prism Emblem buffer length mismatch: expected ${model.buffers[0].byteLength}, received ${binary.length}.`)
}

const [indices, positions, colors] = model.accessors ?? []
const views = model.bufferViews ?? []
if (!indices || !positions || !colors || views.length !== 3) {
  throw new Error('TIKORA Prism Emblem must include index, position, and color accessors.')
}
if (indices.type !== 'SCALAR' || indices.componentType !== 5125 || indices.bufferView !== 0) {
  throw new Error('TIKORA Prism Emblem index accessor is invalid.')
}
if (positions.type !== 'VEC3' || positions.componentType !== 5126 || positions.bufferView !== 1) {
  throw new Error('TIKORA Prism Emblem position accessor is invalid.')
}
if (colors.type !== 'VEC4' || colors.componentType !== 5121 || colors.bufferView !== 2) {
  throw new Error('TIKORA Prism Emblem vertex-color accessor is invalid.')
}

const requiredBytes = [
  indices.count * 4,
  positions.count * 3 * 4,
  colors.count * 4,
]
for (let i = 0; i < views.length; i += 1) {
  const view = views[i]
  if (view.byteOffset < 0 || view.byteLength !== requiredBytes[i]
    || view.byteOffset + view.byteLength > binary.length) {
    throw new Error(`TIKORA Prism Emblem buffer view ${i} is outside the embedded buffer or has an invalid length.`)
  }
}
if (positions.count !== colors.count || indices.count % 3 !== 0) {
  throw new Error('TIKORA Prism Emblem vertex/color counts or triangle index count are inconsistent.')
}

const positionView = new DataView(binary.buffer, binary.byteOffset + views[1].byteOffset, views[1].byteLength)
for (let i = 0; i < positions.count * 3; i += 1) {
  const value = positionView.getFloat32(i * 4, true)
  if (!Number.isFinite(value) || Math.abs(value) > 5) {
    throw new Error(`TIKORA Prism Emblem contains an invalid vertex coordinate at component ${i}.`)
  }
}

const indexView = new DataView(binary.buffer, binary.byteOffset + views[0].byteOffset, views[0].byteLength)
for (let i = 0; i < indices.count; i += 1) {
  if (indexView.getUint32(i * 4, true) >= positions.count) {
    throw new Error(`TIKORA Prism Emblem contains an out-of-range index at position ${i}.`)
  }
}

console.log(`Theme assets valid: ${assetRecords.size} registered; ${referencedAssets.size} referenced; ${manifests.length} theme manifests.`)
console.log(`Validated glTF 2.0 PBR model: ${relative(root, modelPath)} (${positions.count} vertices, ${indices.count / 3} triangles, ${binary.length.toLocaleString()} embedded bytes).`)
