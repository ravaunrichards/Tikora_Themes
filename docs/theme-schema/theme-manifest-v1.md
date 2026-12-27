# Theme Manifest — Version 1 Draft

This document defines the initial contract to be implemented as a machine-readable schema. It is a design specification, not a validator implementation.

## Required identity fields

- schemaVersion: manifest schema version.
- id: stable, unique, lowercase kebab-case identifier.
- name: user-facing theme name.
- version: theme content version.
- category: category ID from the approved catalog.
- description: concise purpose and style description.
- compatibility: supported theme-engine and client ranges.
- tokens: semantic design-token values.
- assets: references to registered assets by stable ID.
- metadata: creator, tags, preview references, publication status, and rights information.

## Token domains

1. Color roles: brand, accent, text, surface, border, and semantic status.
2. Typography roles: display, heading, body, label, caption, and numeric.
3. Spacing and sizing: named scale values and permitted component dimensions.
4. Shape: radius, border, and outline roles.
5. Elevation: shadow and overlay roles.
6. Motion: duration, easing, and transition roles.
7. Component recipes: permitted overrides for supported TIKORA components.

## Validation rules

- Unknown schema versions must be rejected safely.
- Duplicate IDs and unresolved asset references must fail validation.
- Colors must parse and semantic foreground/background pairs must pass contrast checks.
- Numeric values must be bounded by engine-defined constraints.
- Manifests cannot define executable code, scripts, untrusted active content, or permission changes.
- Incompatible engine or client versions must not be applied.
- Optional token omissions resolve to tested defaults.

## Example manifest fields

schemaVersion: 1.0
id: example-midnight
name: Example Midnight
version: 1.0.0
category: dark
description: Example only; not a released theme
compatibility: themeEngine >=1.0.0
tokens: {}
assets: []
metadata: status draft; tags dark, example

The production JSON Schema, runtime validator, migration rules, and compatibility tests are scheduled for the schema implementation phase.
