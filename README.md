# Next.js ISR Cache Key Collision: `/index` poisons `/` cache

## Bug

Requesting `GET /index` on a Next.js app with both a static `/` page (with ISR) and a `[slug]` dynamic route causes the `/` page's ISR cache to be overwritten with the `[slug]` route's `notFound()` result (404).

After the cache is poisoned, all subsequent requests to `/` return 404.

## Root Cause

1. `/index` is routed to `[slug]` with `slug="index"`
2. Inside the handler, `resolvedPathname` is normalized from `/index` to `/` (`route-module.ts:982-983`)
3. `ssgCacheKey` becomes `/`, colliding with the actual `/` page's cache key
4. Background ISR revalidation renders `[slug]` (which calls `notFound()`), and writes the 404 result to cache key `/`

## Reproduction

```sh
docker compose up --build -d
```

Then:

```sh
docker exec nextjs-index-bad-cache-reproduction-app-1 sh -c '
wget -q -O /dev/null http://localhost:3000/index && sleep 2 &&
wget -q -O /dev/null -S http://localhost:3000/ 2>&1 | grep "HTTP/"
'
```

Expected: `HTTP/1.1 200 OK`
Actual: `HTTP/1.1 404 Not Found`

## Affected Versions

Confirmed on Next.js 16.2.1. Likely affects any version with the `/index` → `/` normalization in the ISR cache key path.

## Conditions

- `/` page exists with ISR (`revalidate > 0` via fetch or route config)
- `[slug]` dynamic route exists with `dynamicParams = true`
- `[slug]` calls `notFound()` for unknown slugs
- No item with slug `"index"` exists in the valid slugs
