import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

test("GET /api/health retorna status ok", async (t) => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.sucesso, true);
  assert.equal(body.dados.status, "ok");
});
