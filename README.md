# RelayGuy Admin

Admin metrics site for RelayGuy (PRD §12).

## Shows

- Subscribers
- Products built (30 d)
- Share built from sources
- Listed rate
- First-sale-by-day-30 rate
- Outreach emails sent (30 d)
- Reply rate
- Partner products live

Also surfaces admin-only YouTube / discovery context used for Trending ideas and pocket research (not a consumer app).

## Setup

```bash
pnpm install
pnpm dev
```

Dev server: `http://localhost:5174` (proxies `/api` → `http://localhost:8080`).

Optional: set `VITE_API_BASE_URL` to a full API base (e.g. `https://dev-api-relay.example.com/api`).

Sign in with an account whose role is `ADMIN`. Metrics come from `GET /api/admin/metrics`.

## Build

```bash
pnpm build
pnpm preview
```
