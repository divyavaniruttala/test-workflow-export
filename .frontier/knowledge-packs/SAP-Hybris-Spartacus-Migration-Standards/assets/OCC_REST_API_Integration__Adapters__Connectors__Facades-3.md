# OCC REST API Integration (Adapters, Connectors, Facades)

# OCC REST API Integration

Spartacus talks to SAP Commerce **only** through OCC v2. Respect the layering — it is the backbone of a clean migration.

## Layers
`Component -> Facade -> Connector -> Adapter -> OCC endpoint`
- **Facade** — the only thing components consume (selectors + action dispatchers). Components never touch `HttpClient` or the store directly.
- **Connector** — provider-agnostic business operations.
- **Adapter** — concrete OCC HTTP + DTO mapping.
- **Normalizer/Converter** — maps OCC DTO <-> storefront model, so UI is decoupled from OCC shape.

```ts
// Endpoint config
provideConfig(<OccConfig>{
  backend: { occ: {
    baseUrl: '',   // CCv2: relative, same domain, no CORS
    endpoints: { loyaltyAccount: 'users/${userId}/loyalty/account?fields=DEFAULT' },
  }},
});

// Adapter/connector
@Injectable({ providedIn: 'root' })
export class LoyaltyConnector {
  constructor(private http: HttpClient, private occ: OccEndpointsService) {}
  getAccount(): Observable<LoyaltyAccount> {
    return this.http.get<LoyaltyAccount>(this.occ.buildUrl('loyaltyAccount'));
  }
}

// Facade
@Injectable()
export class LoyaltyFacade {
  account$ = this.store.select(selectLoyaltyAccount);
  load() { this.store.dispatch(new LoadLoyaltyAccount()); }
}
```

## Extending for custom data
1. **Backend**: expose it via a **custom OCC extension** (new endpoint or extended response field).
2. **Storefront**: extend the adapter/connector/facade + model + normalizer to map the new fields.

## Best practices
- Use OCC **`fields`** parameters (`?fields=`) to request only what the view needs — payload + performance.
- **Centralise endpoint config**; never hardcode URLs in components.
- Use built-in **OAuth2** auth modules (client + user tokens); do not roll your own.
- Respect **SSR TransferState** so SSR-fetched data is not re-fetched on the client.
- Cache read-heavy calls (catalog/product) appropriately.
