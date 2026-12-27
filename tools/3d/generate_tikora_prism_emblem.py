#!/usr/bin/env python3
"""Regenerate the original TIKORA Prism Emblem glTF asset.

Install the pinned authoring dependencies from requirements.txt, then run:
  python generate_tikora_prism_emblem.py
  python generate_tikora_prism_emblem.py --output /path/to/model.gltf
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import trimesh


def pbr_material(name: str, rgba: list[int], metallic: float, roughness: float):
    return trimesh.visual.material.PBRMaterial(
        name=name,
        baseColorFactor=rgba,
        metallicFactor=metallic,
        roughnessFactor=roughness,
        doubleSided=True,
    )


def paint(mesh: trimesh.Trimesh, color: list[int]) -> trimesh.Trimesh:
    mesh.visual.vertex_colors = np.tile(
        np.asarray(color, dtype=np.uint8),
        (len(mesh.vertices), 1),
    )
    return mesh


def move(mesh: trimesh.Trimesh, position: tuple[float, float, float]) -> trimesh.Trimesh:
    mesh.apply_translation(position)
    return mesh


def build_scene() -> trimesh.Scene:
    scene = trimesh.Scene()

    # Layered titanium pedestal with distinct satin and polished finishes.
    lower = paint(
        trimesh.creation.cylinder(radius=1.22, height=0.16, sections=10),
        [58, 67, 88, 255],
    )
    upper = paint(
        trimesh.creation.cylinder(radius=1.02, height=0.075, sections=10),
        [178, 190, 214, 255],
    )
    move(upper, (0, 0, 0.115))
    pedestal = trimesh.util.concatenate([lower, upper])

    # Rose orbit ring.
    ring = trimesh.creation.torus(
        major_radius=0.78,
        minor_radius=0.042,
        major_sections=12,
        minor_sections=4,
    )
    paint(ring, [255, 62, 133, 255])
    move(ring, (0, 0, 0.67))

    # Faceted titanium shell and violet crystal core.
    outer = trimesh.creation.icosphere(subdivisions=0, radius=0.7)
    outer.apply_scale([0.86, 0.86, 1.12])
    move(outer, (0, 0, 0.98))
    paint(outer, [178, 190, 214, 255])

    inner = trimesh.creation.icosphere(subdivisions=0, radius=0.48)
    inner.apply_scale([0.86, 0.86, 1.14])
    inner.apply_transform(
        trimesh.transformations.rotation_matrix(np.deg2rad(45), [0, 0, 1])
    )
    move(inner, (0, 0, 1.01))
    paint(inner, [148, 98, 255, 255])
    prism = trimesh.util.concatenate([outer, inner])

    # Floating accents in the TIKORA rose, violet, and gold palette.
    accents: list[trimesh.Trimesh] = []
    for color, position, radius in [
        ([255, 62, 133, 255], (-1.03, -0.08, 0.55), 0.13),
        ([148, 98, 255, 255], (1.05, 0.14, 0.48), 0.12),
        ([244, 188, 83, 255], (0.62, -0.76, 0.62), 0.105),
    ]:
        sphere = trimesh.creation.icosphere(subdivisions=0, radius=radius)
        move(sphere, position)
        paint(sphere, color)
        accents.append(sphere)
    accent_mesh = trimesh.util.concatenate(accents)

    unified = trimesh.util.concatenate([pedestal, ring, prism, accent_mesh])
    unified.visual.material = pbr_material(
        "TIKORA Titanium Crystal PBR",
        [255, 255, 255, 255],
        metallic=0.82,
        roughness=0.2,
    )
    scene.add_geometry(
        unified,
        geom_name="TIKORA Prism Emblem",
        node_name="TIKORA Prism Emblem",
    )
    scene.metadata = {
        "title": "TIKORA Prism Emblem",
        "assetId": "tikora-prism-emblem-v1",
        "units": "meters",
        "description": (
            "Procedural low-poly PBR emblem combining dark titanium, polished "
            "metal, faceted crystal, and TIKORA accent colors."
        ),
    }
    return scene


def export_and_validate(output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    exported = trimesh.exchange.gltf.export_gltf(
        build_scene(),
        include_normals=True,
        embed_buffers=True,
        merge_buffers=True,
    )
    model = exported.get("model.gltf")
    if not model:
        raise RuntimeError("The glTF exporter did not return model.gltf.")

    output.write_bytes(model)
    loaded = trimesh.load(output, force="scene")
    if not isinstance(loaded, trimesh.Scene) or len(loaded.geometry) != 1:
        raise RuntimeError("The exported model failed scene validation.")

    print(
        f"Created {output} ({output.stat().st_size:,} bytes; "
        f"{len(loaded.geometry)} mesh; PBR materials embedded)."
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("assets/3d/models/tikora-prism-emblem-v1.gltf"),
    )
    args = parser.parse_args()
    export_and_validate(args.output)


if __name__ == "__main__":
    main()
