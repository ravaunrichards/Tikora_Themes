# TIKORA Themes — Completion Checklist

This repository is being completed before work begins on repository 02 (Tikora Wallpaper). Do not start another repository until all release gates below are verified.

## Phase 1 — Repository and architecture

- [x] Professional repository layout, naming conventions, README, contribution and security guidance.
- [x] Theme manifest schema and typed theme engine.
- [x] TIKORA semantic-token adapter.
- [x] Theme catalog with fifteen theme families.
- [x] Separate ownership boundaries for themes, wallpaper, and audio libraries.

## Phase 2 — Theme starter library

- [x] Three existing TIKORA appearance modes represented as reference manifests.
- [x] Twelve additional themed concepts created as drafts.
- [x] Canonical theme catalog index and manifest validation.
- [ ] Visual review of every theme against actual TIKORA screens.
- [ ] Final color-contrast review across primary, secondary, muted, focus, and disabled states.
- [ ] Add multiple approved variants per family where required.

## Phase 3 — 3D and visual asset library

- [x] One registered PBR glTF concept model with reproducible source.
- [x] Fifteen category-specific 3D-style SVG icons.
- [x] Seven shared PBR material parameter presets.
- [x] Five tileable SVG surface-presentation overlays.
- [x] Four reusable camera and lighting scene profiles.
- [x] Four motion profiles with reduced-motion fallbacks.
- [x] Asset catalogs, registry records, and automated file-reference checks.
- [ ] Review the glTF in a production viewer and add approved high-detail variants.
- [ ] Produce photorealistic rendered previews for each theme family.
- [ ] Convert presentation overlays into optimized GPU-ready texture maps where needed.
- [ ] Add model and texture compression, file-size budgets, and device performance checks.
- [ ] Complete the full set of theme-specific 3D scenes, objects, and reusable model assets.

## Phase 4 — Theme Studio functionality

- [x] Responsive starter studio and preview workflow.
- [ ] Complete per-theme customization controls (colors, typography, spacing, corners, elevation, motion).
- [ ] Save, duplicate, rename, restore, favorite, and delete user themes.
- [ ] Import and export validated theme packages.
- [ ] Live theme preview and apply/undo controls.
- [ ] User-created theme authoring and reusable templates.
- [ ] Clear loading, empty, error, and recovery states.

## Phase 5 — TIKORA integration

- [ ] Integrate as a normal full-page TIKORA feature.
- [ ] Use existing TIKORA authentication and shared account state; do not add a second login.
- [ ] Persist theme preferences through the existing TIKORA settings contract.
- [ ] Add per-user and global theme settings with permission boundaries.
- [ ] Verify navigation, deep links, device scaling, and cross-service preference consistency.
- [ ] Confirm wallpaper and sound-library references remain in their separate repositories.

## Phase 6 — Release and verification

- [ ] Latest CI workflow passes on every supported Node matrix version after the complete asset expansion.
- [ ] Unit, integration, accessibility, and end-to-end coverage complete.
- [ ] Security, dependency, and license/provenance review complete.
- [ ] Verify deployment and rollback procedure.
- [ ] Final production-readiness report and explicit approval before repository 02 begins.

**Status:** Foundation and starter libraries are in place. Repository 01 is not yet complete; the unchecked release gates remain mandatory.
