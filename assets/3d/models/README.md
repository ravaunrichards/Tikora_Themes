# 3D Models

Store optimized, reusable 3D models in this directory. Each model must have a stable ID and a matching record in `assets/metadata/`.

## Current model

- **Asset:** TIKORA Prism Emblem
- **File:** `tikora-prism-emblem-v1.gltf`
- **Format:** glTF 2.0, JSON with embedded geometry buffer
- **Geometry:** One unified mesh; 152 vertices and 276 triangles
- **Material:** PBR metallic/roughness material with vertex-color accents
- **Preview:** `../previews/tikora-prism-emblem-v1.svg` (illustrative presentation artwork, not a model render)\n- **Source:** `tools/3d/generate_tikora_prism_emblem.py`
- **Registry:** `assets/metadata/tikora-prism-emblem-v1.json`

The model is an initial concept asset, not a completed 3D library. It needs review in a glTF viewer, a rendered preview, higher-detail variants where appropriate, and performance checks on supported devices before being published as a production theme asset.

## Naming

Use `<asset-name>-v<major>.gltf` for runtime exports. Keep editable source scripts and authoring dependencies under `tools/3d/`. Keep metadata separate from the model.
