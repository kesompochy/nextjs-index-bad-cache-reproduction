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
npm install
npm run build
npm start
```

Then in another terminal:

```sh
# Request /index — this poisons the / cache
curl http://localhost:3000/index

# Wait for background revalidation
sleep 2

# Top page is now 404
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/
```

Expected: `200`
Actual: `404`

## Affected Versions

Confirmed on Next.js 16.2.1 and canary (16.2.1-canary.18).

## Conditions

- `/` page exists with ISR (`revalidate > 0` via fetch or route config)
- `[slug]` dynamic route exists with `dynamicParams = true`
- `[slug]` calls `notFound()` for unknown slugs
- No item with slug `"index"` exists in the valid slugs
