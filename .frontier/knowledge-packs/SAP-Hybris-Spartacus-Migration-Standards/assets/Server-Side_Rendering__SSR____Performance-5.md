# Server-Side Rendering (SSR) & Performance

# Server-Side Rendering (SSR) & Performance

SSR (Angular Universal) is standard — required for SEO, social sharing, and fast first paint.

## SSR essentials
- Enable via the SSR schematic; deploy the Node SSR tier (or SAP SSR runtime on CCv2).
- **TransferState**: SSR embeds API responses as JSON so the browser reuses them — no double fetch, no flicker.
- **Render timeout + graceful degradation to CSR**:
  ```ts
  provideConfig({ ssr: { timeout: 3000 } });
  ```
- **Cache anonymous pages** via reverse proxy / CDN (Varnish). **Skip SSR caching for authenticated content** (cart, checkout, account).
- **Never touch `window`/`document`/`localStorage`** unguarded — wrap with `isPlatformBrowser()` or Angular/Spartacus abstractions, or SSR breaks.

## Performance checklist
- **Lazy-load** feature libraries and routes (`featureModules`).
- All custom components: `ChangeDetectionStrategy.OnPush`.
- Use OCC **`fields`** to trim payloads; cache catalog/product reads.
- Main bundle target **< 300 KB gzipped**; audit with `ng build --stats-json` + webpack-bundle-analyzer.
- Optimise media (responsive images, correct formats) via the Spartacus media component.
- Watch for accidentally eager-loaded B2B/org libs.
- Measure **Core Web Vitals**; SSR + caching should keep LCP low.

## Migration note
The Accelerator was server-rendered by default; teams forget SSR must be **explicitly set up and operated** in Spartacus (a running Node tier + caching). Treat SSR infrastructure as a first-class deliverable.
