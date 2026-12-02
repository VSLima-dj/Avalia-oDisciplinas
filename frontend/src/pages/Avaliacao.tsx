import { useState, type FormEvent } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";

const criterios = ["Clareza das explicações", "Domínio do conteúdo", "Material e atividades", "Respeito e postura", "Devolutiva das avaliações"];
export default function Avaliacao() {
  const { vinculoId, periodoId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const avaliacao = (location.state as { disciplina?: string; professor?: string; periodo?: string } | null) || {};
  const [notas, setNotas] = useState<Record<string, number>>({});
  const [comentario, setComentario] = useState("");
  const [erro, setErro] = useState("");
  async function enviar(event: FormEvent) {
    event.preventDefault();
    setErro("");
    if (Object.keys(notas).length < 5) { setErro("Selecione uma nota para os cinco critérios."); return; }
    const keys = ["clareza_explicacoes", "dominio_conteudo", "material_atividades", "respeito_postura", "devolutiva_avaliacoes"];
    try {
      await api("/avaliacoes", { method: "POST", body: JSON.stringify({ vinculo_id: Number(vinculoId), periodo_id: Number(periodoId), notas: Object.fromEntries(keys.map((key, index) => [key, notas[criterios[index]]])), comentario }) });
      navigate("/aluno/confirmacao");
    } catch (error) { setErro(error instanceof Error ? error.message : "Não foi possível enviar."); }
  }
  return (
    <main className="evaluation-page">
      <button className="back" onClick={() => navigate("/aluno")}>← Voltar para disciplinas</button>
      <h1>{avaliacao.disciplina || "Disciplina"}</h1><p className="subtitle">{avaliacao.professor ? `Prof. ${avaliacao.professor}` : "Professor"}{avaliacao.periodo ? ` · ${avaliacao.periodo}` : ""}</p>
      {erro && <p className="form-error">{erro}</p>}
      <form className="evaluation-layout" onSubmit={enviar}>
        <section className="criteria-card">{criterios.map((criterio) => <div className="criterion" key={criterio}><strong>{criterio}</strong><div className="rating">{[1,2,3,4,5].map((nota) => <button type="button" className={notas[criterio] === nota ? "selected" : ""} onClick={() => setNotas({ ...notas, [criterio]: nota })} key={nota}>{nota}</button>)}</div></div>)}</section>
        <aside><div className="comment-card"><div className="comment-head"><strong>Comentário (opcional)</strong><small>{comentario.length}/500</small></div><textarea maxLength={500} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Deixe um feedback construtivo para o professor..." /><button className="primary" type="submit">Enviar avaliação</button></div><p className="privacy">◆ Sua identidade não será revelada. O relatório de respostas consolidadas só é enviado ao coordenador do sistema.</p></aside>
      </form>
    </main>
  );
}
