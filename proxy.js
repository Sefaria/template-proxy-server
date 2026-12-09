// Sefaria API proxy — the whole thing lives in this one file.
//
// What it does: your website sends its Sefaria requests here instead of to
// sefaria.org. This server adds your secret API key and passes the request on.
// Visitors to your website never see the key.
//
//   your website  →  this proxy (adds the key)  →  www.sefaria.org/api/...
//
// It needs no packages and no build step. It uses only `fetch`, `Request` and
// `Response`, which every modern host understands. The small files in `hosts/`
// connect it to a particular host; you should rarely need to edit those.

// ── Settings ────────────────────────────────────────────────────────────────
// Set these as "environment variables" (also called "secrets") on your host.
// Never write your real key in this file.
//
//   SEFARIA_API_KEY   Required. Your key from Sefaria's Developer Settings.
//                     It starts with "sfr_". Leave "Limit to website" OFF for
//                     this key: the proxy is a server, not a web page.
//   ALLOWED_ORIGINS   Required. The website(s) allowed to use this proxy,
//                     separated by commas: "example.com, localhost:5173".
//                     Use "*" to allow any website (fine for a quick test,
//                     not for real use).
//   ALLOWED_METHODS   Optional. Defaults to "GET, POST", which is everything
//                     the Sefaria API uses today. Add more if that changes.
//   SEFARIA_URL       Optional. Defaults to "https://www.sefaria.org".

const DEFAULT_METHODS = "GET, POST";
const DEFAULT_SEFARIA_URL = "https://www.sefaria.org";

// Request headers passed on to Sefaria. Everything else your visitor's browser
// sends (cookies, their address, the page they are on) stops here.
const FORWARDED_REQUEST_HEADERS = ["accept", "accept-language", "content-type"];

// Response headers passed back to the browser. `x-sefaria-key-status` is how
// Sefaria tells you a key was not accepted.
const FORWARDED_RESPONSE_HEADERS = ["content-type", "cache-control", "x-sefaria-key-status"];

// ── The proxy ───────────────────────────────────────────────────────────────

/**
 * Answer one request.
 * @param {Request} request  the incoming request
 * @param {Record<string, string | undefined>} env  the settings listed above
 * @returns {Promise<Response>}
 */
export async function handleRequest(request, env) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const allowedMethods = list(env.ALLOWED_METHODS || DEFAULT_METHODS).map((m) => m.toUpperCase());

  // 1. Find the Sefaria path. Everything from "/api/" onward is passed on, so
  //    the proxy works at "/api/..." and also under a prefix like "/sefaria/api/...".
  //    Any other address shows the status page.
  const apiStart = url.pathname.indexOf("/api/");
  if (apiStart === -1) return statusPage(env);

  // 2. Only your website(s) may use the proxy.
  if (!isAllowedOrigin(request, env)) {
    return message(403, "origin_not_allowed_by_proxy",
      `This proxy does not accept requests from ${origin || "a caller that sent no Origin header"}. ` +
      "Add your website to the proxy's ALLOWED_ORIGINS setting.");
  }
  const cors = corsHeaders(origin, allowedMethods);

  // 3. Browsers ask permission ("preflight") before some requests. Say yes.
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

  // 4. Only the methods you allow.
  if (!allowedMethods.includes(request.method)) {
    return message(405, "method_not_allowed_by_proxy",
      `This proxy does not pass on ${request.method} requests. ` +
      "Add the method to the proxy's ALLOWED_METHODS setting.", cors);
  }

  // 5. The proxy is useless without a key, so say so plainly.
  if (!env.SEFARIA_API_KEY) {
    return message(500, "proxy_missing_key",
      "The proxy has no SEFARIA_API_KEY setting. Add it on your host, then redeploy.", cors);
  }

  // 6. Pass the request on to Sefaria with the key attached.
  const target = (env.SEFARIA_URL || DEFAULT_SEFARIA_URL).replace(/\/+$/, "") +
    url.pathname.slice(apiStart) + url.search;
  const headers = pick(request.headers, FORWARDED_REQUEST_HEADERS);
  headers.set("x-api-key", env.SEFARIA_API_KEY);
  headers.set("user-agent", "sefaria-proxy"); // some hosts send none, so name ourselves
  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  let sefariaResponse;
  try {
    sefariaResponse = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: "manual", // never follow a redirect: the key must only go to Sefaria
    });
  } catch {
    return message(502, "sefaria_unreachable", "The proxy could not reach Sefaria. Try again shortly.", cors);
  }

  // 7. Hand Sefaria's answer back, unchanged. Sefaria's own error messages
  //    (for example, for a deleted key) come through as they are.
  const responseHeaders = pick(sefariaResponse.headers, FORWARDED_RESPONSE_HEADERS);
  for (const [name, value] of Object.entries(cors)) responseHeaders.set(name, value);
  return new Response(sefariaResponse.body, { status: sefariaResponse.status, headers: responseHeaders });
}

// ── Helpers ─────────────────────────────────────────────────────────────────

// "a, b ,c" → ["a", "b", "c"]
function list(text) {
  return String(text || "").split(",").map((item) => item.trim()).filter(Boolean);
}

// "https://www.Example.com/" → "example.com". Lets ALLOWED_ORIGINS be written
// loosely: with or without "https://", "www." or a trailing slash.
function siteName(text) {
  return text.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
}

function isAllowedOrigin(request, env) {
  const allowed = list(env.ALLOWED_ORIGINS);
  if (allowed.includes("*")) return true;
  const origin = request.headers.get("origin");
  // A browser leaves Origin off some requests to the page's own address. That
  // only happens when the proxy shares an address with your website.
  if (!origin) return request.headers.get("sec-fetch-site") === "same-origin";
  return allowed.map(siteName).includes(siteName(origin));
}

// Headers that tell the browser your website may read the proxy's answers.
function corsHeaders(origin, allowedMethods) {
  if (!origin) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": [...allowedMethods, "OPTIONS"].join(", "),
    "access-control-allow-headers": FORWARDED_REQUEST_HEADERS.join(", "),
    "access-control-max-age": "86400",
    "vary": "Origin",
  };
}

// Copy only the named headers.
function pick(headers, names) {
  const picked = new Headers();
  for (const name of names) {
    const value = headers.get(name);
    if (value) picked.set(name, value);
  }
  return picked;
}

// A small JSON error, in the same shape Sefaria's own errors use.
function message(status, code, text, extraHeaders = {}) {
  return Response.json({ error: code, message: text }, { status, headers: extraHeaders });
}

// What you see when you open the proxy's address in a browser. It reports
// whether the settings are in place and never shows the key itself.
function statusPage(env) {
  const allowed = list(env.ALLOWED_ORIGINS);
  const ready = Boolean(env.SEFARIA_API_KEY) && allowed.length > 0;
  return Response.json({
    proxy: "Sefaria API proxy",
    ready,
    key_configured: Boolean(env.SEFARIA_API_KEY),
    allowed_origins: allowed,
    allowed_methods: list(env.ALLOWED_METHODS || DEFAULT_METHODS),
    next_step: !env.SEFARIA_API_KEY
      ? "Add the SEFARIA_API_KEY setting on your host, then redeploy."
      : allowed.length === 0
        ? "Add the ALLOWED_ORIGINS setting (your website's address) on your host, then redeploy."
        : "Ready. Point your website at this address, for example /api/v3/texts/Genesis.1.1",
  }, { status: ready ? 200 : 500 });
}
