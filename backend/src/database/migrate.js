import "dotenv/config";
import { sequelize } from "../config/database.js";

try {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  console.log("Migração PostgreSQL concluída.");
} catch (error) {
  console.error("Falha ao migrar o schema PostgreSQL:", error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
