import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Usuario } from "../types";

interface DisciplinasResponse {
  periodo: { id: number; nome: string } | null;
  disciplinas: Array<{ vinculo_id: number; periodo_id: number | null; disciplina: string; professor: string; respondida: boolean }>;
}

export default function Disciplinas({ usuario }: { usuario: Usuario }) {
  void usuario;
  const [itens, setItens] = useState<DisciplinasResponse["disciplinas"]>([]);
  const [periodo, setPeriodo] = useState<DisciplinasResponse["periodo"]>(null);
  const navigate = useNavigate();
  useEffect(() => {
    api<DisciplinasResponse>("/aluno/disciplinas")
      .then((dados) => { setItens(dados.disciplinas); setPeriodo(dados.periodo); })
      .catch(() => { setItens([]); setPeriodo(null); });
  }, []);
  return (
    <main className="student-page">
      <div className="page-title-row"><div><h1>Minhas disciplinas</h1><p>Avalie seus professores de forma totalmente anônima e segura.</p></div>{periodo ? <span className="period-badge">● Período aberto · {periodo.nome}</span> : <span className="period-badge period-badge-closed">● Nenhum período aberto</span>}</div>
      <section className="discipline-grid">
        {itens.map((item) => {
          return <article className="discipline-card" key={item.vinculo_id}><h3>{item.disciplina}</h3><p>♙ {item.professor}</p>{item.respondida ? <span className="status done">✓ avaliação já enviada</span> : periodo ? <><span className="status pending">◷ Pendente de avaliação</span><button className="primary" onClick={() => navigate(`/aluno/avaliacao/${item.vinculo_id}/${item.periodo_id}`, { state: { disciplina: item.disciplina, professor: item.professor, periodo: periodo.nome } })}>Avaliar</button></> : <span className="status closed-status">Avaliações encerradas</span>}</article>;
        })}
      </section>
    </main>
  );
}
