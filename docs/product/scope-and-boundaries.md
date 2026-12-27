# Product Scope and Repository Boundaries

## What Tikora Themes owns

- Global application appearance themes for TIKORA surfaces.
- Semantic palettes, typography, spacing, shape, elevation, motion, and component recipes.
- Theme manifest format, schema validation, theme engine, and supported platform adapters.
- Theme discovery, category filtering, preview, customization, favorites, saved themes, reset, import, and export.
- Theme-specific 3D visual assets, icon treatments, materials, preview renders, and asset metadata.
- Compatibility, accessibility, security, and performance rules for applying themes.

## What remains in separate repositories

The five-repository programme has deliberately separated visual and audio libraries:

- Wallpaper files and wallpaper collections belong in Tikora_Wallpaper.
- System interaction sounds belong in Tikora_System_Sound.
- Notification alerts and reminder tones belong in Tikora_Notification_Sound.
- Incoming call and contact ringtones belong in Tikora_Ringtones.

Tikora Themes may reference those libraries through stable asset IDs or integration contracts when available, but it must not copy their media into this repository or maintain duplicate catalogs.

## What remains owned by the TIKORA application

The host app owns account identity, authentication, user authorization, profile data, global navigation, settings persistence, payments, and service credentials. Theme code must reuse the existing TIKORA session and settings contract.

## Important distinction

Global application themes are different from creator profile appearance choices and wallpapers. A profile cover/theme choice changes the presentation of one creator profile. A wallpaper changes a device or app background. A global theme changes semantic UI tokens and supported component surfaces across the application. Keep these models separate.

## Theme behavior

A theme may customize approved visual properties, but it must never change permissions, privacy, security, product behavior, moderation, or critical interaction semantics. System accessibility requirements and user accessibility preferences remain enforced.
