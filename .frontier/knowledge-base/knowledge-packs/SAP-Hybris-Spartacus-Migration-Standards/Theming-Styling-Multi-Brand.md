# Theming, Styling & Multi-Brand

# Theming, Styling & Multi-Brand

Spartacus styles ship as SCSS in `@spartacus/styles`, built on a variable/token system you **override** — you never edit library CSS.

## How theming works
```scss
// override tokens BEFORE importing the library styles
$cx-g-color-primary: #0a6ed1;
$cx-g-font-family: 'Open Sans', sans-serif;
@import '@spartacus/styles';
```
- Override SCSS **variables** (color, spacing, typography, breakpoints) in your own theme layer.
- Component styles are scoped; override via global overrides or component styles — no forking.
- **Multi-brand**: layer variable sets per brand — ideal for a multi-brand estate.

## Migration from Accelerator CSS
- Accelerator CSS/LESS was global and forked. **Do not lift-and-shift it.**
- Re-map brand values (colors, fonts, spacing) onto Spartacus SCSS variables **first**; add bespoke component styles only where the design truly diverges.
- Consolidate the many Accelerator overrides into a clean, documented theme library.

## Rules
- No `!important` wars against library styles — use the variable system.
- Keep responsive breakpoints aligned with Spartacus defaults unless the design demands otherwise.
- Centralise brand tokens so multi-site/multi-brand theming is data, not copy-paste.
