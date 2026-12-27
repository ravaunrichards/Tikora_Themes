import type { ThemeManifest } from '../../theme-schema/src/types.js'

export type ThemeCssVariables = Record<string, string>

export function toThemeCssVariables(theme: ThemeManifest): ThemeCssVariables {
  const { color, spacing, radius, typography, motion, elevation } = theme.tokens
  const variables: ThemeCssVariables = {
    '--tk-brand-rose': color.brand.rose,
    '--tk-brand-violet': color.brand.violet,
    '--tk-brand-cyan': color.brand.cyan,
    '--tk-brand-gold': color.brand.gold,
    '--tk-text-primary': color.text.primary,
    '--tk-text-secondary': color.text.secondary,
    '--tk-text-muted': color.text.muted,
    '--tk-surface-canvas': color.surface.canvas,
    '--tk-surface-raised': color.surface.raised,
    '--tk-surface-elevated': color.surface.elevated,
    '--tk-surface-overlay': color.surface.overlay,
    '--tk-border-subtle': color.border.subtle,
    '--tk-focus-ring': color.focus.ring,
    '--tk-font-body': typography.body,
    '--tk-font-display': typography.display,
    '--tk-motion-fast': `${motion.fast}ms`,
    '--tk-motion-standard': `${motion.standard}ms`,
    '--tk-ease-standard': motion.easeStandard,
    '--tk-shadow-card': elevation.card,
  }

  for (const [key, value] of Object.entries(spacing)) {
    variables[`--tk-space-${key}`] = `${value}px`
  }
  for (const [key, value] of Object.entries(radius)) {
    variables[`--tk-radius-${key}`] = `${value}px`
  }

  return variables
}
