# Sefaria API proxy template

A tiny server that keeps your Sefaria API key off your web page.

**This is a template. Make your own copy and host it yourself.** Sefaria does not run a shared proxy, and you don't need to send changes back here. Copy it, change it, make it yours.

```
without a proxy:   your web page (key visible to anyone)  →  sefaria.org
with a proxy:      your web page (no key)  →  your proxy (adds the key)  →  sefaria.org
```

## Do I need this?

| Your project | What to do |
| --- | --- |
| Runs in the browser (a website or web app that calls Sefaria from the page) | **Use this proxy.** Anyone can read a key that sits in a web page's code. |
| Runs in the browser, and you want something quicker | Turn on **Limit to website** for your key in Developer Settings. That is good protection. The proxy is stronger. |
| Runs on a server, a script, a mobile app or an AI tool | You don't need this. Your key is already out of sight. Send it in the `x-api-key` header. |
| Needs the whole library, or a large part of it | Don't use the API for that. Download [Sefaria-Export](https://github.com/Sefaria/Sefaria-Export). |

## The easiest way: hand it to your AI assistant

If you build with an AI coding assistant (Claude Code, Cursor, Copilot, Lovable, Replit and so on), paste this to it:

> Set up a Sefaria API proxy for my project using the template at https://github.com/Sefaria/template-proxy-server. Read its AGENTS.md first and follow it exactly. Help me choose a host, tell me in plain words what I need to click or type, and never put my API key in my code or in git.

`AGENTS.md` tells the assistant everything it needs.

## Doing it yourself

Three steps. No coding is needed for the first two on most hosts.

### 1. Get a key

Sign in at sefaria.org, open **Settings → Developer Settings**, add your project and create a key. It starts with `sfr_`.

Leave **Limit to website off** for this key. The proxy is a server, and a limited key refuses requests from servers.

### 2. Put your copy of the proxy online

Pick a host. If your website already lives on one of these, pick the same one. If you have no preference, [docs/choosing-a-host.md](docs/choosing-a-host.md) compares them.

| Host | Guide | One-click copy and deploy |
| --- | --- | --- |
| Cloudflare Workers | [docs/hosts/cloudflare.md](docs/hosts/cloudflare.md) | [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Sefaria/template-proxy-server) |
| Netlify | [docs/hosts/netlify.md](docs/hosts/netlify.md) | [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Sefaria/template-proxy-server) |
| Vercel | [docs/hosts/vercel.md](docs/hosts/vercel.md) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSefaria%2Ftemplate-proxy-server&env=SEFARIA_API_KEY,ALLOWED_ORIGINS&envDescription=Your%20Sefaria%20API%20key%20and%20the%20website(s)%20allowed%20to%20use%20this%20proxy) |
| Render | [docs/hosts/node.md](docs/hosts/node.md) | Use **Use this template** at the top of this page, then follow the guide |
| Railway, Fly.io, Replit, your own server | [docs/hosts/node.md](docs/hosts/node.md) | Same as Render |

Each button, and **Use this template**, gives you your own copy of this code. Your host then needs two settings:

| Setting | What to enter |
| --- | --- |
| `SEFARIA_API_KEY` | Your key from step 1. |
| `ALLOWED_ORIGINS` | The address of your website, for example `example.com`. For several, separate them with commas: `example.com, localhost:5173`. Only these websites may use your proxy. |

When it finishes you get an address for your proxy, something like `https://sefaria-proxy.your-name.workers.dev`. Open it in a browser. You should see `"ready": true`.

### 3. Point your website at the proxy

Wherever your code calls Sefaria, swap `https://www.sefaria.org` for your proxy's address and remove the key. Nothing else changes: the paths, parameters and responses are the same.

```js
// Before: the key is in your page for anyone to copy
fetch("https://www.sefaria.org/api/v3/texts/Genesis.1", {
  headers: { "x-api-key": "sfr_..." },
});

// After: no key in your page
fetch("https://sefaria-proxy.your-name.workers.dev/api/v3/texts/Genesis.1");
```

If your old key was ever in your web page's code, treat it as leaked: delete it in Developer Settings and give the proxy a fresh one.

## Check that it works

Replace the two addresses with your own.

```bash
curl https://YOUR-PROXY/
```

```bash
curl -i -H "Origin: https://YOUR-WEBSITE" https://YOUR-PROXY/api/v3/texts/Genesis.1.1
```

The first should say `"ready": true`. The second should return the text of Genesis 1:1.

## When something goes wrong

| What you see | What it means | Fix |
| --- | --- | --- |
| `"ready": false` on the proxy's address | A setting is missing. | Read `next_step` in the same answer. After adding a setting, redeploy. |
| `origin_not_allowed_by_proxy` | The request came from a website that is not in `ALLOWED_ORIGINS`. | Add that website to `ALLOWED_ORIGINS`. While building, add your local address too, for example `localhost:5173`. |
| `origin_not_allowed` (no `_by_proxy`) | Sefaria refused the key because **Limit to website** is on. | Turn it off for this key in Developer Settings. |
| `api_key_invalid`, or a response header `x-sefaria-key-status: not_accepted` | Sefaria does not recognise the key. It may be mistyped or deleted. | Create a new key and update `SEFARIA_API_KEY`. |
| `method_not_allowed_by_proxy` | The proxy only passes on `GET` and `POST` unless told otherwise. | Add the method to an `ALLOWED_METHODS` setting, for example `GET, POST, PUT`. |
| A "CORS" error in the browser console | Almost always one of the rows above. | Open the browser's Network tab, click the failed request and read the response. |

## Be kind to the API

Sefaria's data is free and the servers are shared by everyone.

- Ask for what a person is actually reading, not everything up front.
- Don't fire many requests at once. Send them one after another, with a short pause.
- Remember answers you already have instead of asking again.
- Need lots of text? Download [Sefaria-Export](https://github.com/Sefaria/Sefaria-Export) instead.

## Tell Sefaria about your project

Whether you use the API, the export or anything else from Sefaria, your project is Powered by Sefaria and we would love to see it. In **Developer Settings**, choose **Publish project**. Approved projects appear on [powered-by.sefaria.org](https://powered-by.sefaria.org/).

## What's in here

| File | What it is |
| --- | --- |
| `proxy.js` | The whole proxy, about 150 lines with comments. Read this one. |
| `hosts/`, `api/` | A few lines each that connect `proxy.js` to one host. Delete the ones you don't use, or leave them. |
| `wrangler.jsonc`, `netlify.toml`, `vercel.json`, `render.yaml` | Settings files, one per host. Each host reads only its own. |
| `test/` | Checks for the proxy's guards. Run with `npm test`. |
| `docs/` | [Choosing a host](docs/choosing-a-host.md), a guide per host, [how it works](docs/how-it-works.md) and [optional add-ons](docs/optional-add-ons.md). |
| `AGENTS.md` | Instructions for AI assistants. |

## Run it on your own computer

You need [Node.js](https://nodejs.org) 22 or newer. Nothing to install.

```bash
cp .env.example .env
```

Put your key and `localhost` address in `.env`, then:

```bash
npm run dev
```

The proxy is at `http://localhost:8787`.

## Help

[developers.sefaria.org](https://developers.sefaria.org) · developers@sefaria.org · [Sefaria Developer Discord](https://sefaria.formstack.com/forms/sefaria_developer_discord_community)

MIT licensed. Use it however you like.
