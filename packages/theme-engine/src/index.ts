import { assertThemeManifest, type ThemeManifest, type ThemePlatform } from '../../theme-schema/src/index.js'
import { toThemeCssVariables, type ThemeCssVariables } from '../../theme-tokens/src/index.js'

export interface ThemeRuntimePreferences {
  reduceMotion?: boolean
}

export interface ResolvedTheme {
  id: string
  name: string
  baseMode: ThemeManifest['baseMode']
  cssVariables: ThemeCssVariables
  diagnostics: string[]
}

export interface ResolveThemeOptions {
  platform?: ThemePlatform
  preferences?: ThemeRuntimePreferences
}

export function resolveTheme(
  theme: ThemeManifest,
  options: ResolveThemeOptions = {},
): ResolvedTheme {
  assertThemeManifest(theme)

  const platform = options.platform ?? 'web'
  if (!theme.compatibility.platforms.includes(platform)) {
    throw new Error(`Theme "${theme.id}" does not support the ${platform} platform.`)
  }

  const cssVariables = toThemeCssVariables(theme)
  const diagnostics: string[] = []

  if (options.preferences?.reduceMotion) {
    cssVariables['--tk-motion-fast'] = '0ms'
    cssVariables['--tk-motion-standard'] = '0ms'
    diagnostics.push('Reduced-motion preference applied.')
  }

  if (theme.metadata.status !== 'published' && theme.metadata.status !== 'reference') {
    diagnostics.push(`Theme status is "${theme.metadata.status}" and should not be offered as a published catalog item.`)
  }

  return {
    id: theme.id,
    name: theme.name,
    baseMode: theme.baseMode,
    cssVariables,
    diagnostics,
  }
}
