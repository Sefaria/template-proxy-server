# Optional add-ons

The template is deliberately small. These are things you can add to your copy when you need them. Each is a few lines. Run `npm test` afterwards.

## 1. Let browsers remember answers (caching)

Most Sefaria texts rarely change, so a visitor's browser can safely reuse an answer for a while. That makes your site faster and sends fewer requests to Sefaria.

In `proxy.js`, in step 7, just before the final `return`, add:

```js
  // Let the visitor's browser reuse successful GET answers for an hour.
  if (request.method === "GET" && sefariaResponse.ok) {
    responseHeaders.set("cache-control", "public, max-age=3600");
  }
```

Change `3600` (seconds) to taste. Leave caching off for anything that must always be fresh.

Your host may also be able to cache answers on its side, so that repeat requests never reach your proxy at all. Search your host's documentation for "cache" to see what it offers.

## 2. Limit how fast one visitor can call the proxy (rate limiting)

Add this if someone is hammering your proxy, or simply for peace of mind.

### On Cloudflare Workers

Add a rate limiter to `wrangler.jsonc`. This one allows 60 requests a minute per visitor:

```jsonc
  "ratelimits": [
    { "name": "RATE_LIMITER", "namespace_id": "1001", "simple": { "limit": 60, "period": 60 } }
  ]
```

Then change `hosts/cloudflare.js` to check it before calling the proxy:

```js
import { handleRequest } from "../proxy.js";

export default {
  async fetch(request, env) {
    const visitor = request.headers.get("cf-connecting-ip") || "unknown";
    const { success } = await env.RATE_LIMITER.limit({ key: visitor });
    if (!success) return new Response("Too many requests. Slow down.", { status: 429 });
    return handleRequest(request, env);
  },
};
```

`period` must be 10 or 60 seconds. See Cloudflare's [rate limiting documentation](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

### On a Node.js host

In `hosts/node.js`, add this above `createServer`:

```js
// Allow each visitor 60 requests a minute.
const LIMIT = 60;
const counts = new Map();
setInterval(() => counts.clear(), 60_000).unref();

function tooMany(req) {
  const visitor = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;
  counts.set(visitor, (counts.get(visitor) || 0) + 1);
  return counts.get(visitor) > LIMIT;
}
```

and make this the first line inside `createServer(async (req, res) => {`:

```js
  if (tooMany(req)) { res.writeHead(429).end("Too many requests. Slow down."); return; }
```

This keeps its counts in memory, so it suits a single always-on server.

### On Netlify or Vercel

These run your proxy as short-lived functions that share no memory, so the snippet above will not work there. Both hosts have their own rate limiting and firewall features; search their documentation for "rate limiting".

## 3. Allow more methods

Sefaria's API uses `GET` and `POST` today. If that grows, add a setting on your host, with no code change:

```
ALLOWED_METHODS=GET, POST, PUT
```

## 4. Allow only some of the API

If your site uses only a few endpoints, you can refuse the rest. In `proxy.js`, after step 1, add:

```js
  // Only pass on the parts of the API this site uses.
  const sefariaPath = url.pathname.slice(apiStart);
  const allowedPaths = ["/api/v3/texts/", "/api/index"];
  if (!allowedPaths.some((prefix) => sefariaPath.startsWith(prefix))) {
    return message(403, "path_not_allowed_by_proxy", "This proxy does not pass on that part of the API.");
  }
```
