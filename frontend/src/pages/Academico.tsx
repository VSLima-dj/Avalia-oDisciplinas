import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

type Recurso = { id: number; nome: string; ano_ingresso?: number };
type Vinculo = { id: number; disciplina: Recurso; professor: Recurso; turma: Recurso };
type Aba = "turmas" | "disciplinas" | "professores" | "vinculos";

export default function Academico() {
  const navigate = useNavigate();
  const [aba, setAba] = useState<Aba>("turmas");
  const [nome, setNome] = useState("");
  const [anoIngresso, setAnoIngresso] = useState(String(new Date().getFullYear()));
  const [itens, setItens] = useState<Array<Recurso | Vinculo>>([]);
  const [turmas, setTurmas] = useState<Recurso[]>([]);
  const [disciplinas, setDisciplinas] = useState<Recurso[]>([]);
  const [professores, setProfessores] = useState<Recurso[]>([]);
  const [formVinculo, setFormVinculo] = useState({ turma_id: "", disciplina_id: "", professor_id: "" });
  const [erro, setErro] = useState("");

  async function carregar() {
    setErro("");
    const [turmaDados, disciplinaDados, professorDados, vinculoDados] = await Promise.all([
      api<Recurso[]>("/turmas"), api<Recurso[]>("/disciplinas"), api<Recurso[]>("/professores"), api<Vinculo[]>("/vinculos")
    ]);
    setTurmas(turmaDados); setDisciplinas(disciplinaDados); setProfessores(professorDados);
    setItens({ turmas: turmaDados, disciplinas: disciplinaDados, professores: professorDados, vinculos: vinculoDados }[aba]);
  }

  useEffect(() => { carregar().catch((error) => setErro(error.message)); }, [aba]);

  async function salvar(event: FormEvent) {
    event.preventDefault();
    try {
      if (aba === "vinculos") {
        await api("/vinculos", { method: "POST", body: JSON.stringify({
          turma_id: Number(formVinculo.turma_id), disciplina_id: Number(formVinculo.disciplina_id), professor_id: Number(formVinculo.professor_id)
        }) });
      } else if (nome.trim()) {
        await api(`/${aba}`, {
          method: "POST",
          body: JSON.stringify(aba === "turmas"
            ? { nome: nome.trim(), ano_ingresso: Number(anoIngresso) }
            : { nome: nome.trim() })
        });
      }
      setNome("");
      setAnoIngresso(String(new Date().getFullYear()));
      setFormVinculo({ turma_id: "", disciplina_id: "", professor_id: "" });
      await carregar();
    } catch (error) { setErro(error instanceof Error ? error.message : "Não foi possível salvar."); }
  }

  async function remover(item: Recurso | Vinculo) {
    const descricao = "nome" in item ? item.nome : `${(item as Vinculo).disciplina.nome} · ${(item as Vinculo).professor.nome} · ${(item as Vinculo).turma.nome}`;
    if (!window.confirm(`Remover "${descricao}"? Os dados relacionados também serão removidos.`)) return;
    try {
      await api(`/${aba}/${item.id}`, { method: "DELETE" });
      await carregar();
    } catch (error) { setErro(error instanceof Error ? error.message : "Não foi possível remover."); }
  }

  return (
    <main className="coordinator-page">
      <nav className="tabs">
        <button onClick={() => navigate("/coordenacao/periodos")}>Períodos</button>
        <button className="active" onClick={() => navigate("/coordenacao/academico")}>Estrutura acadêmica</button>
        <button onClick={() => navigate("/coordenacao/resultados")}>Resultados</button>
      </nav>
      <section className="content-wrap">
        <h1>Gestão da estrutura acadêmica</h1>
        <p className="subtitle">Cadastre turmas, disciplinas, professores e seus vínculos.</p>
        <div className="academic-layout">
          <aside className="academic-menu">
            {(["turmas", "disciplinas", "professores", "vinculos"] as Aba[]).map((item) => (
              <button key={item} className={aba === item ? "active" : ""} onClick={() => setAba(item)}>
                {{ turmas: "Turmas", disciplinas: "Disciplinas", professores: "Professores", vinculos: "Vínculos" }[item]}
              </button>
            ))}
          </aside>
          <div className="academic-content">
            {erro && <p className="form-error">{erro}</p>}
            <form className="academic-form" onSubmit={salvar}>
              {aba === "vinculos" ? <>
                <select value={formVinculo.turma_id} onChange={(e) => setFormVinculo({ ...formVinculo, turma_id: e.target.value })} required><option value="">Selecione a turma</option>{turmas.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select>
                <select value={formVinculo.disciplina_id} onChange={(e) => setFormVinculo({ ...formVinculo, disciplina_id: e.target.value })} required><option value="">Selecione a disciplina</option>{disciplinas.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select>
                <select value={formVinculo.professor_id} onChange={(e) => setFormVinculo({ ...formVinculo, professor_id: e.target.value })} required><option value="">Selecione o professor</option>{professores.map((item) => <option value={item.id} key={item.id}>{item.nome}</option>)}</select>
              </> : <>
                <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder={`Nome da ${aba === "turmas" ? "turma" : aba === "disciplinas" ? "disciplina" : "professor"}`} required />
                {aba === "turmas" && <input type="number" min="1900" max="2200" value={anoIngresso} onChange={(e) => setAnoIngresso(e.target.value)} placeholder="Ano de ingresso" required />}
              </>}
              <button className="primary" type="submit">Cadastrar</button>
            </form>
            <div className="academic-list">
              {itens.map((item) => <div className="academic-row" key={item.id}>
                <strong>
                  {"nome" in item
                    ? `${item.nome}${aba === "turmas" && item.ano_ingresso ? ` · ingresso ${item.ano_ingresso}` : ""}`
                    : `${(item as Vinculo).disciplina.nome} · ${(item as Vinculo).professor.nome} · ${(item as Vinculo).turma.nome}`}
                </strong>
                <button type="button" className="remove-button" onClick={() => remover(item)}>Remover</button>
              </div>)}
              {!itens.length && <p>Nenhum registro cadastrado.</p>}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
