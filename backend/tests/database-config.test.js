import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const configUrl = new URL("../src/config/database.js", import.meta.url).href;
const backendDirectory = fileURLToPath(new URL("..", import.meta.url));

function loadDatabase(databaseUrl, nodeEnv = "development", sslRejectUnauthorized = "true") {
  const script = `import { sequelize } from ${JSON.stringify(configUrl)}; console.log(JSON.stringify({ dialect: sequelize.getDialect(), ssl: sequelize.options.dialectOptions.ssl })); await sequelize.close();`;
  const env = {
    ...process.env,
    DATABASE_URL: databaseUrl,
    DATABASE_SSL_REJECT_UNAUTHORIZED: sslRejectUnauthorized,
    NODE_ENV: nodeEnv
  };
  return spawnSync(process.execPath, ["--input-type=module", "-e", script], {
    cwd: backendDirectory,
    env,
    encoding: "utf8"
  });
}

test("DATABASE_URL ausente falha com instrução explícita", () => {
  const result = loadDatabase("");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /DATABASE_URL não configurada/);
});

test("URLs SQLite são rejeitadas", () => {
  const result = loadDatabase("sqlite:database.sqlite");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /deve usar o protocolo postgres/);
});

test("PostgreSQL é o único dialeto e produção exige TLS validado por padrão", () => {
  const result = loadDatabase("postgresql://localhost/test_db?sslmode=require", "production");
  assert.equal(result.status, 0, result.stderr);
  const output = result.stdout.trim().split(/\r?\n/).pop();
  assert.deepEqual(JSON.parse(output), {
    dialect: "postgres",
    ssl: { require: true, rejectUnauthorized: true }
  });
});

test("Desativar validação TLS exige configuração explícita", () => {
  const result = loadDatabase("postgresql://localhost/test_db", "production", "false");
  assert.equal(result.status, 0, result.stderr);
  const output = result.stdout.trim().split(/\r?\n/).pop();
  assert.deepEqual(JSON.parse(output), {
    dialect: "postgres",
    ssl: { require: true, rejectUnauthorized: false }
  });
});
