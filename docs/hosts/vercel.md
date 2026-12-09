# Vercel

Vercel's free Hobby plan is for personal, non-commercial projects. A commercial project needs a paid plan.

## Without a terminal

1. Create your Sefaria key first (README, step 1).
2. Click the button. Sign in to Vercel, or create an account, and connect your GitHub account when asked.

   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSefaria%2Ftemplate-proxy-server&env=SEFARIA_API_KEY,ALLOWED_ORIGINS&envDescription=Your%20Sefaria%20API%20key%20and%20the%20website(s)%20allowed%20to%20use%20this%20proxy)

3. Vercel makes your own copy of this code in your GitHub account and asks for `SEFARIA_API_KEY` and `ALLOWED_ORIGINS`. Fill them in and deploy.
4. When it finishes, Vercel shows your proxy's address. It looks like `https://YOUR-PROJECT.vercel.app`. Open it and look for `"ready": true`.

## Changing a setting later

In your project on Vercel: **Settings** → **Environment Variables**. After a change, **redeploy**: existing deployments keep the old values.

## With a terminal

Make your own copy with **Use this template** on GitHub, clone it, then:

```bash
npx vercel --prod
```

Add the two settings in the dashboard, or with `npx vercel env add NAME`, and deploy again.

## Files Vercel uses

`vercel.json` (sends every address to the one function), `api/sefaria-proxy.js` (the adapter) and `proxy.js`. Vercel insists that functions live in a top-level folder named `api`, which is why this adapter is not in `hosts/`.

## Adding it to an existing Next.js site

Don't copy `vercel.json` or `api/`. Copy `proxy.js` into your project and add one catch-all route that calls it. With the App Router, for example `app/sefaria/api/[...path]/route.js`:

```js
import { handleRequest } from "../../../../proxy.js"; // adjust to where you put proxy.js

const handler = (request) => handleRequest(request, process.env);
export { handler as GET, handler as POST, handler as OPTIONS };
```

Your pages then call `/sefaria/api/v3/texts/Genesis.1`.
