# Choosing a host

A "host" is a company that runs your proxy on the internet so your website can reach it. The proxy works the same on all of them. This page helps you pick.

## The short version

1. **Is your website already on Cloudflare, Netlify or Vercel?** Use the same one. You already have an account, and everything stays in one place.
2. **Otherwise**, any row below works. Read the trade-offs and pick what suits you.

## Comparison

Prices and free allowances change often. The notes below were checked in December 2026; look at each host's pricing page before you rely on them.

| Host | Good to know | Watch out for |
| --- | --- | --- |
| **Cloudflare Workers** | Free plan allows 100,000 requests a day. Always awake, so no slow first request. One-click button makes your copy and deploys it. | Uses its own runtime rather than Node.js. That makes no difference to this proxy, but matters if you add Node-only code later. |
| **Netlify** | One-click button. Handy if your site is already there. | The free plan is a monthly pool of credits shared by everything in your account. When it runs out, your projects pause until the next month. |
| **Vercel** | One-click button. Handy if your site is already there, especially a Next.js site. | The free Hobby plan is for personal, non-commercial use only. Commercial projects need a paid plan. |
| **Render** | One-click button. Runs the proxy as an ordinary Node.js server. | A free service goes to sleep after 15 minutes without visitors, and the next visitor waits about a minute for it to wake. That is a poor experience for a live website. |
| **Railway, Fly.io** | Run the proxy as an ordinary Node.js server. Both offer a small monthly allowance. | Usage beyond the allowance is billed. Setup is more hands-on, and Fly.io is mostly driven from a terminal. |
| **Replit** | Convenient if you already build there. | Publishing an always-on app generally needs a paid plan. |
| **Your own server** | Full control. `npm start` and you're running. | You look after it: updates, HTTPS and uptime are yours. |

## Questions that settle it

- **Never used a terminal?** Choose a host with a one-click button: Cloudflare, Netlify, Vercel or Render.
- **Is the project commercial?** Check the free plan's terms. Vercel's Hobby plan does not allow commercial use.
- **Do visitors need a fast first response?** Avoid hosts that sleep when idle (Render's free plan).
- **Expecting heavy traffic?** Compare paid pricing, and add caching from [optional-add-ons.md](optional-add-ons.md) so fewer requests reach Sefaria.

## Standalone, or inside your website's project?

- **Standalone** is the default in the guides: the proxy is its own small project with its own address. It is the simplest to set up and to reason about.
- **Inside your website's project** means copying `proxy.js` and one adapter file into the project you already have. The proxy then shares your website's address and there is one thing to deploy. It takes a little more care, so it is best done by a developer or an AI assistant following `AGENTS.md`.

## Changing your mind

Moving hosts later is easy: deploy your copy on the new host with the same two settings, change the proxy address in your website, and delete the old deployment.
