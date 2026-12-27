# TIKORA Integration Contract

## Ownership boundary

Tikora Themes supplies theme catalog data, manifests, preview assets, customization capabilities, and theme application adapters. The host TIKORA application remains the owner of authentication, account identity, authorization, user settings storage, billing, navigation, and service credentials.

## Identity and session

- Reuse the existing TIKORA authenticated session and account context.
- Do not create a second sign-in, registration, password store, or independent identity provider.
- Obtain user identity through the host application's approved integration interface.
- Never store access tokens, refresh tokens, service-role keys, or provider secrets in this repository or in client-side manifests.

## Settings and persistence

Theme selection and user customization should be persisted through the existing TIKORA settings/data contract. Exact tables, API routes, authorization rules, and ownership policies must be inspected in the TIKORA source before implementation; this document does not assume their names.

## Runtime integration

The host requests a catalog and compatible manifests; the engine validates and resolves the selection; the adapter applies supported tokens; and user changes are saved through the existing host settings contract. Reset returns to the host-approved default or system preference. Unsupported themes or invalid manifests fall back safely and report diagnostics.

## Security requirements

Theme packages are data, never executable plugins. Validate imports, constrain asset references, sanitize text, enforce file-size limits, and prevent arbitrary remote content execution. Server-side authorization remains in TIKORA.

## Integration acceptance

Integration is incomplete until session reuse, settings persistence, authorization, offline/error behavior, platform parity, and reset behavior have been tested against the actual TIKORA services.
