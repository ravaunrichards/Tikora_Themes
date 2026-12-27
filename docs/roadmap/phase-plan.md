# Tikora Themes — Delivery Phases

Work proceeds in order. A phase is not complete until its acceptance criteria are verified and recorded.

## Phase 0 — Repository foundation

- Establish repository identity, naming, contribution rules, architecture, and theme taxonomy.
- Define asset provenance and licensing requirements.
- Define TIKORA ownership and integration boundaries.
- Create quality and phase-completion standards.

**Status:** Complete. Repository identity, contribution rules, architecture, theme taxonomy, asset metadata standards, TIKORA integration boundaries, quality criteria, and the initial directory structure are committed.

## Phase 1 — Product requirements and design system

- Confirm supported TIKORA clients and device matrix from the actual application.
- Finalize theme categories, theme use cases, and baseline themes.
- Define semantic tokens, component recipes, accessibility rules, and preview standards.
- Review the existing TIKORA visual language to avoid creating a disconnected design system.

## Phase 2 — Theme schema and catalog

- Implement the versioned theme manifest schema.
- Add runtime validation, compatibility checks, asset-reference validation, and safe fallbacks.
- Add catalog indexing, filtering metadata, and sample manifests.
- Add schema migration and validation tests.

## Phase 3 — Premium visual and 3D asset library

- Produce original TIKORA-matching 3D icons, objects, surfaces, materials, previews, and motion assets.
- Keep editable sources and optimized exports organized.
- Record provenance, usage rights, accessibility descriptions, dimensions, and performance variants.
- Review each asset at real UI size and on representative devices.

## Phase 4 — Theme engine and platform adapters

- Implement deterministic token resolution and permitted user overrides.
- Implement web and mobile adapters based on verified TIKORA client architecture.
- Add accessibility constraints, fallback behavior, and platform-specific tests.
- Verify theme apply, preview, reset, and persistence.

## Phase 5 — Theme Studio and user library

- Implement discovery, search, category browsing, preview, customization, favorites, and saved themes.
- Add duplicate, reset, import, and export with strict validation.
- Integrate with the existing TIKORA session and settings contract.
- Add administrative publishing controls if required by the TIKORA product design.

## Phase 6 — Verification and release

- Complete automated tests, accessibility review, visual regression, security review, and performance checks.
- Verify supported devices, deployment, rollback, and compatibility.
- Publish release documentation and a verified completion report.

Do not move to another repository in the five-repository programme until Tikora Themes is completed and reviewed.


## Implementation checkpoint — 2026-12-26

### Completed in the repository
- Repository foundation, naming, documentation, and ownership boundaries.
- Verified TIKORA host token baseline and global-theme/profile-theme distinction.
- Versioned theme manifest schema, runtime validator, semantic token mapper, and web adapter.
- Theme Studio starter interface and fifteen-family catalog index.
- Three host-reference themes and twelve explicitly draft theme concepts.
- Initial registered TIKORA Prism Emblem glTF 2.0 PBR model and procedural generator source.
- GitHub Actions workflow configured for Node.js 24 and 26.

### Still in progress
- Final CI verification after the fifteen-theme catalog and PBR asset checks were added.
- Visual review and contrast verification for every theme on real TIKORA screens.
- Complete 3D asset library, rendered preview images, source and optimized variants.
- Theme customization, favorites, user-created themes, import/export, and saved theme preferences.
- TIKORA host integration. Authentication and global settings persistence must reuse the existing host contracts; no second login or duplicate account system is allowed.

### Release rule
The twelve new theme packs remain drafts. Do not mark them published until visual review, accessibility checks, device compatibility, and the TIKORA host integration checks have passed.
