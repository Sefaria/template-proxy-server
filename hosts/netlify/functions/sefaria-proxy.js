// Runs the proxy on Netlify. You should not need to edit this file.
// The proxy itself is proxy.js at the top of the project.

import { handleRequest } from "../../../proxy.js";

export default (request) =>
  handleRequest(request, {
    SEFARIA_API_KEY: Netlify.env.get("SEFARIA_API_KEY"),
    ALLOWED_ORIGINS: Netlify.env.get("ALLOWED_ORIGINS"),
    ALLOWED_METHODS: Netlify.env.get("ALLOWED_METHODS"),
    SEFARIA_URL: Netlify.env.get("SEFARIA_URL"),
  });

// The addresses this function answers.
export const config = { path: ["/api/*", "/"] };
