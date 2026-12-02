import "dotenv/config";
import bcrypt from "bcryptjs";
import { sequelize } from "../config/database.js";
import { Usuario, Turma, Aluno, Professor, Disciplina, Vinculo, Periodo, Avaliacao } from "../models/index.js";

await sequelize.sync({ force: false });

const nomes = ["Infraestrutura e Projeto de Redes", "Matemática", "Empreendedorismo Digital", "Programação Móvel", "Programação Web", "Física", "Língua Portuguesa", "Língua Espanhola", "História", "Sociologia", "Química", "Biologia", "Filosofia", "Geografia", "Banco de Dados I", "Estrutura de Dados"];
for (const nome of nomes) await Disciplina.findOrCreate({ where: { nome }, defaults: { nome } });

const [turma] = await Turma.findOrCreate({ where: { nome: "2A-Manhã" }, defaults: { nome: "2A-Manhã", ano_ingresso: 2026 } });
const disciplinas = await Disciplina.findAll();
for (let index = 0; index < 14; index += 1) {
  const [professor] = await Professor.findOrCreate({ where: { nome: ["Pablo Tibúrcio", "Elielson Gomes", "Murilo Corrêa", "Thiago Oliveira"][index % 4] } });
  await Vinculo.findOrCreate({ where: { disciplina_id: disciplinas[index].id, professor_id: professor.id, turma_id: turma.id } });
}

const nomesAlunos = [
  "Lucas Mendes", "Mariana Alves", "João Pedro", "Ana Clara", "Rafael Souza",
  "Beatriz Lima", "Gabriel Santos", "Camila Rocha", "Thiago Costa", "Juliana Ferreira",
  "Pedro Henrique", "Larissa Martins"
];

for (let index = 1; index <= 12; index += 1) {
  const matricula = `202600${String(index).padStart(3, "0")}`;
  const nome = nomesAlunos[index - 1];
  const email = `${nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, ".")}@availa.edu`;
  const [usuario] = await Usuario.findOrCreate({
    where: { email },
    defaults: { nome, email, senha_hash: await bcrypt.hash("aluno123", 10), perfil: "aluno" }
  });
  await Aluno.findOrCreate({
    where: { matricula },
    defaults: { matricula, turma_id: turma.id, usuario_id: usuario.id }
  });
  const aluno = await Aluno.findOne({ where: { matricula } });
  if (aluno && !aluno.usuario_id) {
    aluno.usuario_id = usuario.id;
    await aluno.save();
  }
}

const coordenadorEmail = "coordenador@availa.edu";
const [coordenador] = await Usuario.findOrCreate({
  where: { email: coordenadorEmail },
  defaults: { nome: "Coordenador", email: coordenadorEmail, senha_hash: await bcrypt.hash("coordenador123", 10), perfil: "coordenador" }
});

const periodos = [
  ["1º bimestre", "2026-02-01", "2026-03-31"],
  ["2º bimestre", "2026-04-01", "2026-05-31"],
  ["3º bimestre", "2026-06-01", "2026-12-31"],
  ["4º bimestre", "2026-08-01", "2026-12-31"]
];
for (const [nome, inicio, fim] of periodos) await Periodo.findOrCreate({ where: { nome }, defaults: { nome, data_inicio: inicio, data_fim: fim, aberto: nome === "3º bimestre" } });
await Periodo.update({ aberto: false }, { where: { nome: "1º bimestre" } });
await Periodo.update({ aberto: false }, { where: { nome: "2º bimestre" } });
await Periodo.update({ aberto: false }, { where: { nome: "4º bimestre" } });
await Periodo.update({ aberto: true }, { where: { nome: "3º bimestre" } });
await Periodo.update({ data_inicio: "2026-06-01", data_fim: "2026-12-31" }, { where: { nome: "3º bimestre" } });

const periodoAtivo = await Periodo.findOne({ where: { nome: "3º bimestre" } });
const vinculosAtivos = await Vinculo.findAll({ include: [{ model: Turma, as: "turma" }], order: [["id", "ASC"]], limit: 14 });
const alunosAtivos = await Aluno.findAll({ order: [["id", "ASC"]], limit: 12 });
for (let vinculoIndex = 0; vinculoIndex < 2; vinculoIndex += 1) {
  const quantidade = vinculoIndex === 0 ? 12 : 8;
  for (let alunoIndex = 0; alunoIndex < quantidade; alunoIndex += 1) {
    await Avaliacao.findOrCreate({
      where: { aluno_id: alunosAtivos[alunoIndex].id, vinculo_id: vinculosAtivos[vinculoIndex].id, periodo_id: periodoAtivo.id },
      defaults: {
        aluno_id: alunosAtivos[alunoIndex].id,
        vinculo_id: vinculosAtivos[vinculoIndex].id,
        periodo_id: periodoAtivo.id,
        nota_1: vinculoIndex === 0 ? 5 : 4,
        nota_2: vinculoIndex === 0 ? 5 : 4,
        nota_3: vinculoIndex === 0 ? 4 : 4,
        nota_4: vinculoIndex === 0 ? 5 : 4,
        nota_5: vinculoIndex === 0 ? 4 : 4,
        comentario: vinculoIndex === 0 && alunoIndex < 3
          ? [
              "As aulas são claras e o conteúdo é sempre bem explicado.",
              "Gostei das atividades práticas e da disponibilidade para tirar dúvidas.",
              "O professor demonstra domínio do assunto e organiza muito bem as aulas."
            ][alunoIndex]
          : vinculoIndex === 1 && alunoIndex < 2
            ? ["As explicações poderiam incluir mais exemplos práticos.", "Gostaria de receber um retorno mais rápido nas atividades."][alunoIndex]
            : null
      }
    });
  }
}

console.log(`Seed concluído. Coordenador: ${coordenadorEmail} / coordenador123`);
await sequelize.close();
