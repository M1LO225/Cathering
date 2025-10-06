import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();

const connectionString = `postgres://${process.env.DB_USER}:${process.env.DB_PASS}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;

export const sequelize = new Sequelize(connectionString, {
  dialect: "postgres",
  logging: false
});

export async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("Conectado a PostgreSQL correctamente.");
  } catch (err) {
    console.error("Error al conectar la base de datos:", err);
    process.exit(1);
  }
}
