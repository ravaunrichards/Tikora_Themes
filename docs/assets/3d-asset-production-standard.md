# 3D Asset Production Standard

## Purpose

Build a cohesive 3D library that matches the premium TIKORA visual identity while remaining practical for product interfaces and supported devices.

## Source and delivery separation

- Preserve editable authoring sources where available.
- Store optimized runtime exports separately from editable source files.
- Prefer open, documented interchange formats for reusable assets.
- Produce platform-specific exports only when a real client requirement exists.
- Never commit render caches, temporary simulations, duplicate versions, or unapproved source material.

## Visual standards

- Use realistic materials with controlled roughness, metallic response, reflections, and lighting.
- Maintain consistent object scale, camera framing, and preview backgrounds within a collection.
- Avoid unreadable micro-detail and excessive bloom or glow.
- Provide neutral-background previews and transparent exports where needed.
- Design icons for legibility at their intended UI size.

## Technical metadata

Every asset record needs a stable ID, name, asset type, source file, delivery files, dimensions or model scale, intended use, creator/provider, creation date, license or usage-rights status, attribution requirements, optimization details, and accessibility text where applicable.

## Runtime performance

- Establish per-platform texture, geometry, file-size, and memory budgets before release.
- Use level-of-detail or simplified variants when device capability requires them.
- Compress textures and remove unused materials and geometry.
- Test load time, memory, rendering, and fallback behavior on representative low-, mid-, and high-range devices.
- Provide a non-3D or static fallback for unsupported contexts.

## Rights and provenance

Generated assets must be identified as generated. Third-party assets require documented rights for intended distribution and modification. Do not bundle fonts, textures, models, or stock material until license terms are reviewed and recorded.
