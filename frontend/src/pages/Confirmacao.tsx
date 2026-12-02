import { useNavigate } from "react-router-dom";
export default function Confirmacao() {
  const navigate = useNavigate();
  return <main className="confirmation-page"><section className="confirmation-card"><span className="success-icon">✓</span><h1>Avaliação enviada</h1><p>Sua resposta foi registrada de forma anônima para<br /><strong>Infraestrutura e Projeto de Redes</strong><br />sua resposta está sendo enviada para a coordenação do sistema.</p><button className="secondary" onClick={() => navigate("/aluno")}>Voltar às disciplinas</button></section></main>;
}
