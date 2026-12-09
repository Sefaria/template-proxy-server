# Node.js hosts: Render, Railway, Fly.io, Replit, your own server

These all run the proxy as an ordinary Node.js server (Node 22 or newer). Every one of them needs the same three things:

| What | Value |
| --- | --- |
| Start command | `npm start` |
| Settings (environment variables) | `SEFARIA_API_KEY` and `ALLOWED_ORIGINS` |
| Port | The proxy listens on the `PORT` the host provides, or 8787 if there is none |

There is nothing to install or build. If a host insists on a build command, use `npm install`.

## Render

1. Create your Sefaria key first (README, step 1).
2. Make your own copy of this repository: click **Use this template** at the top of the GitHub page.
3. Open this address, with your GitHub name in place of `YOUR-NAME`:

   ```
   https://render.com/deploy?repo=https://github.com/YOUR-NAME/template-proxy-server
   ```

4. Render reads `render.yaml`, asks for `SEFARIA_API_KEY` and `ALLOWED_ORIGINS`, and deploys.
5. Open the address Render gives you and look for `"ready": true`.

To change a setting later: your service → **Environment**.

Render's free services sleep after 15 minutes without visitors and take about a minute to wake. Fine for trying things out; consider a paid instance or another host for a live site.

## Railway

1. Make your own copy with **Use this template**.
2. In Railway: **New Project** → deploy from your GitHub repository.
3. Open the service's **Variables** tab, add `SEFARIA_API_KEY` and `ALLOWED_ORIGINS`, and deploy the change.
4. Give the service a public address in its networking settings, then open it and look for `"ready": true`.

## Fly.io

Fly.io is driven from a terminal with its `fly` tool. From your copy of the repository:

```bash
fly launch
```

```bash
fly secrets set SEFARIA_API_KEY=sfr_your_key ALLOWED_ORIGINS=example.com
```

## Replit

Import your copy of the repository into Replit, add `SEFARIA_API_KEY` and `ALLOWED_ORIGINS` as Secrets, and set the run command to `npm start`. Check that the secrets are also present in the published app's settings before you publish.

## Your own server

```bash
SEFARIA_API_KEY=sfr_your_key ALLOWED_ORIGINS=example.com npm start
```

Put it behind HTTPS (for example with Caddy or nginx) and keep it running with your usual process manager.

## Files these hosts use

`hosts/node.js` (the adapter), `proxy.js` and `package.json`. Render also reads `render.yaml`.
