# Tikora Themes

A dedicated, platform-aware theme library for TIKORA. This repository is the source of truth for theme definitions, design tokens, theme previews, visual assets, customization rules, and platform adapters.

> **Repository status:** Active implementation. The theme schema, engine, web adapter, starter Theme Studio, fifteen theme manifests, and initial 3D asset catalogs are present. This is not a production release until the remaining functional, integration, visual, accessibility, and CI gates in `docs/roadmap/completion-checklist.md` pass.

## Product goals

- Deliver a cohesive, premium TIKORA visual language without forcing every surface to look identical.
- Support light, dark, AMOLED, high-contrast, accessible, creator, gaming, seasonal, and other curated theme families.
- Store theme definitions as versioned, validated, platform-neutral manifests.
- Keep colors, typography, spacing, elevation, shapes, motion, and component recipes as structured design tokens.
- Provide consistent previews and safe apply / reset / import / export behavior.
- Support web and mobile through explicit adapters rather than duplicating theme definitions.
- Keep the visual asset library traceable, optimized, licensed, and organized.

## Repository boundaries

This repository owns global application theme data, semantic tokens, theme-specific 3D visual assets, schema and tooling, preview/customization experiences, and integration adapters. Wallpapers, system sounds, notification sounds, and ringtones belong to their separate TIKORA repositories; this repository may reference them but must not duplicate their catalogs or media. It does not own TIKORA authentication, user accounts, payments, messaging, live services, or the application's global navigation. Those are integrated through approved TIKORA contracts.

## Planned capabilities

1. Theme catalog, categories, search, filters, favorites, and preview.
2. Theme manifest schema with validation and version compatibility.
3. Design-token system for semantic colors, typography, spacing, shape, elevation, and motion.
4. Component recipes for navigation, buttons, cards, forms, chat surfaces, profile surfaces, and creator interfaces.
5. 3D and 2D asset library with source files, optimized exports, previews, metadata, and usage rights.
6. Customization studio with live preview, save, duplicate, reset, import, and export.
7. Platform adapters for TIKORA-supported web and mobile surfaces.
8. Accessibility checks, visual regression tests, performance checks, and release validation.

## Visual direction

The TIKORA identity should feel premium, modern, precise, and recognizable. Use realistic 3D materials selectively: dark titanium, brushed metal, glass, ceramic, soft-touch surfaces, and restrained lighting. 3D assets must complement usability, not reduce contrast, readability, performance, or accessibility.

Theme families may have distinct personalities, but shared design tokens and interaction standards must keep the TIKORA experience coherent.

## Planned repository layout

| Path | Responsibility |
| --- | --- |
| `docs/` | Architecture, product, integration, asset, and quality standards |
| `themes/` | Theme families and versioned theme manifests |
| `design-system/` | Canonical token definitions and component recipes |
| `assets/` | 3D models, icons, materials, textures, previews, and motion |
| `packages/` | Platform-neutral schema, token utilities, and theme engine |
| `adapters/` | Platform-specific theme application layers |
| `apps/theme-studio/` | Theme browsing, preview, and customization experience |
| `tests/` | Schema, accessibility, visual, integration, and performance tests |
| `scripts/` | Validation, asset checks, generation, and release automation |
| `integrations/` | TIKORA integration contracts and adapters |

Directories will be introduced as their implementation begins; empty or speculative application scaffolding is intentionally avoided.

## Asset and licensing rules

- Never commit secrets, private credentials, or production environment values.
- Every third-party or generated asset must have a source record, creator/provider, license or usage-rights status, and attribution requirements where applicable.
- Preserve editable source files when available; keep optimized runtime exports separate.
- Avoid duplicate assets. Use stable IDs and a searchable manifest.
- Do not commit huge raw render caches or temporary exports.
- Fonts, sounds, images, and 3D models must be cleared for the intended distribution before release.

## Engineering principles

- Prefer semantic design tokens over hard-coded colors and dimensions.
- Validate manifests before a theme can be published or applied.
- Provide safe fallbacks for missing, unsupported, or incompatible tokens.
- Respect system theme preference and accessibility settings unless the user explicitly overrides them.
- Do not let theme application alter identity, permissions, security, or business logic.
- Keep user customizations separate from bundled theme definitions.
- Test on supported device classes and screen sizes.

## Development status

The current repository contains working theme infrastructure and a starter Studio. A feature is not considered complete until its implementation, documentation, tests, accessibility checks, asset records, and integration verification have passed.

See [the implementation phases](docs/roadmap/phase-plan.md) for the delivery sequence.


## Current implementation status

The repository has a working React, TypeScript, and Vite Theme Studio, a schema-backed theme manifest engine, a web adapter for TIKORA's existing `--tk-` semantic CSS tokens, and a fifteen-family starter catalogue.

- **3 reference themes:** TIKORA Dark, TIKORA Light, and TIKORA AMOLED, based on inspected host design-system values.
- **12 draft concepts:** Glass Horizon, Titanium Prism, Obsidian Atelier, Quiet Canvas, Aurora Spectrum, Verdant Grove, Circuit Neon, Arcade Night, Creator Studio, Winter Frost, Accessible Balanced, and Contrast Pro.
- **3D starter library:** one reusable glTF 2.0 PBR prism model, fifteen theme-family vector icons, seven shared PBR material presets, five tileable SVG surface overlays, four presentation-scene profiles, and four reduced-motion-aware motion presets, with registry metadata.
- **Automation:** GitHub Actions quality workflow for Node.js 24 and 26, with type, test, catalog, manifest, and asset validation commands.

Draft themes are review material, not released themes. The initial 3D emblem is a concept asset; the wider 3D collection, preview renders, higher-detail variants, and device-performance reviews remain in progress. The repository is not yet integrated into the live TIKORA navigation/settings flow. The host's global preference persistence contract must be verified before connecting saved theme preferences.

Run locally with Node.js 24 or 26:

```bash
npm install
npm run quality
npm run build
npm run dev
```

Generate the initial 3D model with Python:

```bash
python -m pip install -r tools/3d/requirements.txt
python tools/3d/generate_tikora_prism_emblem.py
```
