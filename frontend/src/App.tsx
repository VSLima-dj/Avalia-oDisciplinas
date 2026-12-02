import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "./api";
import type { Usuario } from "./types";
import Login from "./pages/Login";
import Disciplinas from "./pages/Disciplinas";
import Avaliacao from "./pages/Avaliacao";
import Confirmacao from "./pages/Confirmacao";
import Periodos from "./pages/Periodos";
import Resultados from "./pages/Resultados";
import Academico from "./pages/Academico";

function Header({ usuario, logout }: { usuario: Usuario; logout: () => void }) {
  return (
    <header className="app-header">
      <div className="brand"><span className="brand-icon">🎓</span><div><strong>Availa.Edu</strong><small>UNIVERSIDADE FEDERAL</small></div></div>
      <div className="header-user"><div><strong>{usuario.nome}</strong><small>{usuario.perfil === "coordenador" ? "Coordenador" : "Aluno"}</small></div><span className="avatar">♟</span><button className="logout" onClick={logout}>↪ Sair</button></div>
    </header>
  );
}

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    api<Usuario>("/auth/me").then(setUsuario).catch(() => setUsuario(null)).finally(() => setChecking(false));
  }, []);
  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUsuario(null);
    navigate("/login");
  }
  if (checking) return <div className="loading">Carregando...</div>;
  if (!usuario) return <Routes><Route path="/login" element={<Login onLogin={setUsuario} />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>;
  const shell = usuario.perfil === "coordenador"
    ? <Routes><Route path="/coordenacao/periodos" element={<><Header usuario={usuario} logout={logout} /><Periodos /></>} /><Route path="/coordenacao/academico" element={<><Header usuario={usuario} logout={logout} /><Academico /></>} /><Route path="/coordenacao/resultados" element={<><Header usuario={usuario} logout={logout} /><Resultados /></>} /><Route path="*" element={<Navigate to="/coordenacao/periodos" replace />} /></Routes>
    : <Routes><Route path="/aluno" element={<><Header usuario={usuario} logout={logout} /><Disciplinas usuario={usuario} /></>} /><Route path="/aluno/avaliacao/:vinculoId/:periodoId" element={<><Header usuario={usuario} logout={logout} /><Avaliacao /></>} /><Route path="/aluno/confirmacao" element={<><Header usuario={usuario} logout={logout} /><Confirmacao /></>} /><Route path="*" element={<Navigate to="/aluno" replace />} /></Routes>;
  return shell;
}
