export type Perfil = "aluno" | "coordenador";
export interface Usuario { id: number; nome: string; email: string; perfil: Perfil }
export interface Disponivel { vinculo_id: number; periodo_id: number; disciplina: string; disciplina_id: number; professor: string; professor_id: number }
export interface Periodo { id: number; nome: string; aberto: boolean; data_inicio: string; data_fim: string }
export interface Resultado {
  disciplina_id: number; disciplina: string; professor: string; turma: string; ano_ingresso: number;
  total_avaliacoes: number; media_geral: number | null; situacao: string; comentarios: {
    comentario: string; disciplina: string; professor: string; turma: string; ano_ingresso: number; criado_em: string | null
  }[];
}
