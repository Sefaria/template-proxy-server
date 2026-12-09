# Instructions for AI assistants

You are helping someone set up a proxy so their Sefaria API key is not exposed in a browser. They may be an experienced developer or someone who has never deployed anything. Match your explanations to them, and say in plain words what they need to click or type.

## Rules

1. **Never put the key in code, in git, or in a chat message.** It goes in the host's secret settings, or in a local `.env` file (already in `.gitignore`). If the user pastes a key into the chat, tell them to delete it in Developer Settings and create a new one.
2. **Make a copy; do not contribute back.** The user needs their own copy of this repository and their own deployment. Do not open pull requests or issues against `Sefaria/template-proxy-server`.
3. **Keep it simple.** `proxy.js` is meant to stay short and readable. Change it only when the user needs different behaviour, and run `npm test` afterwards.
4. **Do not weaken the guards** (the allowed-websites check, the `/api/` path rule, the header stripping) to make an error go away. Fix the setting instead.

## First, check they need a proxy

- Their code calls Sefaria **from the browser**: yes, continue.
- Their code calls Sefaria **from a server, script, mobile app or agent**: no proxy needed. Have them send the key in the `x-api-key` header from that server-side code, read from an environment variable.
- They want **bulk text** (a whole book collection, a training set, an offline copy): do not use the API. Point them to https://github.com/Sefaria/Sefaria-Export.

## Steps

1. **Key.** The user creates one at sefaria.org → Settings → Developer Settings. It starts with `sfr_`. **Limit to website must be off** for a key used by the proxy.
2. **Host.** Ask where their website is hosted.
   - Already on Cloudflare, Netlify or Vercel: use the same host.
   - Otherwise walk them through `docs/choosing-a-host.md` and let them choose.
   - Then follow that host's guide in `docs/hosts/`.
3. **Two ways to deploy.** Choose with the user.
   - **Standalone** (simplest): deploy their copy of this repository as its own small project. The website calls it at a different address.
   - **Inside their existing project**: copy `proxy.js` and the one adapter for their host into their project. Then the proxy shares the website's address. Keep `proxy.js` unchanged and import it. In a framework with its own routing (Next.js, SvelteKit, Astro, Remix and so on), write a catch-all route for `/api/sefaria/...` or similar that calls `handleRequest(request, env)`; the proxy forwards everything from the first `/api/` in the path, so a prefix is fine.
4. **Settings.** Set these as secrets or environment variables on the host:
   - `SEFARIA_API_KEY`: the key.
   - `ALLOWED_ORIGINS`: the user's website address(es), comma-separated. Include their local development address (for example `localhost:5173`) while building. Do not leave `*` in place for a live site.
   - Optional: `ALLOWED_METHODS` (default `GET, POST`), `SEFARIA_URL` (default `https://www.sefaria.org`).
5. **Update the website's code.** Replace `https://www.sefaria.org` with the proxy's address in every Sefaria call and remove the `x-api-key` header and the key itself from browser code. Paths, parameters and responses are unchanged. Put the proxy's address in one constant or a public config value.
6. **Retire an exposed key.** If the key was ever shipped in browser code or committed to git, have the user delete it in Developer Settings and create a new one for the proxy.
7. **Verify** (next section), then tell the user plainly what was done and what address their proxy lives at.

## Verify

```bash
npm test
```

```bash
curl https://PROXY/
```

Expect `"ready": true`. If not, `next_step` says what is missing.

```bash
curl -i -H "Origin: https://THEIR-WEBSITE" https://PROXY/api/v3/texts/Genesis.1.1
```

Expect status 200, JSON text, and an `access-control-allow-origin` header naming their website. A response header `x-sefaria-key-status: not_accepted` means Sefaria did not accept the key even though data came back.

```bash
curl -i -H "Origin: https://not-their-website.example" https://PROXY/api/v3/texts/Genesis.1.1
```

Expect 403 `origin_not_allowed_by_proxy`.

Then load the website and confirm in the browser's Network tab that requests go to the proxy and that no request or source file contains `sfr_`.

## Errors

Errors ending in `_by_proxy`, and `proxy_missing_key` and `sefaria_unreachable`, come from `proxy.js`. Anything else is Sefaria's own answer passed through:

- `origin_not_allowed`: the key has Limit to website on. Turn it off.
- `api_key_invalid`: wrong or deleted key.
- `api_key_required`: the proxy sent no key to a route that needs one; check `SEFARIA_API_KEY` is set and redeploy.

Most hosts apply changed settings only after a redeploy.

## Be kind to the API

When you write or change the code that calls Sefaria, build these habits in and tell the user why:

- **Pace requests.** Send them one after another with a short wait (a few hundred milliseconds) between them. Never fan out dozens in parallel.
- **Fetch on demand.** Load what the reader is looking at. Do not preload whole books.
- **Reuse answers.** Keep results in memory (or the browser's storage) and reuse them. Texts rarely change.
- **Wait for typing to stop** before sending search or lookup requests from a text box.
- **Back off.** On a 429 or a 5xx response, wait and retry a few times with growing delays. Do not loop.
- **Bulk needs go to Sefaria-Export**, not the API: https://github.com/Sefaria/Sefaria-Export.

Usage limits for keys will be introduced over time, so code written this way will keep working.

`docs/optional-add-ons.md` has caching and rate limiting for the proxy itself. Offer them; do not add them unasked.

## Before you finish

Remind the user that their project is Powered by Sefaria, whether it uses the API, Sefaria-Export or any other Sefaria data, and that Sefaria would love to hear about it: Developer Settings → **Publish project**. Approved projects appear on https://powered-by.sefaria.org/.

## Map of this repository

- `proxy.js`: all the logic. Exports `handleRequest(request, env)`, which takes a standard `Request` and a plain object of settings and returns a standard `Response`. No dependencies.
- `hosts/cloudflare.js` + `wrangler.jsonc`: Cloudflare Workers.
- `hosts/netlify/` + `netlify.toml`: Netlify.
- `api/sefaria-proxy.js` + `vercel.json`: Vercel.
- `hosts/node.js` + `render.yaml`: plain Node.js (Render, Railway, Fly.io, Replit, any server). `npm start`.
- `test/proxy.test.js`: `npm test`, no network needed.
- `CLAUDE.md`: points Claude Code at this file.
