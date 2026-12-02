import Joi from "joi";

export const loginValidator = Joi.object({
  email: Joi.string().email().optional(),
  matricula: Joi.string().max(30).optional(),
  senha: Joi.string().required()
}).or("email", "matricula");

export const registerValidator = Joi.object({
  nome: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().max(255).required(),
  matricula: Joi.string().trim().min(1).max(30).required(),
  senha: Joi.string().min(6).required()
});

export const academicValidator = Joi.object({
  nome: Joi.string().trim().min(2).max(150).required(),
  ano_ingresso: Joi.number().integer().min(1900).max(2200).optional()
});

export const vinculoValidator = Joi.object({
  disciplina_id: Joi.number().integer().positive().required(),
  professor_id: Joi.number().integer().positive().required(),
  turma_id: Joi.number().integer().positive().required()
});

export const periodoValidator = Joi.object({
  nome: Joi.string().trim().min(2).max(50).required(),
  data_inicio: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  data_fim: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required()
});

export const avaliacaoValidator = Joi.object({
  vinculo_id: Joi.number().integer().positive().required(),
  periodo_id: Joi.number().integer().positive().required(),
  notas: Joi.object({
    clareza_explicacoes: Joi.number().integer().min(1).max(5).required(),
    dominio_conteudo: Joi.number().integer().min(1).max(5).required(),
    material_atividades: Joi.number().integer().min(1).max(5).required(),
    respeito_postura: Joi.number().integer().min(1).max(5).required(),
    devolutiva_avaliacoes: Joi.number().integer().min(1).max(5).required()
  }).required(),
  comentario: Joi.string().max(500).allow("").optional()
});
