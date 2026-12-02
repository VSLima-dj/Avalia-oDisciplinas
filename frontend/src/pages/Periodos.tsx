import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Periodo } from "../types";

export default function Periodos() {
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const navigate = useNavigate();
  async function carregar() { setPeriodos(await api<Periodo[]>("/periodos")); }
  useEffect(() => { carregar().catch(() => setPeriodos([])); }, []);
  async function alterar(periodo: Periodo) {
    if (!confirm(`${periodo.aberto ? "Encerrar" : "Abrir"} o período ${periodo.nome}?`)) return;
    await api<Periodo>(`/periodos/${periodo.id}/${periodo.aberto ? "encerrar" : "abrir"}`, { method: "PATCH" });
    await carregar();
  }
  return (
    <main className="coordinator-page">
      <nav className="tabs"><button className="active" onClick={() => navigate("/coordenacao/periodos")}>Períodos</button><button onClick={() => navigate("/coordenacao/academico")}>Estrutura acadêmica</button><button onClick={() => navigate("/coordenacao/resultados")}>Resultados</button></nav>
      <section className="content-wrap"><h1>Gestão de períodos de avaliação</h1><p className="subtitle">Abra, reabra ou encerre os períodos para controlar o envio das avaliações.</p>
        <div className="table-card"><div className="table-title"><h2>Períodos de avaliação</h2><p>O status indica se os estudantes podem enviar suas avaliações.</p></div>
          <div className="period-table"><div className="period-row header"><strong>Período</strong><strong>Status</strong><strong>Início</strong><strong>Ação</strong></div>
            {periodos.map((periodo) => <div className="period-row" key={periodo.id}><strong>{periodo.nome}</strong><span className={`status-pill ${periodo.aberto ? "open" : "closed"}`}>● {periodo.aberto ? "Aberto" : "Encerrado"}</span><span>{new Date(`${periodo.data_inicio}T12:00:00`).toLocaleDateString("pt-BR")}</span><button className={periodo.aberto ? "secondary" : "primary"} onClick={() => alterar(periodo)}>{periodo.aberto ? "Encerrar" : "Abrir"}</button></div>)}
          </div>
        </div>
      </section>
    </main>
  );
}
