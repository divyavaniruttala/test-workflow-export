# Internationalization (i18n) & Multi-Site / Multi-Region

# Internationalization (i18n) & Multi-Site / Multi-Region

Critical for a global brand: multiple base sites, languages, currencies, regional catalogs.

## i18n
- Translations are JSON resource bundles per language, **loaded per feature (lazy)**. Provide translations for each feature library you enable; custom components register their own keys.
- Externalise **all** UI strings — never hardcode copy in components.

## Site context
```ts
provideConfig(<SiteContextConfig>{
  context: {
    baseSite: ['jnj-us', 'jnj-eu'],
    language: ['en', 'de', 'fr'],
    currency: ['USD', 'EUR'],
  },
});
```
- **Base sites** map to storefront contexts; encode context in the URL (`/us/en/USD/...`) for SEO + clarity.
- Regional catalogs, prices and availability come from OCC **per context** — keep the storefront context-driven, never hardcoded.
- Plan **SEO up front**: `hreflang`, canonical URLs per region.

## Migration note
Accelerator multi-country setups often had per-site JSP forks. In Spartacus this becomes **one configurable storefront** driven by context + theming + i18n bundles. Consolidating those forks into configuration is a major maintainability win for a global estate.
