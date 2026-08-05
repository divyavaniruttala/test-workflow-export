# Component Model & CMS Component Mapping

# Component Model & CMS Component Mapping

## How rendering works
The backend CMS drives page structure (slots + component instances). For each CMS component instance, Spartacus renders the **Angular component mapped to that CMS component type**.

```ts
provideConfig(<CmsConfig>{
  cmsComponents: {
    // replace a standard Spartacus component
    ProductAddToCartComponent: { component: CustomAddToCartComponent },
    // map a custom CMS type (registered on the backend via ImpEx)
    LoyaltyDashboardComponent: {
      component: LoyaltyDashboardComponent,
      providers: [{ provide: LoyaltyService, useClass: LoyaltyService }],
    },
  },
});
```

## Customisation levers (smallest first)
1. **Configuration** — many components expose config; no code needed.
2. **Outlets** — inject/replace/wrap regions declaratively:
   ```html
   <ng-container *cxOutlet="'cx-product-summary'">...</ng-container>
   ```
   Use for badges, promo flags, analytics wrappers — no full override.
3. **CMS component override** — map the CMS type to your component (above).
4. **DI override** — swap a service/connector:
   ```ts
   provideConfig({ providers: [{ provide: ProductConnector, useClass: EnhancedProductConnector }] });
   ```

## Lazy-loaded feature modules
Only download a feature when a page contains its mapped CMS components:
```ts
provideConfig({
  featureModules: {
    loyalty: {
      module: () => import('./loyalty/loyalty.module').then(m => m.LoyaltyModule),
      cmsComponents: ['LoyaltyDashboardComponent'],
    },
  },
});
```

## Migration mapping checklist
- Every custom Accelerator CMS component type → an Angular component registered in `cmsComponents`.
- JSP markup → Angular template; tag-lib logic → component class / OCC calls.
- Keep components **presentational**; fetch data via **facades**.
- All custom components use `ChangeDetectionStrategy.OnPush`.
- Keep CMS type names aligned with backend definitions — a mismatch = component silently not rendered.
