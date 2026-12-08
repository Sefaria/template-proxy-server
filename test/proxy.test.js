// Run with: npm test
// These check the proxy's guards against a pretend Sefaria, so no key or
// network is needed. If you change proxy.js, run them to see nothing broke.

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "../proxy.js";

const env = { SEFARIA_API_KEY: "sfr_test", ALLOWED_ORIGINS: "example.com, localhost:5173" };
const fromSite = { origin: "https://www.example.com" };

let sent; // the request the proxy made to "Sefaria"
const realFetch = globalThis.fetch;
beforeEach(() => {
  sent = null;
  globalThis.fetch = async (url, options) => {
    sent = { url, ...options };
    return new Response('{"ok":true}', {
      headers: { "content-type": "application/json", "set-cookie": "a=b" },
    });
  };
});
afterEach(() => { globalThis.fetch = realFetch; });

const call = (path, options = {}, settings = env) =>
  handleRequest(new Request("https://proxy.test" + path, options), settings);

test("passes a GET on to Sefaria with the key attached", async () => {
  const response = await call("/api/v3/texts/Genesis.1?version=english", { headers: fromSite });
  assert.equal(response.status, 200);
  assert.equal(sent.url, "https://www.sefaria.org/api/v3/texts/Genesis.1?version=english");
  assert.equal(sent.headers.get("x-api-key"), "sfr_test");
  assert.equal(response.headers.get("access-control-allow-origin"), "https://www.example.com");
});

test("passes a POST body on", async () => {
  await call("/api/find-refs", {
    method: "POST", body: '{"text":"Genesis 1:1"}',
    headers: { ...fromSite, "content-type": "application/json" },
  });
  assert.equal(sent.method, "POST");
  assert.equal(new TextDecoder().decode(sent.body), '{"text":"Genesis 1:1"}');
  assert.equal(sent.headers.get("content-type"), "application/json");
});

test("works under a path prefix", async () => {
  await call("/sefaria/api/index", { headers: fromSite });
  assert.equal(sent.url, "https://www.sefaria.org/api/index");
});

test("does not pass visitor details to Sefaria, or Sefaria cookies back", async () => {
  const response = await call("/api/index", {
    headers: { ...fromSite, cookie: "session=1", "x-forwarded-for": "1.2.3.4", "x-api-key": "sfr_other" },
  });
  assert.deepEqual([...sent.headers.keys()], ["user-agent", "x-api-key"]);
  assert.equal(sent.headers.get("x-api-key"), "sfr_test");
  assert.equal(response.headers.get("set-cookie"), null);
});

test("refuses other websites and callers with no Origin", async () => {
  assert.equal((await call("/api/index", { headers: { origin: "https://evil.com" } })).status, 403);
  assert.equal((await call("/api/index", { headers: { origin: "https://example.com.evil.com" } })).status, 403);
  assert.equal((await call("/api/index")).status, 403);
  assert.equal(sent, null);
});

test("accepts loosely written ALLOWED_ORIGINS, local addresses and *", async () => {
  assert.equal((await call("/api/index", { headers: { origin: "http://localhost:5173" } })).status, 200);
  const loose = { ...env, ALLOWED_ORIGINS: "https://WWW.Example.com/" };
  assert.equal((await call("/api/index", { headers: { origin: "https://example.com" } }, loose)).status, 200);
  assert.equal((await call("/api/index", {}, { ...env, ALLOWED_ORIGINS: "*" })).status, 200);
});

test("accepts same-address requests when the proxy lives inside your website", async () => {
  assert.equal((await call("/api/index", { headers: { "sec-fetch-site": "same-origin" } })).status, 200);
});

test("answers the browser's preflight without calling Sefaria", async () => {
  const response = await call("/api/index", { method: "OPTIONS", headers: fromSite });
  assert.equal(response.status, 204);
  assert.match(response.headers.get("access-control-allow-methods"), /POST/);
  assert.equal(sent, null);
});

test("refuses methods that are not allowed, until you allow them", async () => {
  assert.equal((await call("/api/index", { method: "DELETE", headers: fromSite })).status, 405);
  const more = { ...env, ALLOWED_METHODS: "get, post, delete" };
  assert.equal((await call("/api/index", { method: "DELETE", headers: fromSite }, more)).status, 200);
});

test("the status page reports settings and never shows the key", async () => {
  const ready = await call("/");
  assert.equal(ready.status, 200);
  assert.ok(!(await ready.text()).includes("sfr_test"));
  const missing = await call("/", {}, { ALLOWED_ORIGINS: "example.com" });
  assert.equal(missing.status, 500);
  assert.equal((await missing.json()).key_configured, false);
});

test("explains a missing key and an unreachable Sefaria", async () => {
  const noKey = await call("/api/index", { headers: fromSite }, { ALLOWED_ORIGINS: "example.com" });
  assert.equal((await noKey.json()).error, "proxy_missing_key");
  globalThis.fetch = async () => { throw new Error("down"); };
  assert.equal((await call("/api/index", { headers: fromSite })).status, 502);
});
