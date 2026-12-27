import { resolveTheme, type ResolveThemeOptions, type ResolvedTheme } from '../../../packages/theme-engine/src/index.js'
import type { ThemeManifest } from '../../../packages/theme-schema/src/types.js'

export interface ApplyThemeOptions extends ResolveThemeOptions {
  target?: HTMLElement
}

export function applyResolvedTheme(
  resolved: ResolvedTheme,
  target: HTMLElement = document.documentElement,
): () => void {
  const previousMode = target.getAttribute('data-tikora-theme')
  const previousValues = new Map<string, { value: string; priority: string }>()

  target.setAttribute('data-tikora-theme', resolved.baseMode)

  for (const [name, value] of Object.entries(resolved.cssVariables)) {
    previousValues.set(name, {
      value: target.style.getPropertyValue(name),
      priority: target.style.getPropertyPriority(name),
    })
    target.style.setProperty(name, value)
  }

  return () => {
    if (previousMode === null) target.removeAttribute('data-tikora-theme')
    else target.setAttribute('data-tikora-theme', previousMode)

    for (const [name, previous] of previousValues) {
      if (previous.value) target.style.setProperty(name, previous.value, previous.priority)
      else target.style.removeProperty(name)
    }
  }
}

export function applyThemeToDocument(
  theme: ThemeManifest,
  options: ApplyThemeOptions = {},
): () => void {
  const resolved = resolveTheme(theme, options)
  return applyResolvedTheme(resolved, options.target ?? document.documentElement)
}
