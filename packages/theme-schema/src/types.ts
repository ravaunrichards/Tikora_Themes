export const THEME_CATEGORY_IDS = [
  'dark',
  'light',
  'amoled',
  'glassmorphism',
  '3d-realistic',
  'luxury',
  'minimalist',
  'gradient',
  'nature',
  'futuristic',
  'gaming',
  'creator',
  'seasonal',
  'accessibility',
  'high-contrast',
] as const

export type ThemeCategoryId = (typeof THEME_CATEGORY_IDS)[number]
export type ThemeBaseMode = 'dark' | 'light' | 'amoled'
export type ThemePlatform = 'web' | 'android'
export type ThemePublicationStatus =
  | 'reference'
  | 'draft'
  | 'review'
  | 'published'
  | 'deprecated'
  | 'withdrawn'

export interface ThemeManifest {
  schemaVersion: '1.0'
  id: string
  name: string
  version: string
  category: ThemeCategoryId
  description: string
  baseMode: ThemeBaseMode
  compatibility: {
    themeEngine: string
    platforms: ThemePlatform[]
  }
  tokens: {
    color: {
      brand: { rose: string; violet: string; cyan: string; gold: string }
      text: { primary: string; secondary: string; muted: string }
      surface: { canvas: string; raised: string; elevated: string; overlay: string }
      border: { subtle: string }
      focus: { ring: string }
    }
    spacing: Record<'1' | '2' | '3' | '4' | '5' | '6' | '8' | '10', number>
    radius: { sm: number; md: number; lg: number; xl: number }
    typography: { body: string; display: string }
    motion: { fast: number; standard: number; easeStandard: string }
    elevation: { card: string }
  }
  assets: string[]
  metadata: {
    status: ThemePublicationStatus
    tags: string[]
    sourceRepository?: string
    sourceFile?: string
  }
}
