import React, { useState } from "react";
import api from "../api";

export default function CreateColegio() {
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/colegios", { nombre, direccion, email, password });
      alert("Colegio creado: " + JSON.stringify(res.data.colegio));
      setNombre(""); setDireccion(""); setEmail(""); setPassword("");
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || "Error creando colegio");
    }
  };

  return (
    <div>
      <h3>Crear Colegio</h3>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <input placeholder="Dirección" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Crear Colegio</button>
      </form>
    </div>
  );
}
