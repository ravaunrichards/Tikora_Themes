import { useEffect, useMemo, useRef, useState } from 'react'
import { applyThemeToDocument } from '../adapters/web/src/index.js'
import { assertThemeManifest } from '../packages/theme-schema/src/index.js'
import type { ThemeManifest } from '../packages/theme-schema/src/types.js'
import { themeLibrary } from './theme-library'
import prismPreview from '../assets/3d/previews/tikora-prism-emblem-v1.svg'

const collections = [
  'Dark', 'Light', 'AMOLED', 'Glassmorphism', '3D Realistic', 'Luxury',
  'Minimalist', 'Gradient', 'Nature', 'Futuristic', 'Gaming',
  'Creator', 'Seasonal', 'Accessibility', 'High Contrast',
]

function ThemeCard({
  theme,
  selected,
  onSelect,
}: {
  theme: ThemeManifest
  selected: boolean
  onSelect: () => void
}) {
  const colors = theme.tokens.color
  return (
    <button
      className={`theme-card ${selected ? 'theme-card--selected' : ''}`}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
    >
      <div className="theme-card__art" style={{ background: colors.surface.canvas }}>
        <div className="theme-card__orb theme-card__orb--one" style={{ background: colors.brand.violet }} />
        <div className="theme-card__orb theme-card__orb--two" style={{ background: colors.brand.rose }} />
        <div className="theme-card__mini-window" style={{ background: colors.surface.raised, borderColor: colors.border.subtle }}>
          <span style={{ background: colors.brand.cyan }} />
          <span style={{ background: colors.brand.rose }} />
          <span style={{ background: colors.brand.gold }} />
          <i style={{ background: colors.surface.elevated }} />
        </div>
        <span className="theme-card__base-label">{theme.baseMode.toUpperCase()} · {theme.metadata.status.toUpperCase()}</span>
      </div>
      <div className="theme-card__meta">
        <div>
          <strong>{theme.name}</strong>
          <span>{theme.description}</span>
        </div>
        <span className="theme-card__arrow" aria-hidden="true">↗</span>
      </div>
      <div className="theme-card__swatches" aria-label="Theme accent colors">
        {Object.values(colors.brand).map((color, index) => (
          <span key={index} style={{ background: color }} />
        ))}
      </div>
      {selected && <span className="theme-card__selected">Selected preview</span>}
    </button>
  )
}

function App() {
  const [selectedId, setSelectedId] = useState(() => localStorage.getItem('tikora-themes.selected') ?? 'tikora-dark')
  const [activeCollection, setActiveCollection] = useState('All collections')
  const [query, setQuery] = useState('')
  const [customAccents, setCustomAccents] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('tikora-themes.custom-accents') ?? '{}') as Record<string, string> } catch { return {} }
  })
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('tikora-themes.favorites') ?? '[]') as string[] } catch { return [] }
  })
  const [importedTheme, setImportedTheme] = useState<ThemeManifest | null>(null)
  const [userThemes, setUserThemes] = useState<ThemeManifest[]>(() => {
    try { return JSON.parse(localStorage.getItem('tikora-themes.user-themes') ?? '[]') as ThemeManifest[] } catch { return [] }
  })
  const [showFavorites, setShowFavorites] = useState(false)
  const [accent, setAccent] = useState('#8B78FF')
  const importInput = useRef<HTMLInputElement>(null)
  const availableThemes = useMemo(
    () => [...themeLibrary, ...userThemes, ...(importedTheme && ![...themeLibrary, ...userThemes].some((theme) => theme.id === importedTheme.id) ? [importedTheme] : [])],
    [importedTheme, userThemes],
  )
  const selectedTheme = useMemo(
    () => availableThemes.find((theme) => theme.id === selectedId) ?? themeLibrary[0],
    [availableThemes, selectedId],
  )
  const previewTheme = useMemo<ThemeManifest>(() => ({
    ...selectedTheme,
    tokens: {
      ...selectedTheme.tokens,
      color: { ...selectedTheme.tokens.color, brand: { ...selectedTheme.tokens.color.brand, violet: accent } },
    },
  }), [selectedTheme, accent])

  useEffect(() => {
    localStorage.setItem('tikora-themes.selected', selectedId)
    localStorage.setItem('tikora-themes.favorites', JSON.stringify(favorites))
    localStorage.setItem('tikora-themes.custom-accents', JSON.stringify(customAccents))
    localStorage.setItem('tikora-themes.user-themes', JSON.stringify(userThemes))
  }, [selectedId, favorites, customAccents, userThemes])

  useEffect(() => {
    setAccent(customAccents[selectedTheme.id] ?? selectedTheme.tokens.color.brand.violet)
  }, [selectedTheme, customAccents])

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    return applyThemeToDocument(previewTheme, {
      platform: 'web',
      preferences: { reduceMotion },
    })
  }, [previewTheme])

  const toggleFavorite = () => setFavorites((current) =>
    current.includes(selectedTheme.id) ? current.filter((id) => id !== selectedTheme.id) : [...current, selectedTheme.id],
  )

  const exportTheme = () => {
    const blob = new Blob([JSON.stringify(previewTheme, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${previewTheme.id}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const importTheme = async (file?: File) => {
    if (!file) return
    try {
      if (file.size > 1024 * 1024) throw new Error('Theme file must be 1 MB or smaller.')
      const manifest = JSON.parse(await file.text()) as ThemeManifest
      assertThemeManifest(manifest)
      setImportedTheme(manifest)
      setSelectedId(manifest.id)
      setActiveCollection('All collections')
      setQuery('')
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'The theme file could not be imported.')
    }
  }

  const saveUserTheme = (theme: ThemeManifest) => {
    setUserThemes((current) => [...current.filter((item) => item.id !== theme.id), theme])
    setSelectedId(theme.id)
  }
  const duplicateTheme = () => {
    const id = selectedTheme.id + '-custom-' + Date.now().toString(36)
    saveUserTheme({ ...selectedTheme, id, name: selectedTheme.name + ' Copy', metadata: { ...selectedTheme.metadata, status: 'draft' } })
  }
  const renameTheme = () => {
    if (!userThemes.some((theme) => theme.id === selectedTheme.id)) { window.alert('Duplicate a library theme before renaming it.'); return }
    const name = window.prompt('Name this theme', selectedTheme.name)?.trim()
    if (name) saveUserTheme({ ...selectedTheme, name })
  }
  const deleteTheme = () => {
    if (!userThemes.some((theme) => theme.id === selectedTheme.id)) { window.alert('Built-in library themes cannot be deleted.'); return }
    if (!window.confirm('Delete ' + selectedTheme.name + '?')) return
    setUserThemes((current) => current.filter((theme) => theme.id !== selectedTheme.id))
    setFavorites((current) => current.filter((id) => id !== selectedTheme.id))
    setSelectedId(themeLibrary[0].id)
  }
  const restoreTheme = () => {
    setCustomAccents((current) => { const next = { ...current }; delete next[selectedTheme.id]; return next })
    if (userThemes.some((theme) => theme.id === selectedTheme.id)) { setUserThemes((current) => current.filter((theme) => theme.id !== selectedTheme.id)); setSelectedId(themeLibrary[0].id) }
    else setAccent(selectedTheme.tokens.color.brand.violet)
  }

  const filteredThemes = availableThemes.filter((theme) => {
    const matchesQuery = `${theme.name} ${theme.description} ${theme.category}`
      .toLowerCase()
      .includes(query.toLowerCase())
    const matchesCollection = activeCollection === 'All collections'
      || theme.category === activeCollection.toLowerCase().replaceAll(' ', '-')
    return matchesQuery && matchesCollection && (!showFavorites || favorites.includes(theme.id))
  })

  return (
    <div className="studio-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="TIKORA Themes home">
          <span className="brand__mark">T</span>
          <span><strong>TIKORA</strong><small>THEMES STUDIO</small></span>
        </a>
        <div className="sidebar__label">WORKSPACE</div>
        <nav className="sidebar__nav" aria-label="Workspace">
          <a className="nav-link nav-link--active" href="#library"><span>◈</span> Theme library</a>
          <a className="nav-link" href="#collections"><span>▦</span> Collections</a>
          <a className="nav-link" href="#preview"><span>◇</span> Live preview</a>
          <a className="nav-link nav-link--muted" href="#assets"><span>✧</span> 3D asset library</a>
        </nav>
        <div className="sidebar__bottom">
          <div className="sidebar__status"><span /> 15-theme starter</div>
          <small>Repository 01 / 05</small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">TIKORA <span>/</span> DESIGN SYSTEM <span>/</span> THEMES</div>
          <div className="topbar__right">
            <span className="build-tag">CONCEPT PREVIEW</span>
            <span className="avatar">T</span>
          </div>
        </header>

        <div className="content">
          <section className="hero">
            <div className="hero__copy">
              <div className="eyebrow"><span /> THE VISUAL LANGUAGE OF TIKORA</div>
              <h1>Make TIKORA<br /><em>feel like yours.</em></h1>
              <p>Explore refined visual systems, preview the details, and shape a consistent experience across the TIKORA ecosystem.</p>
              <a className="hero__link" href="#library">Explore the library <span>↘</span></a>
            </div>
            <div className="hero__art" aria-hidden="true">
              <img className="hero__render" src={prismPreview} alt="" />
              <div className="hero__ring hero__ring--outer" />
              <div className="hero__ring hero__ring--inner" />
              <div className="hero__orb hero__orb--violet" />
              <div className="hero__orb hero__orb--rose" />
              <div className="hero__orb hero__orb--gold" />
              <div className="hero__glass">
                <div className="hero__glass-top"><span /><span /><span /></div>
                <div className="hero__glass-line hero__glass-line--wide" />
                <div className="hero__glass-line" />
                <div className="hero__glass-chip" />
              </div>
            </div>
            <div className="hero__index">01 — 15 <span>COLLECTIONS PLANNED</span></div>
          </section>

          <section className="section-heading" id="library">
            <div>
              <div className="eyebrow">CURATED STARTING POINTS</div>
              <h2>Theme library</h2>
              <p>The library includes the three existing TIKORA appearance modes plus twelve curated theme concepts. The new collections remain drafts until visual, accessibility, and device reviews are complete.</p>
            </div>
            <div className="library-count"><strong>{themeLibrary.length.toString().padStart(2, '0')}</strong><span>THEME CONCEPTS</span></div>
          </section>

          <div className="toolbar">
            <label className="search">
              <span aria-hidden="true">⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search themes..." />
              <kbd>⌘ K</kbd>
            </label>
            <span className="toolbar__note">Sorted by TIKORA collection</span>
          </div>

          <section className="theme-grid" aria-label="Available themes">
            {filteredThemes.map((theme) => (
              <ThemeCard
                key={theme.id}
                theme={theme}
                selected={selectedId === theme.id}
                onSelect={() => setSelectedId(theme.id)}
              />
            ))}
            {filteredThemes.length === 0 && <div className="empty-state">No reference themes match this search. The wider collection is planned for the next build phases.</div>}
          </section>

          <section className="lower-grid" id="collections">
            <div className="collection-panel">
              <div className="panel-heading">
                <div><div className="eyebrow">EXPLORE BY FEEL</div><h2>Collections</h2></div>
                <span>15 FAMILIES</span>
              </div>
              <div className="collection-chips">
                <button className={activeCollection === 'All collections' ? 'chip chip--active' : 'chip'} onClick={() => setActiveCollection('All collections')}>All collections</button>
                {collections.map((collection) => (
                  <button key={collection} className={activeCollection === collection ? 'chip chip--active' : 'chip'} onClick={() => setActiveCollection(collection)}>{collection}</button>
                ))}
              </div>
              <p className="panel-footnote">Fifteen theme families now have a starter concept. Draft collections still require final artwork, review, and release approval.</p>
            </div>

            <div className="preview-panel" id="preview">
              <div className="panel-heading">
                <div><div className="eyebrow">CURRENT SELECTION</div><h2>Live preview</h2></div>
                <span className="preview-live"><i /> LIVE</span>
              </div>
              <div className="device-preview">
                <div className="device-preview__top"><span>9:41</span><span>● ● ●</span></div>
                <div className="device-preview__brand"><b>T</b><strong>tikora</strong><span>•••</span></div>
                <div className="device-preview__tabs"><b>For You</b><span>Following</span><span>LIVE</span></div>
                <div className="device-preview__feature">
                  <div className="device-preview__feature-art"><span /><i /></div>
                  <div className="device-preview__feature-copy"><b>Your world, your style.</b><small>THE TIKORA COMMUNITY</small></div>
                </div>
                <div className="device-preview__post"><span /><div><i /><i /><i /></div></div>
                <div className="device-preview__post device-preview__post--short"><span /><div><i /><i /></div></div>
                <div className="device-preview__nav"><i /><i /><i /><i /><i /></div>
              </div>
              <div className="preview-panel__footer"><strong>{selectedTheme.name}</strong><span>{selectedTheme.baseMode.toUpperCase()} · {selectedTheme.id}</span></div>
              <div className="studio-actions" aria-label="Theme actions">
                <label className="studio-actions__color">Accent <input aria-label="Custom accent color" type="color" value={accent} onChange={(event) => { const value = event.target.value; setAccent(value); setCustomAccents((current) => ({ ...current, [selectedTheme.id]: value })) }} /></label>
                <button type="button" onClick={toggleFavorite}>{favorites.includes(selectedTheme.id) ? '★ Saved favorite' : '☆ Add favorite'}</button>
                <button type="button" onClick={duplicateTheme}>Duplicate</button>
                <button type="button" onClick={renameTheme}>Rename</button>
                <button type="button" onClick={deleteTheme}>Delete custom</button>
                <button type="button" onClick={restoreTheme}>Restore defaults</button>
                <button type="button" onClick={exportTheme}>Export JSON</button>
                <button type="button" onClick={() => importInput.current?.click()}>Import theme</button>
                <input ref={importInput} hidden type="file" accept="application/json,.json" onChange={(event) => { void importTheme(event.target.files?.[0]); event.currentTarget.value = '' }} />
              </div>
            </div>
          </section>

          <section className="asset-note" id="assets">
            <div className="asset-note__icon">✧</div>
            <div><strong>Premium 3D library — production phase</strong><p>Material systems, realistic 3D icons, model sources, optimized exports, and theme preview scenes are being tracked separately from wallpaper and sound repositories.</p></div>
            <span className="asset-note__status">PLANNED</span>
          </section>
          <footer className="footer"><span>TIKORA THEMES</span><span>REPOSITORY 01 · 15-PACK STARTER PREVIEW</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
