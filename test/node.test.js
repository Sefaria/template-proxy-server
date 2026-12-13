// Run with: npm test
// Starts the real Node server and checks that a broken request cannot crash it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { connect } from "node:net";

const port = 8791;

// Send raw text to the server and return the first line of its answer.
const sendRaw = (text) => new Promise((resolve, reject) => {
  const socket = connect(port, "127.0.0.1", () => socket.write(text));
  socket.once("data", (data) => { resolve(String(data).split("\r\n")[0]); socket.destroy(); });
  socket.once("error", reject);
});

test("a malformed Host header gets a 400 and the server keeps running", async () => {
  const server = spawn(process.execPath, ["hosts/node.js"], {
    env: { ...process.env, PORT: port, SEFARIA_API_KEY: "sfr_test", ALLOWED_ORIGINS: "example.com" },
  });
  try {
    await new Promise((resolve) => server.stdout.once("data", resolve)); // wait for "running at"

    assert.equal(await sendRaw("GET / HTTP/1.1\r\nHost: bad host[\r\n\r\n"), "HTTP/1.1 400 Bad Request");

    const response = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).ready, true);
  } finally {
    server.kill();
  }
});
