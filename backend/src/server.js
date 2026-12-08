import "dotenv/config";
import app from "./app.js";
import { sequelize } from "./config/database.js";

const port = Number(process.env.PORT || 4000);

try {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(port, () => console.log(`API disponível em http://localhost:${port}`));
} catch (error) {
  console.error("Falha ao conectar ao PostgreSQL:", error.message);
  process.exit(1);
}
