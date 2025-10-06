import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

export const Cafeteria = sequelize.define(
  "Cafeteria",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: true },
    password: { type: DataTypes.STRING, allowNull: true }
  },
  { tableName: "cafeterias", timestamps: true }
);
