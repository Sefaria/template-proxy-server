// Runs the proxy on Vercel. Vercel only looks for functions in a folder named
// "api" at the top of the project, which is why this file lives here and not
// in hosts/. You should not need to edit it. The proxy itself is ../proxy.js.

import { handleRequest } from "../proxy.js";

export default {
  async fetch(request) {
    // vercel.json sends every /api/... address to this one function and puts
    // the address the visitor asked for in "__path". Put it back.
    const url = new URL(request.url);
    const path = url.searchParams.get("__path");
    if (path) {
      url.pathname = path;
      url.searchParams.delete("__path");
    }
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    const original = new Request(url, {
      method: request.method,
      headers: request.headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
    });
    return handleRequest(original, process.env);
  },
};
