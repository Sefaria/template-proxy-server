# Cloudflare Workers

## Without a terminal

1. Create your Sefaria key first (README, step 1).
2. Click the button. Sign in to Cloudflare, or create an account, and connect your GitHub account when asked.

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Sefaria/template-proxy-server)

3. Cloudflare makes your own copy of this code in your GitHub account and shows a setup page. Fill in `SEFARIA_API_KEY` and `ALLOWED_ORIGINS`, then deploy.
4. When it finishes, Cloudflare shows your proxy's address. It looks like `https://sefaria-proxy.YOUR-SUBDOMAIN.workers.dev`. Open it and look for `"ready": true`.

From then on, any change you push to your copy on GitHub is deployed automatically.

## Changing a setting later

In the Cloudflare dashboard: **Workers & Pages** → your Worker → **Settings** → **Variables and Secrets** → **Add**. Choose the type **Secret**, enter the name and value, then **Deploy**.

## With a terminal

Make your own copy with **Use this template** on GitHub, clone it, then:

```bash
npx wrangler deploy
```

```bash
npx wrangler secret put SEFARIA_API_KEY
```

```bash
npx wrangler secret put ALLOWED_ORIGINS
```

Each `secret put` asks for the value and deploys it straight away.

To run it locally, copy `.env.example` to `.env`, fill it in, and run:

```bash
npx wrangler dev
```

## Files Cloudflare uses

`wrangler.jsonc` (settings), `hosts/cloudflare.js` (the adapter) and `proxy.js`. It ignores the other hosts' files.
