import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [role, setRole] = useState(localStorage.getItem("role") || "");
  const [colegio, setColegio] = useState(null);

  useEffect(() => {
    const fetchMine = async () => {
      try {
        if (role === "colegio") {
          const res = await api.get("/colegios/mine");
          setColegio(res.data.colegio);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchMine();
  }, [role]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Rol actual: {role}</p>
      {colegio && (
        <div style={{ border: "1px solid #ddd", padding: 8, marginBottom: 12 }}>
          <strong>Colegio autenticado:</strong>
          <div>ID: {colegio.id}</div>
          <div>Nombre: {colegio.nombre}</div>
        </div>
      )}
      <ul>
        <li><Link to="/create-colegio">Crear Colegio</Link></li>
        <li><Link to="/create-cafeteria">Crear Cafetería</Link></li>
        <li><Link to="/create-estudiante">Crear Estudiante</Link></li>
      </ul>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  );
}
