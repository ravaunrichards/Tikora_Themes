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


const materialCatalogPath = join(root, 'assets/3d/materials/catalog.json')
const materialCatalog = JSON.parse(await readFile(materialCatalogPath, 'utf8'))
if (materialCatalog.schemaVersion !== '1.0' || !Array.isArray(materialCatalog.materials)) {
  throw new Error('TIKORA PBR material catalog has an unsupported or invalid schema.')
}
const materialIds = new Set()
for (const entry of materialCatalog.materials) {
  if (materialIds.has(entry.id)) throw new Error(`Duplicate PBR material ID: ${entry.id}`)
  materialIds.add(entry.id)
  const material = JSON.parse(await readFile(join(root, entry.path), 'utf8'))
  const pbr = material.material
  if (material.id !== entry.id || !pbr || !Array.isArray(pbr.baseColorFactor) || pbr.baseColorFactor.length !== 4) {
    throw new Error(`Invalid PBR material record: ${entry.id}`)
  }
  if (pbr.baseColorFactor.some((channel) => !Number.isFinite(channel) || channel < 0 || channel > 255)
    || !Number.isFinite(pbr.metallicFactor) || pbr.metallicFactor < 0 || pbr.metallicFactor > 1
    || !Number.isFinite(pbr.roughnessFactor) || pbr.roughnessFactor < 0 || pbr.roughnessFactor > 1) {
    throw new Error(`PBR material values are out of range: ${entry.id}`)
  }
}
if (materialCatalog.materials.length !== 7) {
  throw new Error(`Expected seven starter PBR materials, found ${materialCatalog.materials.length}.`)
}


const textureCatalogPath = join(root, 'assets/3d/textures/catalog.json')
const textureCatalog = JSON.parse(await readFile(textureCatalogPath, 'utf8'))
if (textureCatalog.schemaVersion !== '1.0' || !Array.isArray(textureCatalog.entries)
  || textureCatalog.textureCount !== textureCatalog.entries.length) {
  throw new Error('TIKORA texture catalog has an unsupported or invalid schema.')
}
const textureIds = new Set()
for (const texture of textureCatalog.entries) {
  if (textureIds.has(texture.id)) throw new Error(`Duplicate texture ID: ${texture.id}`)
  textureIds.add(texture.id)
  await access(join(root, texture.path))
}
if (textureCatalog.entries.length !== 5) {
  throw new Error(`Expected five starter surface textures, found ${textureCatalog.entries.length}.`)
}


const iconCatalogPath = join(root, 'assets/3d/icons/catalog.json')
const iconCatalog = JSON.parse(await readFile(iconCatalogPath, 'utf8'))
if (iconCatalog.schemaVersion !== '1.0' || iconCatalog.iconCount !== 15 || iconCatalog.entries.length !== 15) {
  throw new Error('TIKORA theme icon catalog must contain fifteen icons.')
}
const iconCategories = new Set()
for (const icon of iconCatalog.entries) {
  if (iconCategories.has(icon.category)) throw new Error(`Duplicate theme category icon: ${icon.category}`)
  iconCategories.add(icon.category)
  await access(join(root, icon.path))
  if (!assetRecords.has(icon.id)) throw new Error(`Theme icon is missing registry metadata: ${icon.id}`)
}

const sceneCatalog = JSON.parse(await readFile(join(root, 'assets/3d/scenes/catalog.json'), 'utf8'))
if (sceneCatalog.schemaVersion !== '1.0' || sceneCatalog.sceneCount !== 4 || sceneCatalog.entries.length !== 4) {
  throw new Error('TIKORA presentation scene catalog must contain four scene profiles.')
}
for (const scene of sceneCatalog.entries) {
  const profile = JSON.parse(await readFile(join(root, scene.path), 'utf8'))
  if (profile.id !== scene.id || profile.type !== '3d-presentation-scene'
    || !profile.camera || !Array.isArray(profile.lights) || profile.lights.length < 2) {
    throw new Error(`Invalid 3D presentation scene: ${scene.id}`)
  }
}

const motionCatalog = JSON.parse(await readFile(join(root, 'assets/3d/motion/catalog.json'), 'utf8'))
if (motionCatalog.schemaVersion !== '1.0' || motionCatalog.presetCount !== 4 || motionCatalog.entries.length !== 4) {
  throw new Error('TIKORA 3D motion catalog must contain four presets.')
}
for (const motion of motionCatalog.entries) {
  const profile = JSON.parse(await readFile(join(root, motion.path), 'utf8'))
  if (profile.id !== motion.id || profile.type !== '3d-motion-preset'
    || !profile.accessibility?.disableWhenReducedMotion
    || !['static', 'disabled'].includes(profile.accessibility?.reducedMotionFallback)) {
    throw new Error(`Invalid or inaccessible 3D motion preset: ${motion.id}`)
  }
}

console.log(`Theme assets valid: ${assetRecords.size} registered; ${referencedAssets.size} referenced; ${manifests.length} theme manifests; ${materialCatalog.materials.length} PBR materials; ${textureCatalog.entries.length} surface textures; ${iconCatalog.entries.length} category icons; ${sceneCatalog.entries.length} scenes; ${motionCatalog.entries.length} motion presets.`)
console.log(`Validated glTF 2.0 PBR model: ${relative(root, modelPath)} (${positions.count} vertices, ${indices.count / 3} triangles, ${binary.length.toLocaleString()} embedded bytes).`)
