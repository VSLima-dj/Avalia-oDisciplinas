import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Resultado } from "../types";

type Recurso = { id: number; nome: string };
type Filtros = { turma_id: string; disciplina_id: string; professor_id: string; periodo_id: string };

export default function Resultados() {
  const [dados, setDados] = useState<Resultado[]>([]);
  const [erro, setErro] = useState("");
  const [turmas, setTurmas] = useState<Recurso[]>([]);
  const [disciplinas, setDisciplinas] = useState<Recurso[]>([]);
  const [professores, setProfessores] = useState<Recurso[]>([]);
  const [periodos, setPeriodos] = useState<Array<Recurso & { aberto: boolean }>>([]);
  const [filtros, setFiltros] = useState<Filtros>({ turma_id: "", disciplina_id: "", professor_id: "", periodo_id: "" });
  const navigate = useNavigate();
  async function carregar(f = filtros) {
    setErro("");
    const params = new URLSearchParams();
    Object.entries(f).forEach(([key, value]) => { if (value) params.set(key, value); });
    try { setDados(await api<Resultado[]>(`/resultados${params.size ? `?${params}` : ""}`)); }
    catch (error) { setErro(error instanceof Error ? error.message : "Não foi possível consultar os resultados."); }
  }
  useEffect(() => {
    Promise.all([
      api<Recurso[]>("/turmas"), api<Recurso[]>("/disciplinas"), api<Recurso[]>("/professores"), api<Array<Recurso & { aberto: boolean }>>("/periodos")
    ]).then(([turmasDados, disciplinasDados, professoresDados, periodosDados]) => {
      setTurmas(turmasDados); setDisciplinas(disciplinasDados); setProfessores(professoresDados); setPeriodos(periodosDados);
    }).catch((error) => setErro(error.message));
    carregar();
  }, []);
  return (
    <main className="coordinator-page">
      <nav className="tabs"><button onClick={() => navigate("/coordenacao/periodos")}>Períodos</button><button onClick={() => navigate("/coordenacao/academico")}>Estrutura acadêmica</button><button className="active" onClick={() => navigate("/coordenacao/resultados")}>Resultados</button></nav>
      <section className="content-wrap"><h1>Resultados consolidados</h1><div className="filters">
        <label>Turma<select value={filtros.turma_id} onChange={(e) => setFiltros({ ...filtros, turma_id: e.target.value })}><option value="">Todas as turmas</option>{turmas.map((item) => <option value={item.id} key={item.id}>{item.nome}{(item as Recurso & { ano_ingresso?: number }).ano_ingresso ? ` · ${ (item as Recurso & { ano_ingresso?: number }).ano_ingresso }` : ""}</option>)}</select></label>
        <label>Disciplina<select value={filtros.disciplina_id} onChange={(e) => setFiltros({ ...filtros, disciplina_id: e.target.value })}><option value="">Todas as disciplinas</option>{disciplinas.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select></label>
        <label>Professor<select value={filtros.professor_id} onChange={(e) => setFiltros({ ...filtros, professor_id: e.target.value })}><option value="">Todos os professores</option>{professores.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select></label>
        <label>Período<select value={filtros.periodo_id} onChange={(e) => setFiltros({ ...filtros, periodo_id: e.target.value })}><option value="">Todos os períodos</option>{periodos.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select></label>
        <button className="primary" onClick={() => carregar(filtros)}>Aplicar filtros</button>
      </div>
        {erro && <p className="form-error">{erro}</p>}
        <div className="results-card"><div className="results-title"><div><h2>Médias e ranking</h2><p>Resultados consolidados conforme os filtros selecionados</p></div><small>Dados anonimizados</small></div>
          <div className="results-table"><div className="result-row header"><strong>Ranking</strong><strong>Disciplina / Professor</strong><strong>Turma</strong><strong>Avaliações</strong><strong>Média geral</strong></div>
            {dados.map((item, index) => <div className="result-row" key={item.disciplina_id}><strong>{index === 0 ? "1º" : index === 1 ? "2º" : `${index + 1}º`}</strong><div><strong>{item.disciplina}</strong><small>{item.professor}</small></div><div><strong>{item.turma}</strong><small>Ingresso {item.ano_ingresso}</small></div><strong>{item.total_avaliacoes}</strong><strong>{item.media_geral ? `${item.media_geral.toFixed(1).replace(".", ",")} /5` : "Amostra insuficiente"}</strong></div>)}
          </div>
        </div>
        <div className="comments"><h2>Comentários anônimos</h2><p>Comentários dos grupos com pelo menos cinco avaliações, do mais recente para o mais antigo.</p><div className="comment-grid">{dados.filter((item) => item.situacao === "disponivel").flatMap((item) => item.comentarios).sort((a, b) => new Date(b.criado_em || 0).getTime() - new Date(a.criado_em || 0).getTime()).map((item, index) => <article key={`${item.disciplina}-${item.professor}-${index}`}><strong>{item.disciplina} · {item.professor}</strong><small>{item.turma} · ingresso {item.ano_ingresso}</small><p>{item.comentario}</p></article>)}</div></div>
      </section>
    </main>
  );
}
