# TIKORA Host Integration

This integration connects Tikora Themes to the existing TIKORA application. The host application owns authentication, account identity, authorization, settings persistence, service credentials, and navigation.

Implementation must be based on verified source contracts from TIKORA. Reuse the active TIKORA session; do not create an independent sign-in or account system. Never place secrets in client bundles, theme manifests, or this repository.
