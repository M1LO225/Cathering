import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

import { Colegio, Cafeteria, Estudiante } from "./models/index.js";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export function generarToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
}

export function verificarToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function loginPorEmail(email, password) {
  let user = await Colegio.findOne({ where: { email } });
  if (user) {
    if (!(await bcrypt.compare(password, user.password))) throw new Error("Contraseña incorrecta");
    return { token: generarToken({ id: user.id, role: "colegio" }), role: "colegio" };
  }

  user = await Cafeteria.findOne({ where: { email } });
  if (user) {
    if (!(await bcrypt.compare(password, user.password || ""))) throw new Error("Contraseña incorrecta");
    return { token: generarToken({ id: user.id, role: "cafeteria", colegioId: user.colegioId }), role: "cafeteria" };
  }

  user = await Estudiante.findOne({ where: { email } });
  if (user) {
    if (!(await bcrypt.compare(password, user.password))) throw new Error("Contraseña incorrecta");
    return { token: generarToken({ id: user.id, role: "estudiante", colegioId: user.colegioId, cafeteriaId: user.cafeteriaId }), role: "estudiante" };
  }

  throw new Error("Usuario no encontrado");
}
