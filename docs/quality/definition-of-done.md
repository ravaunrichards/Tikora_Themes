# Definition of Done

A repository feature or release is complete only when all applicable criteria pass.

## Product and design

- Requirements and supported behavior are documented.
- UI states include loading, empty, error, disabled, selected, and success where relevant.
- Theme previews accurately represent the applied theme.
- Visual design matches TIKORA and works at supported screen sizes.

## Theme data and assets

- Every manifest validates against the current schema.
- IDs and references are unique and resolvable.
- Asset provenance and distribution rights are recorded.
- Optimized and fallback variants are present where required.
- No duplicate, temporary, or untracked production asset remains.

## Accessibility and compatibility

- Text and control contrast meet the selected accessibility standard.
- Keyboard, focus, screen-reader, text-scaling, and reduced-motion behavior are verified on supported clients.
- Unsupported tokens and client versions fail safely.
- System accessibility preferences remain respected.

## Engineering and integration

- Relevant unit, integration, end-to-end, and visual regression tests pass.
- No secrets or private environment values are committed.
- TIKORA session, settings, and authorization contracts are verified.
- Error handling, logging, and recovery behavior are tested.
- Performance is checked on representative device classes.

## Release

- Documentation and changelog are updated.
- CI checks are green on the release commit.
- Deployment or package artifacts are verified.
- Known limitations are documented accurately.
