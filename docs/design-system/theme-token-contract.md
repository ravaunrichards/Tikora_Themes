# Theme Token Contract

## Compatibility target

The initial web adapter must map canonical theme values to the existing TIKORA semantic custom properties defined in the host application's design-system stylesheet. Preserve the host's --tk- prefix and legacy aliases until the host application completes an explicit migration.

## Canonical semantic roles

### Color

- brand.rose
- brand.violet
- brand.cyan
- brand.gold
- text.primary
- text.secondary
- text.muted
- surface.canvas
- surface.raised
- surface.elevated
- surface.overlay
- border.subtle
- focus.ring

### Layout and component geometry

- spacing.1, spacing.2, spacing.3, spacing.4, spacing.5, spacing.6, spacing.8, spacing.10
- radius.sm, radius.md, radius.lg, radius.xl
- content.width

### Typography and motion

- typography.body
- typography.display
- motion.fast
- motion.standard
- motion.easeStandard

### Elevation

- shadow.card

## Host mapping

| Canonical token | Existing host CSS property |
| --- | --- |
| brand.rose | --tk-brand-rose |
| brand.violet | --tk-brand-violet |
| brand.cyan | --tk-brand-cyan |
| brand.gold | --tk-brand-gold |
| text.primary | --tk-text-primary |
| text.secondary | --tk-text-secondary |
| text.muted | --tk-text-muted |
| surface.canvas | --tk-surface-canvas |
| surface.raised | --tk-surface-raised |
| surface.elevated | --tk-surface-elevated |
| surface.overlay | --tk-surface-overlay |
| border.subtle | --tk-border-subtle |
| focus.ring | --tk-focus-ring |
| shadow.card | --tk-shadow-card |
| content.width | --tk-content-width |

Spacing, radius, motion, and typography map to the similarly named --tk-space-*, --tk-radius-*, --tk-motion-*, --tk-font-* properties already present in the host stylesheet.

## Constraints

- Values must be validated before application.
- Colors must use supported CSS color syntax and pass semantic contrast checks.
- Dimensions must use bounded numeric values or approved CSS units.
- Fonts must use an approved bundled or system fallback stack; themes may not load arbitrary remote fonts.
- Motion tokens must provide reduced-motion behavior.
- Themes cannot override focus visibility, protected brand rules, security states, or component behavior.
- Unknown tokens are rejected or ignored with diagnostics according to the finalized schema policy; they must never be executed as code.
- The global theme mode attribute is a host integration detail. Custom theme IDs must not be written into data-tikora-theme unless the host explicitly supports that mapping.
