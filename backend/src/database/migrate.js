import "dotenv/config";
import { sequelize } from "../config/database.js";

await sequelize.sync({ alter: true });
if (!process.env.DATABASE_URL || process.env.DATABASE_URL.startsWith("sqlite:") || sequelize.getDialect() === "sqlite") {
  const [columns] = await sequelize.query("PRAGMA table_info(`turmas`)");
  if (!columns.some((column) => column.name === "ano_ingresso")) {
    await sequelize.query("ALTER TABLE `turmas` ADD COLUMN `ano_ingresso` INTEGER NOT NULL DEFAULT 2026");
  }
}
console.log("Migração concluída.");
await sequelize.close();
