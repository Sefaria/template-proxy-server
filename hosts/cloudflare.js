// Runs the proxy on Cloudflare Workers. Settings arrive in `env`.
// You should not need to edit this file. The proxy itself is ../proxy.js.

import { handleRequest } from "../proxy.js";

export default {
  fetch: (request, env) => handleRequest(request, env),
};
