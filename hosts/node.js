// Runs the proxy as an ordinary Node.js server (Node 22 or newer).
// Use this on Render, Railway, Fly.io, Replit, your own machine or any server.
//
//   npm start        uses the settings your host provides
//   npm run dev      reads settings from a local .env file
//
// You should not need to edit this file. The proxy itself is ../proxy.js.

import { createServer } from "node:http";
import { handleRequest } from "../proxy.js";

const port = process.env.PORT || 8787;

createServer(async (req, res) => {
  // Turn Node's request into a standard Request...
  let request;
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    request = new Request(`http://${req.headers.host}${req.url}`, {
      method: req.method,
      headers: req.headers,
      body: hasBody ? Buffer.concat(chunks) : undefined,
    });
  } catch {
    // A request too broken to read (a nonsense address, for example) gets a
    // plain refusal. Without this, one bad request would stop the server.
    res.writeHead(400).end("Bad request");
    return;
  }

  try {
    // ...let the proxy answer it...
    const response = await handleRequest(request, process.env);

    // ...and send the standard Response back through Node.
    const body = Buffer.from(await response.arrayBuffer());
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(body);
  } catch (error) {
    // Anything unexpected: report it and keep serving everyone else.
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end("The proxy hit an unexpected error.");
  }
}).listen(port, () => console.log(`Sefaria proxy running at http://localhost:${port}`));
