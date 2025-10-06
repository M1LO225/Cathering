import http from "http";
import dotenv from "dotenv";
dotenv.config();

import { connectDB, sequelize } from "./db.js";
import { handleRequest } from "./routes.js";

const PORT = process.env.PORT || 3000;

async function start() {
  await connectDB();

  await sequelize.sync({ alter: true });

  const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }
    handleRequest(req, res);
  });

  server.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
}

start();
