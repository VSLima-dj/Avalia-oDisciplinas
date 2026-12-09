import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { Op } from "sequelize";
import { sequelize } from "./config/database.js";
import {
  Usuario, Turma, Aluno, Professor, Disciplina, Vinculo, Periodo, Avaliacao
} from "./models/index.js";
import { authMiddleware, roleMiddleware } from "./middlewares/auth.js";
import { errorMiddleware } from "./middlewares/error.js";
import { validate } from "./middlewares/validate.js";
import { loginValidator, registerValidator, academicValidator, vinculoValidator, periodoValidator, avaliacaoValidator } from "./validators/index.js";

const app = express();
const vercelPreviewOriginPattern = /^https:\/\/avalia-o-disciplinas2-[a-z0-9-]+-jo-jo-7073\.vercel\.app$/;
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    const allowed = new Set([
      process.env.FRONTEND_URL || "http://localhost:5173",
      "http://localhost:5173",
      "http://127.0.0.1:5173"
    ]);
    let isLocalNetworkOrigin = false;
    if (origin) {
      try {
        const url = new URL(origin);
        isLocalNetworkOrigin = process.env.NODE_ENV !== "production"
          && url.protocol === "http:"
          && /^https?:/.test(url.protocol)
          && url.port === "5173";
      } catch {
        isLocalNetworkOrigin = false;
      }
    }
    const isVercelPreviewOrigin = origin && vercelPreviewOriginPattern.test(origin);
    callback(null, !origin || allowed.has(origin) || isLocalNetworkOrigin || isVercelPreviewOrigin);
  },
  credentials: true
}));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
const ok = (res, dados, status = 200) => res.status(status).json({ sucesso: true, dados });
const fail = (status, code, message) => Object.assign(new Error(message), { status, code });

app.get("/api/health", (req, res) => ok(res, { status: "ok" }));

app.post("/api/auth/register", loginLimit, validate(registerValidator), async (req, res, next) => {
  try {
    const { nome, email, senha, matricula } = req.body;
    if (!nome || !email || !senha || !matricula) throw fail(400, "DADOS_INVALIDOS", "Nome, e-mail, senha e matrícula são obrigatórios.");
    if (senha.length < 6) throw fail(422, "SENHA_INVALIDA", "A senha deve ter pelo menos 6 caracteres.");
    const aluno = await Aluno.findOne({ where: { matricula }, include: [{ model: Turma, as: "turma" }] });
    if (!aluno) throw fail(404, "MATRICULA_NAO_ENCONTRADA", "Não existe um registro acadêmico para esta matrícula.");
    if (aluno.usuario_id) throw fail(409, "CONTA_EXISTENTE", "Esta matrícula já possui uma conta vinculada.");
    if (await Usuario.findOne({ where: { email } })) throw fail(409, "EMAIL_EXISTENTE", "Este e-mail já está cadastrado.");
    const usuario = await Usuario.create({ nome, email, senha_hash: await bcrypt.hash(senha, 10), perfil: "aluno" });
    aluno.usuario_id = usuario.id;
    await aluno.save();
    ok(res, { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil }, 201);
  } catch (error) { next(error); }
});

app.post("/api/auth/login", loginLimit, validate(loginValidator), async (req, res, next) => {
  try {
    const { email, matricula, senha } = req.body;
    if ((!email && !matricula) || !senha) throw fail(400, "DADOS_INVALIDOS", "Matrícula/e-mail e senha são obrigatórios.");
    let usuario = null;
    if (matricula) {
      const aluno = await Aluno.findOne({ where: { matricula: String(matricula).trim() }, include: [{ model: Usuario, as: "usuario" }] });
      usuario = aluno?.usuario || null;
    } else {
      usuario = await Usuario.findOne({ where: { email } });
    }
    if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) throw fail(401, "CREDENCIAIS_INVALIDAS", "E-mail ou senha inválidos.");
    const token = jwt.sign({ sub: usuario.id, perfil: usuario.perfil }, process.env.JWT_SECRET || "development-secret-change-me", { expiresIn: process.env.JWT_EXPIRES_IN || "8h" });
    res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", maxAge: 8 * 60 * 60 * 1000 });
    ok(res, { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil });
  } catch (error) { next(error); }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token");
  ok(res, { mensagem: "Logout realizado." });
});

app.get("/api/auth/me", authMiddleware, async (req, res) => {
  ok(res, { id: req.user.id, nome: req.user.nome, email: req.user.email, perfil: req.user.perfil });
});

app.get("/api/aluno/avaliacoes/disponiveis", authMiddleware, roleMiddleware("aluno"), async (req, res, next) => {
  try {
    const aluno = await Aluno.findOne({ where: { usuario_id: req.user.id } });
    if (!aluno) throw fail(404, "ALUNO_NAO_ENCONTRADO", "Registro acadêmico não encontrado.");
    const hoje = new Date().toISOString().slice(0, 10);
    const periodo = await Periodo.findOne({ where: { aberto: true, data_inicio: { [Op.lte]: hoje }, data_fim: { [Op.gte]: hoje } } });
    if (!periodo) return ok(res, []);
    const avaliadas = await Avaliacao.findAll({ where: { aluno_id: aluno.id, periodo_id: periodo.id }, attributes: ["vinculo_id"] });
    const avaliadasIds = new Set(avaliadas.map((item) => item.vinculo_id));
    const vinculos = await Vinculo.findAll({
      where: { turma_id: aluno.turma_id },
      include: [{ model: Disciplina, as: "disciplina" }, { model: Professor, as: "professor" }]
    });

    ok(res, vinculos.filter((item) => !avaliadasIds.has(item.id)).map((item) => ({
      vinculo_id: item.id,
      periodo_id: periodo.id,
      disciplina: item.disciplina.nome,
      disciplina_id: item.disciplina.id,
      professor: item.professor.nome,
      professor_id: item.professor.id
    })));
  } catch (error) { next(error); }
});

app.get("/api/aluno/disciplinas", authMiddleware, roleMiddleware("aluno"), async (req, res, next) => {
  try {
    const aluno = await Aluno.findOne({ where: { usuario_id: req.user.id } });
    if (!aluno) throw fail(404, "ALUNO_NAO_ENCONTRADO", "Registro acadêmico não encontrado.");
    const hoje = new Date().toISOString().slice(0, 10);
    const periodo = await Periodo.findOne({ where: { aberto: true, data_inicio: { [Op.lte]: hoje }, data_fim: { [Op.gte]: hoje } } });
    const vinculos = await Vinculo.findAll({
      where: { turma_id: aluno.turma_id },
      include: [{ model: Disciplina, as: "disciplina" }, { model: Professor, as: "professor" }],
      order: [["id", "ASC"]]
    });
    const respondidas = periodo ? await Avaliacao.findAll({
      where: { aluno_id: aluno.id, periodo_id: periodo.id },
      attributes: ["vinculo_id"]
    }) : [];
    const respondidasIds = new Set(respondidas.map((item) => item.vinculo_id));
    ok(res, {
      periodo: periodo ? { id: periodo.id, nome: periodo.nome } : null,
      disciplinas: vinculos.map((item) => ({
        vinculo_id: item.id,
        periodo_id: periodo?.id || null,
        disciplina: item.disciplina.nome,
        disciplina_id: item.disciplina.id,
        professor: item.professor.nome,
        professor_id: item.professor.id,
        respondida: respondidasIds.has(item.id)
      }))
    });
  } catch (error) { next(error); }
});

app.post("/api/avaliacoes", authMiddleware, roleMiddleware("aluno"), validate(avaliacaoValidator), async (req, res, next) => {
  try {
    const { vinculo_id, periodo_id, notas, comentario } = req.body;
    if (!vinculo_id || !periodo_id || !notas) throw fail(400, "DADOS_INVALIDOS", "Vínculo, período e notas são obrigatórios.");
    const keys = ["clareza_explicacoes", "dominio_conteudo", "material_atividades", "respeito_postura", "devolutiva_avaliacoes"];
    if (keys.some((key) => !Number.isInteger(notas[key]) || notas[key] < 1 || notas[key] > 5)) throw fail(422, "NOTAS_INVALIDAS", "Cada critério deve receber uma nota inteira entre 1 e 5.");
    if (comentario != null && String(comentario).length > 500) throw fail(422, "COMENTARIO_INVALIDO", "O comentário pode ter no máximo 500 caracteres.");
    const aluno = await Aluno.findOne({ where: { usuario_id: req.user.id } });
    const vinculo = await Vinculo.findByPk(vinculo_id);
    if (!vinculo) throw fail(404, "VINCULO_NAO_ENCONTRADO", "Vínculo não encontrado.");
    if (vinculo.turma_id !== aluno.turma_id) throw fail(403, "VINCULO_FORA_DA_TURMA", "Este vínculo não pertence à sua turma.");
    const periodo = await Periodo.findByPk(periodo_id);
    if (!periodo) throw fail(404, "PERIODO_NAO_ENCONTRADO", "Período não encontrado.");
    const hoje = new Date().toISOString().slice(0, 10);
    if (!periodo.aberto || hoje < periodo.data_inicio || hoje > periodo.data_fim) throw fail(409, "PERIODO_INDISPONIVEL", "O período não está aberto para recebimento de avaliações.");
    await Avaliacao.create({
      aluno_id: aluno.id, vinculo_id, periodo_id,
      nota_1: notas.clareza_explicacoes, nota_2: notas.dominio_conteudo,
      nota_3: notas.material_atividades, nota_4: notas.respeito_postura,
      nota_5: notas.devolutiva_avaliacoes, comentario: comentario || null
    });
    ok(res, { mensagem: "Avaliação enviada com sucesso." }, 201);
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") return next(fail(409, "AVALIACAO_DUPLICADA", "Esta avaliação já foi enviada."));
    next(error);
  }
});

async function academicRoute(req, res, next, model, fields) {
  try {
    if (req.method === "GET") return ok(res, await model.findAll({ order: [["nome", "ASC"]] }));
    if (req.method === "DELETE") {
      const item = await model.findByPk(req.params.id);
      if (!item) throw fail(404, "NAO_ENCONTRADO", "Registro não encontrado.");
      await sequelize.transaction(async (transaction) => {
        if (model === Turma) {
          const vinculos = await Vinculo.findAll({ where: { turma_id: item.id }, attributes: ["id"], transaction });
          const vinculoIds = vinculos.map((vinculo) => vinculo.id);
          if (vinculoIds.length) await Avaliacao.destroy({ where: { vinculo_id: vinculoIds }, transaction });
          await Vinculo.destroy({ where: { turma_id: item.id }, transaction });
          const alunos = await Aluno.findAll({ where: { turma_id: item.id }, attributes: ["usuario_id"], transaction });
          const usuarioIds = alunos.map((aluno) => aluno.usuario_id).filter(Boolean);
          await Aluno.destroy({ where: { turma_id: item.id }, transaction });
          if (usuarioIds.length) await Usuario.destroy({ where: { id: usuarioIds }, transaction });
        } else if (model === Disciplina) {
          const vinculos = await Vinculo.findAll({ where: { disciplina_id: item.id }, attributes: ["id"], transaction });
          const vinculoIds = vinculos.map((vinculo) => vinculo.id);
          if (vinculoIds.length) await Avaliacao.destroy({ where: { vinculo_id: vinculoIds }, transaction });
          await Vinculo.destroy({ where: { disciplina_id: item.id }, transaction });
        } else if (model === Professor) {
          const vinculos = await Vinculo.findAll({ where: { professor_id: item.id }, attributes: ["id"], transaction });
          const vinculoIds = vinculos.map((vinculo) => vinculo.id);
          if (vinculoIds.length) await Avaliacao.destroy({ where: { vinculo_id: vinculoIds }, transaction });
          await Vinculo.destroy({ where: { professor_id: item.id }, transaction });
        }
        await item.destroy({ transaction });
      });
      return ok(res, { mensagem: "Registro removido com sucesso." });
    }
    if (model === Turma && req.method === "POST" && !req.body.ano_ingresso) throw fail(422, "ANO_INVALIDO", "Informe o ano de ingresso da turma.");
    const item = req.method === "POST"
      ? await model.create(model === Turma ? { nome: req.body.nome, ano_ingresso: req.body.ano_ingresso } : { nome: req.body.nome })
      : await model.update(model === Turma ? { nome: req.body.nome, ano_ingresso: req.body.ano_ingresso } : { nome: req.body.nome }, { where: { id: req.params.id }, returning: true });
    if (req.method === "PATCH") {
      const found = await model.findByPk(req.params.id);
      if (!found) throw fail(404, "NAO_ENCONTRADO", "Registro não encontrado.");
      found.nome = req.body.nome;
      if (model === Turma && req.body.ano_ingresso) found.ano_ingresso = req.body.ano_ingresso;
      await found.save();
      return ok(res, found);
    }
    ok(res, item, req.method === "POST" ? 201 : 200);
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") return next(fail(409, "REGISTRO_DUPLICADO", "Já existe um registro com estes dados."));
    next(error);
  }
}

for (const [path, model] of [["disciplinas", Disciplina], ["professores", Professor], ["turmas", Turma]]) {
  app.get(`/api/${path}`, authMiddleware, roleMiddleware("coordenador"), (req, res, next) => academicRoute(req, res, next, model));
  app.post(`/api/${path}`, authMiddleware, roleMiddleware("coordenador"), validate(academicValidator), (req, res, next) => academicRoute(req, res, next, model));
  app.patch(`/api/${path}/:id`, authMiddleware, roleMiddleware("coordenador"), (req, res, next) => academicRoute(req, res, next, model));
  app.delete(`/api/${path}/:id`, authMiddleware, roleMiddleware("coordenador"), (req, res, next) => academicRoute(req, res, next, model));
}

app.get("/api/vinculos", authMiddleware, roleMiddleware("coordenador"), async (req, res, next) => {
  try {
    ok(res, await Vinculo.findAll({ include: [{ model: Disciplina, as: "disciplina" }, { model: Professor, as: "professor" }, { model: Turma, as: "turma" }] }));
  } catch (error) { next(error); }
});

app.post("/api/vinculos", authMiddleware, roleMiddleware("coordenador"), validate(vinculoValidator), async (req, res, next) => {
  try {
    const { disciplina_id, professor_id, turma_id } = req.body;
    if (!disciplina_id || !professor_id || !turma_id) throw fail(400, "DADOS_INVALIDOS", "Disciplina, professor e turma são obrigatórios.");
    for (const [model, id] of [[Disciplina, disciplina_id], [Professor, professor_id], [Turma, turma_id]]) {
      if (!await model.findByPk(id)) throw fail(404, "REGISTRO_NAO_ENCONTRADO", "Disciplina, professor ou turma não encontrado.");
    }
    const item = await Vinculo.create({ disciplina_id, professor_id, turma_id });
    ok(res, await Vinculo.findByPk(item.id, { include: [{ model: Disciplina, as: "disciplina" }, { model: Professor, as: "professor" }, { model: Turma, as: "turma" }] }), 201);
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") return next(fail(409, "VINCULO_DUPLICADO", "Este vínculo já está cadastrado."));
    next(error);
  }
});

app.delete("/api/vinculos/:id", authMiddleware, roleMiddleware("coordenador"), async (req, res, next) => {
  try {
    const vinculo = await Vinculo.findByPk(req.params.id);
    if (!vinculo) throw fail(404, "VINCULO_NAO_ENCONTRADO", "Vínculo não encontrado.");
    await sequelize.transaction(async (transaction) => {
      await Avaliacao.destroy({ where: { vinculo_id: vinculo.id }, transaction });
      await vinculo.destroy({ transaction });
    });
    ok(res, { mensagem: "Vínculo removido com sucesso." });
  } catch (error) { next(error); }
});

app.get("/api/periodos", authMiddleware, roleMiddleware("coordenador", "aluno"), async (req, res, next) => {
  try { ok(res, await Periodo.findAll({ order: [["id", "ASC"]] })); } catch (error) { next(error); }
});

app.post("/api/periodos", authMiddleware, roleMiddleware("coordenador"), validate(periodoValidator), async (req, res, next) => {
  try {
    const { nome, data_inicio, data_fim } = req.body;
    if (!nome || !data_inicio || !data_fim || data_fim < data_inicio) throw fail(422, "DATAS_INVALIDAS", "Informe datas válidas e uma data final igual ou posterior à inicial.");
    ok(res, await Periodo.create({ nome, data_inicio, data_fim, aberto: false }), 201);
  } catch (error) { next(error); }
});

async function changePeriod(req, res, next, open) {
  try {
    const periodo = await Periodo.findByPk(req.params.id);
    if (!periodo) throw fail(404, "PERIODO_NAO_ENCONTRADO", "Período não encontrado.");
    if (open) {
      if (await Periodo.findOne({ where: { aberto: true, id: { [Op.ne]: periodo.id } } })) throw fail(409, "OUTRO_PERIODO_ABERTO", "Já existe outro período aberto.");
      if (periodo.aberto) throw fail(409, "PERIODO_JA_ABERTO", "O período já está aberto.");
    } else if (!periodo.aberto) throw fail(409, "PERIODO_JA_ENCERRADO", "O período já está encerrado.");
    periodo.aberto = open;
    await periodo.save();
    ok(res, periodo);
  } catch (error) { next(error); }
}

app.patch("/api/periodos/:id/abrir", authMiddleware, roleMiddleware("coordenador"), (req, res, next) => changePeriod(req, res, next, true));
app.patch("/api/periodos/:id/encerrar", authMiddleware, roleMiddleware("coordenador"), (req, res, next) => changePeriod(req, res, next, false));
app.patch("/api/periodos/:id/reabrir", authMiddleware, roleMiddleware("coordenador"), (req, res, next) => changePeriod(req, res, next, true));

app.get("/api/resultados", authMiddleware, roleMiddleware("coordenador"), async (req, res, next) => {
  try {
    const vinculos = await Vinculo.findAll({ include: [{ model: Disciplina, as: "disciplina" }, { model: Professor, as: "professor" }, { model: Turma, as: "turma" }] });
    const periodId = req.query.periodo_id ? Number(req.query.periodo_id) : null;
    const turmaId = req.query.turma_id ? Number(req.query.turma_id) : null;
    const disciplinaId = req.query.disciplina_id ? Number(req.query.disciplina_id) : null;
    const professorId = req.query.professor_id ? Number(req.query.professor_id) : null;
    const dados = [];
    for (const vinculo of vinculos) {
      if (turmaId && vinculo.turma_id !== turmaId) continue;
      if (disciplinaId && vinculo.disciplina_id !== disciplinaId) continue;
      if (professorId && vinculo.professor_id !== professorId) continue;
      const where = { vinculo_id: vinculo.id, ...(periodId ? { periodo_id: periodId } : {}) };
      const avaliacoes = await Avaliacao.findAll({ where });
      const total = avaliacoes.length;
      let media = null;
      if (total >= 5) {
        const notas = avaliacoes.flatMap((a) => [a.nota_1, a.nota_2, a.nota_3, a.nota_4, a.nota_5]);
        media = Number((notas.reduce((sum, nota) => sum + nota, 0) / notas.length).toFixed(1));
      }
      dados.push({
        vinculo_id: vinculo.id, disciplina_id: vinculo.disciplina_id, disciplina: vinculo.disciplina.nome,
        professor_id: vinculo.professor_id, professor: vinculo.professor.nome,
        turma_id: vinculo.turma_id, turma: vinculo.turma.nome, ano_ingresso: vinculo.turma.ano_ingresso,
        total_avaliacoes: total, media_geral: media,
        situacao: total >= 5 ? "disponivel" : "amostra_insuficiente",
        comentarios: avaliacoes
          .filter((a) => a.comentario)
          .map((a) => ({
            comentario: a.comentario,
            disciplina: vinculo.disciplina.nome,
            professor: vinculo.professor.nome,
            turma: vinculo.turma.nome,
            ano_ingresso: vinculo.turma.ano_ingresso,
            criado_em: a.createdAt || a.created_at || null
          }))
          .sort((a, b) => new Date(b.criado_em || 0).getTime() - new Date(a.criado_em || 0).getTime())
      });
    }
    dados.sort((a, b) => (b.media_geral ?? -1) - (a.media_geral ?? -1));
    ok(res, dados);
  } catch (error) { next(error); }
});

app.get("/api/resultados/ranking", authMiddleware, roleMiddleware("coordenador"), async (req, res, next) => {
  req.queryClone = req.query;
  try {
    const periodId = req.query.periodo_id ? Number(req.query.periodo_id) : null;
    const turmaId = req.query.turma_id ? Number(req.query.turma_id) : null;
    const vinculos = await Vinculo.findAll({ include: [{ model: Disciplina, as: "disciplina" }] });
    const ranking = [];
    for (const vinculo of vinculos) {
      if (turmaId && vinculo.turma_id !== turmaId) continue;
      const where = { vinculo_id: vinculo.id, ...(periodId ? { periodo_id: periodId } : {}) };
      const avaliacoes = await Avaliacao.findAll({ where });
      if (avaliacoes.length < 5) continue;
      const notas = avaliacoes.flatMap((a) => [a.nota_1, a.nota_2, a.nota_3, a.nota_4, a.nota_5]);
      ranking.push({ disciplina_id: vinculo.disciplina_id, disciplina: vinculo.disciplina.nome, avaliacoes: avaliacoes.length, media: Number((notas.reduce((s, n) => s + n, 0) / notas.length).toFixed(1)) });
    }
    ranking.sort((a, b) => b.media - a.media);
    ok(res, ranking.map((item, index) => ({ ranking: index + 1, ...item })));
  } catch (error) { next(error); }
});

app.use(errorMiddleware);

export default app;
