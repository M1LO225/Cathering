import { Colegio, Cafeteria, Estudiante } from "./models/index.js";
import { loginPorEmail, verificarToken } from "./auth.js";
import bcrypt from "bcrypt";

function sendJSON(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        if (!body) return resolve({});
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", (err) => reject(err));
  });
}

function getTokenFromHeader(req) {
  const auth = req.headers["authorization"];
  if (!auth) return null;
  const parts = auth.split(" ");
  if (parts.length !== 2) return null;
  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return null;
  return token;
}

async function requireAuth(req, res, roles = null) {
  const token = getTokenFromHeader(req);
  if (!token) {
    sendJSON(res, 401, { error: "Token requerido" });
    return null;
  }
  const decoded = verificarToken(token);
  if (!decoded) {
    sendJSON(res, 401, { error: "Token inválido" });
    return null;
  }
  if (roles && !roles.includes(decoded.role)) {
    sendJSON(res, 403, { error: "Permiso denegado" });
    return null;
  }
  return decoded;
}

export async function handleRequest(req, res) {
  try {
    const baseUrl = `http://${req.headers.host}`;
    const urlObj = new URL(req.url, baseUrl);
    const pathname = urlObj.pathname;
    const parts = pathname.split("/").filter(Boolean);
    const method = req.method;

    if (parts[0] !== "api") {
      return sendJSON(res, 404, { message: "Use /api/..." });
    }

    if (parts[1] === "login" && method === "POST") {
      try {
        const body = await parseBody(req);
        const { email, password } = body;
        if (!email || !password) return sendJSON(res, 400, { error: "email & password requeridos" });
        const result = await loginPorEmail(email, password);
        return sendJSON(res, 200, result);
      } catch (err) {
        return sendJSON(res, 401, { error: err.message });
      }
    }

    if (parts[1] === "colegios" && method === "POST") {
      const body = await parseBody(req);
      if (!body.email || !body.password || !body.nombre) return sendJSON(res, 400, { error: "nombre, email y password requeridos" });

      const exists = await Colegio.findOne({ where: { email: body.email } });
      if (exists) return sendJSON(res, 400, { error: "Email ya registrado" });

      const hash = await bcrypt.hash(body.password, 10);
      const colegio = await Colegio.create({
        nombre: body.nombre,
        direccion: body.direccion || null,
        email: body.email,
        password: hash
      });
      const output = colegio.toJSON();
      delete output.password;
      return sendJSON(res, 201, { colegio: output });
    }

    if (parts[1] === "colegios" && method === "GET") {
      const colegios = await Colegio.findAll({ attributes: ["id", "nombre", "direccion", "email", "createdAt"] });
      return sendJSON(res, 200, { colegios });
    }

    if (parts[1] === "colegios" && parts[2] === "mine" && method === "GET") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const colegio = await Colegio.findByPk(decoded.id, { attributes: ["id", "nombre", "direccion", "email"] });
      if (!colegio) return sendJSON(res, 404, { error: "Colegio no encontrado" });
      return sendJSON(res, 200, { colegio });
    }

    if (parts[1] === "colegios" && parts[2] && method === "GET") {
      const id = Number(parts[2]);
      const colegio = await Colegio.findByPk(id, {
        attributes: ["id", "nombre", "direccion", "email"],
        include: [{ model: Cafeteria, attributes: ["id", "nombre"] }, { model: Estudiante, attributes: ["id", "nombre", "email"] }]
      });
      if (!colegio) return sendJSON(res, 404, { error: "Colegio no encontrado" });
      return sendJSON(res, 200, { colegio });
    }

    if (parts[1] === "colegios" && parts[2] && method === "PUT") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const id = Number(parts[2]);
      if (decoded.id !== id) return sendJSON(res, 403, { error: "No puede modificar otro colegio" });

      const body = await parseBody(req);
      const colegio = await Colegio.findByPk(id);
      if (!colegio) return sendJSON(res, 404, { error: "Colegio no encontrado" });

      if (body.nombre) colegio.nombre = body.nombre;
      if (body.direccion) colegio.direccion = body.direccion;
      if (body.email && body.email !== colegio.email) {
        const exists = await Colegio.findOne({ where: { email: body.email } });
        if (exists) return sendJSON(res, 400, { error: "Email en uso" });
        colegio.email = body.email;
      }
      if (body.password) colegio.password = await bcrypt.hash(body.password, 10);

      await colegio.save();
      const out = colegio.toJSON();
      delete out.password;
      return sendJSON(res, 200, { colegio: out });
    }

    if (parts[1] === "colegios" && parts[2] && method === "DELETE") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const id = Number(parts[2]);
      if (decoded.id !== id) return sendJSON(res, 403, { error: "No puede eliminar otro colegio" });
      const colegio = await Colegio.findByPk(id);
      if (!colegio) return sendJSON(res, 404, { error: "Colegio no encontrado" });
      await colegio.destroy();
      return sendJSON(res, 200, { message: "Colegio eliminado" });
    }

    if (parts[1] === "cafeterias" && method === "POST") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const body = await parseBody(req);
      if (!body.nombre) return sendJSON(res, 400, { error: "nombre requerido" });

      const existing = await Cafeteria.findOne({ where: { colegioId: decoded.id } });
      if (existing) return sendJSON(res, 400, { error: "Este colegio ya tiene una cafetería" });

      const cafeteria = await Cafeteria.create({
        nombre: body.nombre,
        descripcion: body.descripcion || null,
        email: body.email || null,
        password: body.password ? await bcrypt.hash(body.password, 10) : null,
        colegioId: decoded.id
      });

      const out = cafeteria.toJSON();
      delete out.password;
      return sendJSON(res, 201, { cafeteria: out });
    }

    if (parts[1] === "cafeterias" && method === "GET") {
      const colegioId = urlObj.searchParams.get("colegioId");
      const where = {};
      if (colegioId) where.colegioId = Number(colegioId);
      const cafeterias = await Cafeteria.findAll({ where, attributes: ["id", "nombre", "descripcion", "colegioId"] });
      return sendJSON(res, 200, { cafeterias });
    }

    if (parts[1] === "cafeterias" && parts[2] && method === "GET") {
      const id = Number(parts[2]);
      const cafeteria = await Cafeteria.findByPk(id, { include: [{ model: Colegio, attributes: ["id", "nombre"] }] });
      if (!cafeteria) return sendJSON(res, 404, { error: "Cafetería no encontrada" });
      const out = cafeteria.toJSON();
      delete out.password;
      return sendJSON(res, 200, { cafeteria: out });
    }

    if (parts[1] === "cafeterias" && parts[2] && method === "PUT") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const id = Number(parts[2]);
      const cafeteria = await Cafeteria.findByPk(id);
      if (!cafeteria) return sendJSON(res, 404, { error: "Cafetería no encontrada" });
      if (cafeteria.colegioId !== decoded.id) return sendJSON(res, 403, { error: "No puede editar esta cafetería" });

      const body = await parseBody(req);
      if (body.nombre) cafeteria.nombre = body.nombre;
      if (body.descripcion) cafeteria.descripcion = body.descripcion;
      if (body.email) cafeteria.email = body.email;
      if (body.password) cafeteria.password = await bcrypt.hash(body.password, 10);
      await cafeteria.save();
      const out = cafeteria.toJSON();
      delete out.password;
      return sendJSON(res, 200, { cafeteria: out });
    }

    if (parts[1] === "cafeterias" && parts[2] && method === "DELETE") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const id = Number(parts[2]);
      const cafeteria = await Cafeteria.findByPk(id);
      if (!cafeteria) return sendJSON(res, 404, { error: "Cafetería no encontrada" });
      if (cafeteria.colegioId !== decoded.id) return sendJSON(res, 403, { error: "No puede eliminar esta cafetería" });
      await cafeteria.destroy();
      return sendJSON(res, 200, { message: "Cafetería eliminada" });
    }

    if (parts[1] === "estudiantes" && method === "POST") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;

      const body = await parseBody(req);
      if (!body.nombre || !body.email || !body.password) return sendJSON(res, 400, { error: "nombre, email y password requeridos" });

      let cafeteriaId = body.cafeteriaId ? Number(body.cafeteriaId) : null;

      if (cafeteriaId) {
        const cafe = await Cafeteria.findByPk(cafeteriaId);
        if (!cafe) return sendJSON(res, 400, { error: "Cafetería no existe" });
        if (cafe.colegioId !== decoded.id) return sendJSON(res, 400, { error: "La cafetería no pertenece a su colegio" });
      } else {
        const cafe = await Cafeteria.findOne({ where: { colegioId: decoded.id } });
        if (!cafe) return sendJSON(res, 400, { error: "Su colegio no tiene cafetería. Cree una primero o envíe cafeteriaId" });
        cafeteriaId = cafe.id;
      }

      const exists = await Estudiante.findOne({ where: { email: body.email } });
      if (exists) return sendJSON(res, 400, { error: "Email de estudiante ya registrado" });

      const hash = await bcrypt.hash(body.password, 10);
      const estudiante = await Estudiante.create({
        nombre: body.nombre,
        apellido: body.apellido || null,
        email: body.email,
        password: hash,
        saldo: body.saldo || 0,
        alergias: body.alergias || null,
        colegioId: decoded.id,
        cafeteriaId
      });

      const out = estudiante.toJSON();
      delete out.password;
      return sendJSON(res, 201, { estudiante: out });
    }

    if (parts[1] === "estudiantes" && method === "GET") {
      const colegioId = urlObj.searchParams.get("colegioId");
      const where = {};
      if (colegioId) where.colegioId = Number(colegioId);
      const estudiantes = await Estudiante.findAll({
        where,
        attributes: ["id", "nombre", "apellido", "email", "saldo", "alergias", "colegioId", "cafeteriaId"]
      });
      return sendJSON(res, 200, { estudiantes });
    }

    if (parts[1] === "estudiantes" && parts[2] && method === "GET") {
      const id = Number(parts[2]);
      const estudiante = await Estudiante.findByPk(id, {
        attributes: ["id", "nombre", "apellido", "email", "saldo", "alergias", "colegioId", "cafeteriaId"]
      });
      if (!estudiante) return sendJSON(res, 404, { error: "Estudiante no encontrado" });
      return sendJSON(res, 200, { estudiante });
    }

    if (parts[1] === "estudiantes" && parts[2] && method === "PUT") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const id = Number(parts[2]);
      const estudiante = await Estudiante.findByPk(id);
      if (!estudiante) return sendJSON(res, 404, { error: "Estudiante no encontrado" });
      if (estudiante.colegioId !== decoded.id) return sendJSON(res, 403, { error: "No puede editar este estudiante" });

      const body = await parseBody(req);
      if (body.nombre) estudiante.nombre = body.nombre;
      if (body.apellido) estudiante.apellido = body.apellido;
      if (body.email) estudiante.email = body.email;
      if (body.password) estudiante.password = await bcrypt.hash(body.password, 10);
      if (typeof body.saldo !== "undefined") estudiante.saldo = body.saldo;
      if (typeof body.alergias !== "undefined") estudiante.alergias = body.alergias;

      if (body.cafeteriaId) {
        const cafe = await Cafeteria.findByPk(Number(body.cafeteriaId));
        if (!cafe) return sendJSON(res, 400, { error: "Cafetería no existe" });
        if (cafe.colegioId !== decoded.id) return sendJSON(res, 400, { error: "La cafetería no pertenece a su colegio" });
        estudiante.cafeteriaId = cafe.id;
      }

      await estudiante.save();
      const out = estudiante.toJSON();
      delete out.password;
      return sendJSON(res, 200, { estudiante: out });
    }

    if (parts[1] === "estudiantes" && parts[2] && method === "DELETE") {
      const decoded = await requireAuth(req, res, ["colegio"]);
      if (!decoded) return;
      const id = Number(parts[2]);
      const estudiante = await Estudiante.findByPk(id);
      if (!estudiante) return sendJSON(res, 404, { error: "Estudiante no encontrado" });
      if (estudiante.colegioId !== decoded.id) return sendJSON(res, 403, { error: "No puede eliminar este estudiante" });
      await estudiante.destroy();
      return sendJSON(res, 200, { message: "Estudiante eliminado" });
    }

    return sendJSON(res, 404, { message: "Ruta no encontrada" });
  } catch (err) {
    console.error("Error en handleRequest:", err);
    return sendJSON(res, 500, { error: "Error interno" });
  }
}
