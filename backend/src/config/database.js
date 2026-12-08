import dotenv from "dotenv";
import { Sequelize } from "sequelize";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  throw new Error("DATABASE_URL não configurada. Defina uma URL de conexão PostgreSQL no ambiente ou em backend/.env.");
}

let parsedDatabaseUrl;
try {
  parsedDatabaseUrl = new URL(databaseUrl);
} catch {
  throw new Error("DATABASE_URL inválida. Informe uma URL PostgreSQL válida.");
}

if (parsedDatabaseUrl.protocol !== "postgres:" && parsedDatabaseUrl.protocol !== "postgresql:") {
  throw new Error("DATABASE_URL deve usar o protocolo postgres:// ou postgresql://. Outros bancos não são suportados.");
}

const rejectUnauthorized = process.env.DATABASE_SSL_REJECT_UNAUTHORIZED?.toLowerCase() !== "false";
const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  // Opções TLS na URL podem sobrescrever a validação definida em dialectOptions.
  for (const parameter of ["ssl", "sslmode", "sslcert", "sslkey", "sslrootcert", "sslpassword", "sslcrl", "sslnegotiation", "uselibpqcompat"]) {
    parsedDatabaseUrl.searchParams.delete(parameter);
  }
}

const dialectOptions = isProduction
  ? { ssl: { require: true, rejectUnauthorized } }
  : {};

export const sequelize = new Sequelize(parsedDatabaseUrl.toString(), {
  dialect: "postgres",
  logging: false,
  dialectOptions
});
