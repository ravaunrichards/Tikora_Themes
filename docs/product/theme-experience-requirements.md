# Theme Experience Requirements

## Primary user journey

1. Open TIKORA Settings and choose Appearance / Themes.
2. Browse curated theme families and collections.
3. Preview a theme before applying it.
4. Apply the theme to the supported TIKORA application surfaces.
5. Save favorites and user-created variants.
6. Adjust allowed colors, accents, density, and component treatments.
7. Save, duplicate, reset, or export a validated custom theme.
8. Return to System Default or the TIKORA default at any time.

The precise navigation entry and settings route must be aligned with the existing TIKORA app during host integration.

## Discovery

Required catalog functions:

- Featured and recommended collections.
- Category browsing across the 15 planned theme families.
- Search by theme name, category, material, mood, and tags.
- Filters for dark/light/AMOLED compatibility, accessibility, animation, and device capability.
- Theme detail pages with representative screen previews.
- Favorites, recently used themes, and saved custom themes.

## Preview and customization

- Provide a full-page or large preview, not only a small thumbnail.
- Let users compare the current appearance with the selected theme.
- Preview representative TIKORA surfaces: feed, profile, messaging, LIVE, creator tools, settings, and navigation.
- Allow edits only to documented theme tokens.
- Show validation feedback before save or apply.
- Keep user edits separate from the immutable bundled theme definition.

## Required states

Include loading, empty catalog, no search results, preview error, unsupported theme, incompatible version, import rejected, save failed, successful apply, and reset confirmation/success.

## User control

- Clearly identify the active theme.
- Provide a fast return to the system or default theme.
- Do not force a theme on users without consent.
- Respect device accessibility preferences.
- Persist preference through TIKORA's existing settings contract once verified.

## Scope separation

Theme appearance is distinct from device wallpaper, notification sounds, system sounds, ringtones, and creator profile styling. Those features remain owned by their respective TIKORA areas/repositories.
