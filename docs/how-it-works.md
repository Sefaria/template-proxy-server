# How it works

## The problem

A web page is sent in full to every visitor's browser. If your Sefaria API key is in the page's code, any visitor can open the browser's developer tools and copy it. They could then use it in their own project, and their usage would count as yours.

## The fix

Keep the key on a small server that you control, and have your page talk to that server instead.

```
 Visitor's browser                Your proxy                     Sefaria
┌─────────────────┐   request   ┌──────────────────┐  request  ┌──────────────┐
│  your web page  │ ──────────▶ │ checks the caller│ ────────▶ │ www.sefaria  │
│   (no key)      │             │ adds x-api-key   │  + key    │ .org/api/... │
│                 │ ◀────────── │                  │ ◀──────── │              │
└─────────────────┘   answer    └──────────────────┘  answer   └──────────────┘
```

The key lives in the proxy's settings on your host. It is never sent to the browser.

## What the proxy does with each request

These are the numbered steps in `proxy.js`:

1. **Finds the Sefaria path.** Everything from `/api/` onward is passed on. Any other address shows a status page.
2. **Checks the caller.** The browser says which website a request comes from (the `Origin` header). If that website is not in `ALLOWED_ORIGINS`, the proxy refuses.
3. **Answers the browser's permission check** (the "preflight" `OPTIONS` request) so cross-site requests are allowed for your website.
4. **Checks the method** against `ALLOWED_METHODS` (`GET` and `POST` by default).
5. **Checks that a key is configured.**
6. **Passes the request to Sefaria** with the key added. Only three harmless headers from the visitor are passed along (`accept`, `accept-language`, `content-type`). Cookies, the visitor's IP address and the page address are not.
7. **Returns Sefaria's answer unchanged**, including Sefaria's own error messages.

## What it protects, and what it doesn't

**It does:**

- Keep the key out of your page, so it cannot be copied from there.
- Refuse other websites that try to use your proxy from a browser.
- Limit callers to the Sefaria API. The proxy cannot be used to reach anything else.

**It does not:**

- Stop a determined person from calling your proxy with a script. A script can claim to come from any website. They still never get your key, and you can cut them off at any time by adding rate limiting ([optional-add-ons.md](optional-add-ons.md)) or changing the proxy's address.
- Hide which Sefaria texts your site requests. Visitors can see their own requests.

## How this compares to "Limit to website"

Sefaria's **Limit to website** switch makes a key work only for requests from your website. It needs no server and is a good first layer. The key is still visible in your page, though, and a script can claim to be your website. With the proxy, the key is never visible at all.

Use one or the other for a given key, not both: a key with **Limit to website** on refuses requests from servers, and the proxy is a server.

## What Sefaria sees

Sefaria sees requests from your proxy carrying your key, which tells Sefaria which project they belong to. It does not see your visitors' IP addresses or cookies.
