# Netlify

## Without a terminal

1. Create your Sefaria key first (README, step 1).
2. Click the button. Sign in to Netlify, or create an account, and connect your GitHub account when asked.

   [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Sefaria/template-proxy-server)

3. Netlify asks for `SEFARIA_API_KEY` and `ALLOWED_ORIGINS`. Fill them in and deploy. Netlify makes your own copy of the code.
4. When it finishes, Netlify shows your proxy's address. It looks like `https://YOUR-PROJECT.netlify.app`. Open it and look for `"ready": true`.

## Changing a setting later

In your project on Netlify, open the project's configuration and find **Environment variables**. Add or edit the value, then **redeploy**: Netlify fixes settings at deploy time, so a change does nothing until the next deploy.

## With a terminal

Make your own copy with **Use this template** on GitHub, clone it, then use the Netlify CLI:

```bash
npx netlify-cli deploy --prod
```

Set the two settings in the dashboard, or with `npx netlify-cli env:set NAME value`, and deploy again.

## Files Netlify uses

`netlify.toml` (settings), `hosts/netlify/functions/sefaria-proxy.js` (the adapter) and `proxy.js`. The `hosts/netlify/public` folder exists only because Netlify wants a folder to publish; it holds a file telling search engines to stay away.
