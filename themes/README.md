# Theme Collections

Each theme family has its own folder. A released theme must contain a versioned manifest, stable theme ID, validated token values, asset references, a preview, compatibility metadata, and documented rights for every bundled asset.

## Catalog rules

- Theme IDs are globally unique and never recycled.
- Category names come from the catalog/categories.json file.
- Theme manifests contain data only; no executable code.
- A theme may be draft, review, published, deprecated, or withdrawn.
- Theme assets must exist in the asset registry and pass rights and performance checks.
- Variants should share semantic roles rather than copy unrelated token sets.

See the manifest draft in docs/theme-schema/theme-manifest-v1.md.
