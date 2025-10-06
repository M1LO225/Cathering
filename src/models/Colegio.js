import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

export const Colegio = sequelize.define(
  "Colegio",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    direccion: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false }
  },
  { tableName: "colegios", timestamps: true }
);
