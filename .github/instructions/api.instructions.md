---
applyTo: "src/app/api/**,src/lib/rates/**,src/lib/valuation/**,src/lib/compare/**"
---

# API routes, exchange rates and valuation

- Route handlers are thin: validate query params with `zod`, call a `src/lib` function, return `Response.json(...)`. Invalid input → `400` with `{ error: string }`; unexpected errors → `500` without stack traces.
- Next.js 16: check `node_modules/next/dist/docs/` (route handlers, caching, async `params`/`searchParams`) or Context7 before writing code.
- NBP API: `https://api.nbp.pl/api/exchangerates/tables/a/?format=json` (no key). Use `AbortSignal.timeout(NBP_TIMEOUT_MS)`, revalidate at most hourly, one request per render.
- Respect `RATES_SOURCE`: `fixture` never touches the network; `auto` falls back to `data/fixtures/nbp-table-a-last30.json` and returns a visible `warning`; `nbp` fails loudly. Always return `source` and `effectiveDate` so the UI can show where rates came from.
- `mid` is PLN per 1 unit (also JPY, HUF). PLN itself has rate 1.
- Keep full precision; round only in the UI. Missing rate → `NO_RATE` issue, not a crash.
- Server-only modules (`fs`, `exceljs`, fixture reader) must never be imported by client components.
