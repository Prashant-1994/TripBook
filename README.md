# Tripbook

Trip guides: pick a country, cities, trip style and pace, and get a day-by-day plan with a map,
food, stays, packing, a to-do list and practical info. Live at https://tripbook-guides.netlify.app

## Run locally

```bash
npm install
cp .env.example .env.local   # optional; defaults to demo data and the built-in map
npm run dev
```

## How it is put together

| Folder | What lives there |
| --- | --- |
| `src/pages` | Home and Guide screens |
| `src/data` | `DataSource` interface, demo data (`seed/`) and the Supabase version |
| `src/map` | `MapView` and its providers: OpenFreeMap (default), Protomaps, MapTiler, and a no-tiles fallback |
| `src/planner` | Itinerary builder (plain TypeScript, no React or Supabase) |
| `src/lib` | Prices (local + USD + INR), trip settings, browser storage |

Switches (Netlify → Project configuration → Environment variables):

- `VITE_DATA_SOURCE` = `demo` or `supabase`
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable key only; never the service key)
- `VITE_MAP_PROVIDER` = `openfreemap` (default), `schematic`, `protomaps` or `maptiler`
- `VITE_PMTILES_URL` (for Protomaps), `VITE_MAPTILER_KEY` (for MapTiler)

## Releases

- Every push to `main` builds and deploys to production on Netlify.
- Every pull request gets its own Netlify preview link (team-only) and a GitHub Actions check
  (type-check + build). Merge only when both are green.
