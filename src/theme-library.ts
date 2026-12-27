import dark from '../themes/dark/tikora-dark/theme.json'
import light from '../themes/light/tikora-light/theme.json'
import amoled from '../themes/amoled/tikora-amoled/theme.json'
import { assertThemeManifest } from '../packages/theme-schema/src/index.js'
import type { ThemeManifest } from '../packages/theme-schema/src/types.js'

const manifests = [dark, light, amoled] as unknown as ThemeManifest[]

for (const manifest of manifests) {
  assertThemeManifest(manifest)
}

export const themeLibrary = manifests
