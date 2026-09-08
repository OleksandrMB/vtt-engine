# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A virtual tabletop (VTT) engine: a Fastify + Postgres backend and a React scene renderer where multiple players move tokens on a shared map in real time.

The root `README.md` is unmodified Turborepo starter boilerplate — it describes apps (`docs`, `web`, `@repo/ui`) that do not exist here. Ignore it.

## Commands

Run from the repo root unless noted.

```bash
docker compose up -d          # Postgres on :5433, MinIO on :9000 (console :9001)
yarn dev                      # be on :3000, fe on :5173
yarn build                    # tsc for be, `tsc -b && vite build` for fe
```

Database (schema lives in `packages/shared/db`):

```bash
yarn workspace @vtt/db db:push    # push drizzle schema to Postgres
yarn workspace @vtt/db db:seed
```

Requires a `.env` at the repo root (gitignored, no example file committed). Required: `DATABASE_URL` and `S3_ACCESS_KEY` / `S3_SECRET_KEY` / `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET_NAME` for uploads. Optional, with fallbacks in `server.ts`: `COOKIE_SECRET` (defaults to `'change-me-in-production'`) and `CLIENT_ORIGIN` (defaults to the Vite dev origin). The backend loads the file explicitly via `tsx watch --env-file=../../.env`, so it must be at the root, not in `apps/be`.

### Typechecking

```bash
yarn check-types              # tsc -b for fe, tsc --noEmit for be
```

Frontend typechecking must go through `tsc -b`, never `tsc --noEmit -p tsconfig.json`. `apps/fe/tsconfig.json` is solution-style (`"files": []` plus project references), so pointing `tsc` at it directly checks **zero files and exits 0** — a green result that means nothing. `tsconfig.app.json` sets `noUnusedLocals` and `noUnusedParameters`, so a real check is stricter than it may look. Both `check-types` and `typecheck` in `apps/fe` run `tsc -b`; don't "simplify" either back to `--noEmit`.

(This bit the repo before: `turbo run check-types` had no script to run in any package and reported success over zero work, which let the build drift red unnoticed.)

`yarn lint` only covers `apps/fe` — it is the only package with a `lint` script, and ESLint must be run from that directory since its flat config lives there. It is not currently clean: the remaining errors are mostly `react-refresh/only-export-components` in TanStack Router route files, which must export `Route` alongside their component.

### Tests

```bash
yarn test                        # vitest across fe and be
yarn workspace @repo/be test     # one package
cd apps/be && npx vitest run src/routes/ws/rooms.test.ts   # one file
cd apps/be && npx vitest --watch
```

Vitest, no DOM environment — the suites cover pure store logic and the WebSocket layer rather than rendered components. `apps/be/vitest.config.ts` scopes collection to `src/`, because `yarn build` emits to `dist/` and a stale compiled test would otherwise be collected alongside its source and run twice.

`scene-socket.test.ts` mocks `@vtt/db` (via `vi.hoisted`, since `vi.mock` is hoisted above imports) and drives a real Fastify + `ws` round trip. It is the guard on the authorization rules described below — if you change join or move handling, those tests should fail when the checks are removed.

## Architecture

Turborepo, Yarn 4 workspaces (`apps/*`, `packages/*`, `packages/shared/*`).

```
apps/be              Fastify 5 API + WebSocket
apps/fe              React 19 + Vite + TanStack Router/Query + Zustand
packages/shared      Zod schemas (@vtt/shared) and WS message types (@vtt/shared/types)
packages/shared/db   Drizzle schema + client (@vtt/db)
```

### Schema flows one direction: Drizzle → Zod → both apps

`packages/shared/db/src/schema.ts` defines the tables (`games`, `gameMembers`, `scenes`, `users`, `sessions`, `tokens`). `packages/shared/schemas/*` derives Zod schemas from those tables with `drizzle-zod`'s `createSelectSchema`/`createInsertSchema`, then extends them for JSON columns. Frontend and backend both import from `@vtt/shared`, so a column change propagates to both. Change the Drizzle table first, never the Zod schema alone.

`@vtt/shared` has two entry points, and the split matters:
- `@vtt/shared` — runtime Zod schemas
- `@vtt/shared/types` — the `ClientToServer`/`ServerToClient` WebSocket message unions, **types only, no runtime validation**

### Auth: signed session cookies, not JWTs

`apps/be/src/plugins/authenticate.ts` decorates the instance with `fastify.authenticate` and augments Fastify's types so `request.user` is typed globally. Routes opt in by registering a scoped plugin with `addHook('preHandler', fastify.authenticate)`.

The flow is: signed `session_token` cookie → `request.unsignCookie` (HMAC via `@fastify/cookie`) → join `sessions`/`users` with an `expiresAt > now()` check. Sessions are DB rows, so they can be revoked server-side.

On the frontend, `apps/fe/src/lib/api.ts` exposes `fetchWithAuth(url, schema, options)`, which always sends `credentials: "include"`, validates the response against a Zod schema, and throws a typed `ApiError`. Use it for all API calls rather than bare `fetch` — it is what keeps response shapes honest.

### Route registration: autoload, with WebSockets deliberately excluded

`server.ts` autoloads `src/routes/` but passes `ignorePattern: /ws\/.*/`, then registers `sceneSocketRoutes` manually beforehand. New WS route files under `routes/ws/` will **not** be picked up automatically — wire them into `server.ts` by hand.

### Real-time scene sync

`apps/be/src/routes/ws/rooms.ts` holds an in-memory `Map<sceneId, Set<ConnectedClient>>`. This is per-process state: it works for a single backend instance and will not survive horizontal scaling without a shared broker.

There are two write paths for a token move, and they are not interchangeable:

1. **Ephemeral** — `token:move` over WS during a drag (throttled ~40ms in `Token.tsx`). Broadcast to the room excluding the sender. Never persisted.
2. **Authoritative** — `PATCH /api/scenes/:sceneId/tokens/:tokenId` on pointer-up. Writes to the DB, then broadcasts `token:updated` to the room with the full row.

Because these are separate paths, **authorization has to be enforced in both**. The rule is "GM, or the token's `controlledBy` user" and it lives in the PATCH handler *and* in the `token:move` WS handler. Likewise, joining a scene room requires a `gameMembers` check — a socket must not be able to subscribe to a scene by guessing its id. If you add a new WS message that mutates or exposes scene state, add the membership/control check with it; the HTTP layer will not do it for you.

**WS payloads are never Zod-parsed.** Both sides do `JSON.parse` and cast to the union type. So `Date` columns arrive as ISO *strings* over the socket while the same field is a real `Date` when it came through `fetchWithAuth`. Normalise before comparing — `store.ts`'s `applyAuthoritativeTokenUpdate` does this for its last-write-wins check on `updatedAt`.

### Frontend scene state

`apps/fe/src/features/scene/store.ts` (Zustand) is the source of truth during play. TanStack Query fetches the scene once (`staleTime: Infinity`) and `useScene` hydrates the store via `initializeScene`, or `resyncScene` when the same scene is refetched. `useGameSocket` owns the socket lifecycle and pushes a `sendTokenMove` callback *into* the store, so components dispatch moves without holding a socket reference.

`GameSocket` (`ws/connect.ts`) handles reconnect with a capped retry count and exposes a `ConnectionState`. `Scene.tsx` watches that state and invalidates the scene query after a reconnect, since moves broadcast while disconnected are lost.

Feature code is organised as `features/<name>/{components,hooks,api}` — `scene` (the live map) and `scene-list` (scene browsing) are separate features. The `@/` alias maps to `apps/fe/src`.

Routing is TanStack Router file-based over `src/routes/`; `routeTree.gen.ts` is generated — never edit it. Vite proxies `/api` and `/api/ws` (with `ws: true`) to `localhost:3000`, and the client derives its socket URL from `window.location.host`, so both dev servers must be up for realtime to work.
