import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

export const Estudiante = sequelize.define(
  "Estudiante",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    apellido: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    saldo: { type: DataTypes.FLOAT, defaultValue: 0 },
    alergias: { type: DataTypes.TEXT, allowNull: true }
  },
  { tableName: "estudiantes", timestamps: true }
);
