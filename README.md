# Cloudflare Reference

A loopback-only, Cloudflare-inspired dashboard built for local product and UI development. This app is a reference implementation, not a Cloudflare integration.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

The app is served at `http://127.0.0.1:4000`. MongoDB defaults to `mongodb://127.0.0.1:27017/cloudflare_ref`; set `MONGODB_URI` to use another local MongoDB instance.

## Features

- Account dashboard, websites list, and per-site overview.
- Persistent DNS record creation, editing, deletion, filtering, and proxy status toggles.
- Persistent security rule creation, editing, enabling, and disabling.
- Local demo analytics charts and metrics.
- Workers & Pages deployment status with a local-only simulated deploy.
- No external APIs, credentials, or remote brand assets.

Sample data uses idempotent `$setOnInsert` upserts. Running the seed command does not clear or overwrite existing records.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
npm run seed
```
