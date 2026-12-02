import dotenv from "dotenv";
import { Sequelize } from "sequelize";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

export const sequelize = databaseUrl?.startsWith("sqlite:")
  ? new Sequelize(databaseUrl, { logging: false })
  : databaseUrl
    ? new Sequelize(databaseUrl, { dialect: "postgres", logging: false })
    : new Sequelize({
        dialect: "sqlite",
        storage: "database.sqlite",
        logging: false
      });
