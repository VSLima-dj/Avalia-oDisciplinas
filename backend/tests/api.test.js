import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";

async function startServer(t) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

test("rota protegida rejeita usuário não autenticado", async (t) => {
  const base = await startServer(t);
  const response = await fetch(`${base}/api/auth/me`);
  assert.equal(response.status, 401);
  const body = await response.json();
  assert.equal(body.sucesso, false);
});

test("login inválido retorna credenciais inválidas", async (t) => {
  const base = await startServer(t);
  const response = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "inexistente@availa.edu", senha: "senha-incorreta" })
  });
  assert.equal(response.status, 401);
});

test("validador rejeita cadastro incompleto", async (t) => {
  const base = await startServer(t);
  const response = await fetch(`${base}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: "Aluno" })
  });

  test("login por matrícula encontra o usuário demonstrativo", async (t) => {
    const base = await startServer(t);
    const response = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matricula: "202600004", senha: "aluno123" })
    });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.dados.perfil, "aluno");
  });
  assert.equal(response.status, 422);
  const body = await response.json();
  assert.equal(body.erro.codigo, "DADOS_INVALIDOS");
});
