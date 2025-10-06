import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateColegio from "./pages/CreateColegio";
import CreateCafeteria from "./pages/CreateCafeteria";
import CreateEstudiante from "./pages/CreateEstudiante";
import PrivateRoute from "./components/PrivateRoute";

export default function App() {
  return (
    <div style={{ maxWidth: 900, margin: "20px auto", fontFamily: "Arial, sans-serif" }}>
      <header style={{ marginBottom: 20 }}>
        <nav>
          <Link to="/">Home</Link> | <Link to="/login">Login</Link> | <Link to="/dashboard">Dashboard</Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<div><h2>Catering App</h2><p>Frontend básico para gestionar colegios, cafeterías y estudiantes.</p></div>} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/create-colegio" element={<PrivateRoute><CreateColegio /></PrivateRoute>} />
        <Route path="/create-cafeteria" element={<PrivateRoute><CreateCafeteria /></PrivateRoute>} />
        <Route path="/create-estudiante" element={<PrivateRoute><CreateEstudiante /></PrivateRoute>} />
      </Routes>
    </div>
  );
}
