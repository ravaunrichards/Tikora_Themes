import { THEME_CATEGORY_IDS, type ThemeManifest } from './types.js'

export interface ThemeValidationResult {
  valid: boolean
  errors: string[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const hasKeys = (value: unknown, keys: string[]): value is Record<string, unknown> =>
  isRecord(value) && keys.every((key) => key in value)

const checkAllowedKeys = (
  value: unknown,
  allowed: string[],
  path: string,
  errors: string[],
): void => {
  if (!isRecord(value)) return
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) errors.push(`${path}.${key} is not a supported property.`)
  }
}

const isCssColor = (value: unknown): value is string => {
  if (typeof value !== 'string' || value.length > 160) return false
  return /^#[0-9a-fA-F]{3,4}([0-9a-fA-F]{2}){0,2}$/.test(value)
    || /^(rgb|rgba|hsl|hsla)\([0-9.,%\s+-]+\)$/i.test(value)
}

const parseOpaqueHex = (value: unknown): [number, number, number] | null => {
  if (typeof value !== 'string' || !value.startsWith('#')) return null
  let hex = value.slice(1)
  if (hex.length === 3) hex = hex.split('').map((part) => part + part).join('')
  if (hex.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(hex)) return null
  return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16)) as [number, number, number]
}

const channelToLinear = (channel: number): number => {
  const normalized = channel / 255
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4
}

const contrastRatio = (foreground: string, background: string): number | null => {
  const foregroundRgb = parseOpaqueHex(foreground)
  const backgroundRgb = parseOpaqueHex(background)
  if (!foregroundRgb || !backgroundRgb) return null

  const luminance = (rgb: [number, number, number]): number =>
    0.2126 * channelToLinear(rgb[0])
    + 0.7152 * channelToLinear(rgb[1])
    + 0.0722 * channelToLinear(rgb[2])

  const first = luminance(foregroundRgb)
  const second = luminance(backgroundRgb)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

const isSafeFontStack = (value: unknown): value is string =>
  typeof value === 'string'
  && value.length >= 3
  && value.length <= 200
  && !/(url\(|expression\(|javascript:|[{};])/i.test(value)

const isBoundedNumber = (value: unknown, max = 256): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= max

const isVersion = (value: unknown): value is string =>
  typeof value === 'string'
  && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$/.test(value)

function validateTextContrast(color: unknown, errors: string[]): void {
  if (!hasKeys(color, ['text', 'surface'])) return
  if (!hasKeys(color.text, ['primary', 'secondary', 'muted'])) return
  if (!hasKeys(color.surface, ['canvas', 'raised'])) return

  const textRoles = [
    ['primary', color.text.primary, 4.5],
    ['secondary', color.text.secondary, 4.5],
    ['muted', color.text.muted, 3.0],
  ] as const
  const surfaces = [
    ['canvas', color.surface.canvas],
    ['raised', color.surface.raised],
  ] as const

  for (const [role, foreground, minimum] of textRoles) {
    for (const [surface, background] of surfaces) {
      if (typeof foreground !== 'string' || typeof background !== 'string') continue
      const ratio = contrastRatio(foreground, background)
      if (ratio !== null && ratio < minimum) {
        errors.push(`tokens.color.text.${role} contrast against surface.${surface} is ${ratio.toFixed(2)}:1; required minimum is ${minimum}:1.`)
      }
    }
  }
}

export function validateThemeManifest(input: unknown): ThemeValidationResult {
  const errors: string[] = []
  if (!isRecord(input)) return { valid: false, errors: ['Manifest must be an object.'] }

  checkAllowedKeys(input, [
    'schemaVersion', 'id', 'name', 'version', 'category', 'description',
    'baseMode', 'compatibility', 'tokens', 'assets', 'metadata',
  ], 'manifest', errors)

  if (input.schemaVersion !== '1.0') errors.push('schemaVersion must be 1.0.')
  if (typeof input.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.id) || input.id.length > 64) {
    errors.push('id must be a lowercase kebab-case identifier.')
  }
  if (typeof input.name !== 'string' || input.name.trim().length < 2 || input.name.length > 80) {
    errors.push('name must contain between 2 and 80 characters.')
  }
  if (!isVersion(input.version)) errors.push('version must be a valid semantic version.')
  if (typeof input.category !== 'string' || !THEME_CATEGORY_IDS.includes(input.category as (typeof THEME_CATEGORY_IDS)[number])) {
    errors.push('category is not present in the approved theme catalog.')
  }
  if (typeof input.description !== 'string' || input.description.trim().length < 10 || input.description.length > 320) {
    errors.push('description must contain between 10 and 320 characters.')
  }
  if (!['dark', 'light', 'amoled'].includes(String(input.baseMode))) {
    errors.push('baseMode must be dark, light, or amoled.')
  }

  const compatibility = input.compatibility
  if (!hasKeys(compatibility, ['themeEngine', 'platforms'])) {
    errors.push('compatibility must include themeEngine and platforms.')
  } else {
    checkAllowedKeys(compatibility, ['themeEngine', 'platforms'], 'compatibility', errors)
    if (typeof compatibility.themeEngine !== 'string' || compatibility.themeEngine.length < 3 || compatibility.themeEngine.length > 64) {
      errors.push('compatibility.themeEngine must be a non-empty version range.')
    }
    if (!Array.isArray(compatibility.platforms) || compatibility.platforms.length === 0
      || compatibility.platforms.some((platform) => !['web', 'android'].includes(String(platform)))) {
      errors.push('compatibility.platforms must contain supported platform IDs.')
    } else if (new Set(compatibility.platforms).size !== compatibility.platforms.length) {
      errors.push('compatibility.platforms must not contain duplicates.')
    }
  }

  const tokens = input.tokens
  if (!hasKeys(tokens, ['color', 'spacing', 'radius', 'typography', 'motion', 'elevation'])) {
    errors.push('tokens must include color, spacing, radius, typography, motion, and elevation.')
  } else {
    checkAllowedKeys(tokens, ['color', 'spacing', 'radius', 'typography', 'motion', 'elevation'], 'tokens', errors)

    const color = tokens.color
    if (!hasKeys(color, ['brand', 'text', 'surface', 'border', 'focus'])) {
      errors.push('tokens.color must include brand, text, surface, border, and focus.')
    } else {
      checkAllowedKeys(color, ['brand', 'text', 'surface', 'border', 'focus'], 'tokens.color', errors)
      const colorGroups: Array<[string, unknown, string[]]> = [
        ['brand', color.brand, ['rose', 'violet', 'cyan', 'gold']],
        ['text', color.text, ['primary', 'secondary', 'muted']],
        ['surface', color.surface, ['canvas', 'raised', 'elevated', 'overlay']],
        ['border', color.border, ['subtle']],
        ['focus', color.focus, ['ring']],
      ]
      for (const [group, value, keys] of colorGroups) {
        if (!hasKeys(value, keys)) {
          errors.push(`tokens.color.${group} is missing required color roles.`)
          continue
        }
        checkAllowedKeys(value, keys, `tokens.color.${group}`, errors)
        for (const key of keys) {
          if (!isCssColor(value[key])) errors.push(`tokens.color.${group}.${key} must be a supported CSS color.`)
        }
      }
      validateTextContrast(color, errors)
    }

    const spacingKeys = ['1', '2', '3', '4', '5', '6', '8', '10']
    if (!hasKeys(tokens.spacing, spacingKeys)) {
      errors.push('tokens.spacing is missing required spacing values.')
    } else {
      checkAllowedKeys(tokens.spacing, spacingKeys, 'tokens.spacing', errors)
      for (const key of spacingKeys) if (!isBoundedNumber(tokens.spacing[key], 256)) errors.push(`tokens.spacing.${key} must be between 0 and 256.`)
    }

    const radiusKeys = ['sm', 'md', 'lg', 'xl']
    if (!hasKeys(tokens.radius, radiusKeys)) {
      errors.push('tokens.radius is missing required radius values.')
    } else {
      checkAllowedKeys(tokens.radius, radiusKeys, 'tokens.radius', errors)
      for (const key of radiusKeys) if (!isBoundedNumber(tokens.radius[key], 128)) errors.push(`tokens.radius.${key} must be between 0 and 128.`)
    }

    if (!hasKeys(tokens.typography, ['body', 'display'])) {
      errors.push('tokens.typography must include body and display font stacks.')
    } else {
      checkAllowedKeys(tokens.typography, ['body', 'display'], 'tokens.typography', errors)
      for (const key of ['body', 'display']) if (!isSafeFontStack(tokens.typography[key])) errors.push(`tokens.typography.${key} is unsafe or invalid.`)
    }

    if (!hasKeys(tokens.motion, ['fast', 'standard', 'easeStandard'])) {
      errors.push('tokens.motion must include fast, standard, and easeStandard.')
    } else {
      checkAllowedKeys(tokens.motion, ['fast', 'standard', 'easeStandard'], 'tokens.motion', errors)
      if (!isBoundedNumber(tokens.motion.fast, 1000)) errors.push('tokens.motion.fast must be between 0 and 1000 milliseconds.')
      if (!isBoundedNumber(tokens.motion.standard, 1000)) errors.push('tokens.motion.standard must be between 0 and 1000 milliseconds.')
      if (typeof tokens.motion.easeStandard !== 'string' || tokens.motion.easeStandard.length < 3 || tokens.motion.easeStandard.length > 100
        || !/^[a-zA-Z0-9(),.%\s-]+$/.test(tokens.motion.easeStandard)) {
        errors.push('tokens.motion.easeStandard must be a valid easing string.')
      }
    }

    if (!hasKeys(tokens.elevation, ['card']) || typeof tokens.elevation.card !== 'string'
      || tokens.elevation.card.length === 0 || tokens.elevation.card.length > 180
      || /url\(|expression\(|javascript:/i.test(String(tokens.elevation.card))) {
      errors.push('tokens.elevation.card must be a valid shadow value.')
    } else {
      checkAllowedKeys(tokens.elevation, ['card'], 'tokens.elevation', errors)
    }
  }

  if (!Array.isArray(input.assets) || input.assets.some((asset) => typeof asset !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset))) {
    errors.push('assets must be an array of stable asset IDs.')
  } else if (new Set(input.assets).size !== input.assets.length) {
    errors.push('assets must not contain duplicate IDs.')
  }

  const metadata = input.metadata
  const statuses = ['reference', 'draft', 'review', 'published', 'deprecated', 'withdrawn']
  if (!hasKeys(metadata, ['status', 'tags']) || !statuses.includes(String(metadata.status))) {
    errors.push('metadata must contain a valid publication status and tags.')
  } else {
    checkAllowedKeys(metadata, ['status', 'tags', 'sourceRepository', 'sourceFile'], 'metadata', errors)
    if (!Array.isArray(metadata.tags) || metadata.tags.some((tag) => typeof tag !== 'string' || tag.length === 0 || tag.length > 32)) {
      errors.push('metadata.tags must be an array of short strings.')
    } else if (new Set(metadata.tags).size !== metadata.tags.length) {
      errors.push('metadata.tags must not contain duplicates.')
    }
    for (const key of ['sourceRepository', 'sourceFile']) {
      if (metadata[key] !== undefined && (typeof metadata[key] !== 'string' || metadata[key].length > 160)) {
        errors.push(`metadata.${key} must be a valid string.`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

export function assertThemeManifest(input: unknown): asserts input is ThemeManifest {
  const result = validateThemeManifest(input)
  if (!result.valid) throw new Error(`Invalid theme manifest: ${result.errors.join(' ')}`)
}
