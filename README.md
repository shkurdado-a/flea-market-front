# flea-market-front

Flea Market frontend: Vue 3 + Vite + TypeScript, Vue Router, Pinia, Vitest.

```sh
npm install
npm run dev
```

The dev server proxies `/api` and `/sanctum` to the backend at `http://localhost:8000`; set `API_PROXY_TARGET` to point it elsewhere.

`npm install` also enables the git hooks from `.githooks/` (the repository is English-only: commits containing Cyrillic text are rejected).

## Docker

```sh
docker build -t flea-market-front .
docker run --rm -p 8080:8080 flea-market-front
```

The image contains only the built static files served by unprivileged nginx on port 8080 (`/healthz` is the liveness probe). It does not proxy the API: a reverse proxy in front must route `/api` and `/sanctum` to the backend and everything else to this container.

Other commands and conventions are described in [CLAUDE.md](./CLAUDE.md).
