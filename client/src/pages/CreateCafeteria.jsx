import React, { useEffect, useState } from "react";
import api from "../api";

export default function CreateCafeteria() {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [colegio, setColegio] = useState(null);

  useEffect(() => {
    const fetchColegio = async () => {
      try {
        const res = await api.get("/colegios/mine");
        setColegio(res.data.colegio);
      } catch (err) {
        console.error(err);
      }
    };
    fetchColegio();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/cafeterias", { nombre, descripcion });
      alert("Cafetería creada: " + JSON.stringify(res.data.cafeteria));
      setNombre(""); setDescripcion("");
    } catch (err) {
      alert(err.response?.data?.error || "Error creando cafetería");
    }
  };

  return (
    <div>
      <h3>Crear Cafetería</h3>
      {colegio ? <div>Crear para colegio: <strong>{colegio.nombre}</strong></div> : <div>No autenticado como colegio</div>}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 420, marginTop: 8 }}>
        <input placeholder="Nombre de la cafetería" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <input placeholder="Descripción" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        <button type="submit">Crear Cafetería</button>
      </form>
    </div>
  );
}
