# Verified TIKORA Host Baseline

This document records facts inspected in the current TIKORA repository. It is an integration input, not a claim that all host appearance features are already complete.

## Source repository

- Repository: ravaunrichards/Tikora
- Inspected files: root README, package.json, index.html, src/main.tsx, src/design-system.css, src/styles.css, and src/App.tsx.
- Stack documented by the host README/package metadata: React 19.3, TypeScript, Vite 8.4, Node.js 24 or later. Capacitor is imported by the host bootstrap. Supabase and LiveKit are part of the host platform.

## Existing design-system integration

The host bootstrap imports the following existing stylesheets:

- src/styles.css
- src/design-system.css
- src/ui-ux-primitives.css
- src/premium-experience.css
- src/device-compatibility.css

The design-system stylesheet already exposes semantic custom properties with the --tk- prefix, plus aliases retained for legacy screen styles. It also contains CSS selectors for html[data-tikora-theme="light"] and html[data-tikora-theme="amoled"].

The observed default appearance is dark. The exact observed color and spacing tokens are recorded in host-baseline-observed.json.

## Profile theme distinction

The host App source has a creator profile appearance field named profile_theme with the values ocean, sunset, midnight, and forest, stored on profile records. This is a profile presentation choice and must not be treated as the global application appearance setting.

## Important unknown

A complete global theme selection, persistence, and settings flow was not verified from the inspected source. Do not assume its storage table, route, event contract, or UI exists. Inspect the relevant host settings implementation before connecting persistence.

## Integration direction

1. Preserve the existing --tk- semantic token contract and legacy aliases.
2. Implement a canonical theme manifest in this repository.
3. Map the manifest to the host CSS token contract through the web adapter.
4. Keep theme application separate from profile-theme and wallpaper features.
5. Reuse the authenticated TIKORA session and its settings persistence; do not introduce another login.
6. Add new modes only with complete token maps, component coverage, accessible contrast, and preview validation.
