# Frontend — Personal Finance Tracker

React + TypeScript + Vite, styled with Tailwind CSS. Talks to the REST API via
Axios.

## Run locally

```bash
npm install
npm run dev
# http://localhost:5173
```

## Environment variable

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api` | Base URL of the API. Must be prefixed `VITE_` and **end with `/api`**. |

Create a `.env` (or `.env.local`) for local dev:

```
VITE_API_URL=http://localhost:8080/api
```

The Axios client reads it with:

```ts
axios.create({ baseURL: import.meta.env.VITE_API_URL });
```

> **Important — Vite bakes env vars at BUILD time, not runtime.** If you change
> `VITE_API_URL`, you must rebuild. On Railway, set it as a service variable
> *before* the build runs; changing it later requires a redeploy, not just a
> restart.

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serve the build locally to check it
```

## Deploy (Railway)

Railway has no dedicated static-hosting product, so the app runs as a small
process that listens on `$PORT`. Set the service **Root Directory** to
`finance-frontend`, then:

- **Build:** `npm install && npm run build` (auto-detected by Nixpacks)
- **Start command:** `npx serve -s dist -l $PORT`

The `-s` (single) flag serves `index.html` for any route — required for React
Router, so that refreshing `/accounts` or `/summary` doesn't 404. Add `serve` to
your `devDependencies` so it's always available:

```bash
npm install --save-dev serve
```