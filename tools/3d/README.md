# 3D Asset Generation Tools

This directory contains reproducible source scripts for procedural TIKORA 3D assets. The output models are authored as PBR glTF 2.0 and must be reviewed in a glTF viewer before release.

## Requirements

Use Python 3.11 or later and install the authoring dependencies:

```bash
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

## Regenerate the initial emblem

```bash
python generate_tikora_prism_emblem.py
```

The default output path is `assets/3d/models/tikora-prism-emblem-v1.gltf`. Supply `--output` to write to a different path. The script reloads its exported model and checks its scene structure before reporting success.

All assets need registry metadata, provenance, rights review, preview renders, and target-device performance checks before being treated as production-ready.
