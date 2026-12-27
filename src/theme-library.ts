import dark from '../themes/dark/tikora-dark/theme.json'
import light from '../themes/light/tikora-light/theme.json'
import amoled from '../themes/amoled/tikora-amoled/theme.json'
import glassHorizon from '../themes/glassmorphism/tikora-glass-horizon/theme.json'
import titaniumPrism from '../themes/3d-realistic/tikora-titanium-prism/theme.json'
import obsidianAtelier from '../themes/luxury/tikora-obsidian-atelier/theme.json'
import quietCanvas from '../themes/minimalist/tikora-quiet-canvas/theme.json'
import auroraSpectrum from '../themes/gradient/tikora-aurora-spectrum/theme.json'
import verdantGrove from '../themes/nature/tikora-verdant-grove/theme.json'
import circuitNeon from '../themes/futuristic/tikora-circuit-neon/theme.json'
import arcadeNight from '../themes/gaming/tikora-arcade-night/theme.json'
import creatorStudio from '../themes/creator/tikora-creator-studio/theme.json'
import winterFrost from '../themes/seasonal/tikora-winter-frost/theme.json'
import accessibleBalanced from '../themes/accessibility/tikora-accessible-balanced/theme.json'
import contrastPro from '../themes/high-contrast/tikora-contrast-pro/theme.json'
import { assertThemeManifest } from '../packages/theme-schema/src/index.js'
import type { ThemeManifest } from '../packages/theme-schema/src/types.js'

const manifests = [
  dark, light, amoled, glassHorizon, titaniumPrism, obsidianAtelier,
  quietCanvas, auroraSpectrum, verdantGrove, circuitNeon, arcadeNight,
  creatorStudio, winterFrost, accessibleBalanced, contrastPro,
] as unknown as ThemeManifest[]

for (const manifest of manifests) {
  assertThemeManifest(manifest)
}

export const themeLibrary = manifests
