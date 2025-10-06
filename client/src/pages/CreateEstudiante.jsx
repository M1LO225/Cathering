import React, { useEffect, useState } from "react";
import api from "../api";

export default function CreateEstudiante() {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saldo, setSaldo] = useState(0);
  const [alergias, setAlergias] = useState("");
  const [colegio, setColegio] = useState(null);
  const [cafeteria, setCafeteria] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/colegios/mine");
        if (res.data?.colegio) {
          setColegio(res.data.colegio);
          const cId = res.data.colegio.id;
          const cafes = await api.get(`/cafeterias?colegioId=${cId}`);
          setCafeteria(cafes.data.cafeterias?.[0] || null);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nombre,
        apellido,
        email,
        password,
        saldo: Number(saldo),
        alergias,
        cafeteriaId: cafeteria?.id || null
      };
      const res = await api.post("/estudiantes", payload);
      alert("Estudiante creado: " + JSON.stringify(res.data.estudiante));
      setNombre(""); setApellido(""); setEmail(""); setPassword(""); setSaldo(0); setAlergias("");
    } catch (err) {
      alert(err.response?.data?.error || "Error creando estudiante");
    }
  };

  return (
    <div>
      <h3>Crear Estudiante</h3>
      {colegio ? <div>Colegio: <strong>{colegio.nombre}</strong></div> : <div>No autenticado como colegio</div>}
      <div>Cafetería asignada: {cafeteria ? cafeteria.nombre : "No hay cafetería"}</div>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, maxWidth: 480, marginTop: 8 }}>
        <input placeholder="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <input placeholder="Apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input placeholder="Saldo inicial" value={saldo} onChange={(e) => setSaldo(e.target.value)} />
        <input placeholder="Alergias (coma-separado)" value={alergias} onChange={(e) => setAlergias(e.target.value)} />
        <button type="submit">Crear Estudiante</button>
      </form>
    </div>
  );
}
