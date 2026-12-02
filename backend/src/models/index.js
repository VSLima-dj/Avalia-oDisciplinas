import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const Usuario = sequelize.define("Usuario", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  senha_hash: { type: DataTypes.TEXT, allowNull: false },
  perfil: { type: DataTypes.ENUM("aluno", "coordenador"), allowNull: false }
}, { tableName: "usuarios", underscored: true });

export const Turma = sequelize.define("Turma", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  ano_ingresso: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: new Date().getFullYear() }
}, { tableName: "turmas", underscored: true });

export const Aluno = sequelize.define("Aluno", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  matricula: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  usuario_id: { type: DataTypes.INTEGER, allowNull: true, unique: true },
  turma_id: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: "alunos", underscored: true });

export const Professor = sequelize.define("Professor", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(150), allowNull: false }
}, { tableName: "professores", underscored: true });

export const Disciplina = sequelize.define("Disciplina", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(150), allowNull: false }
}, { tableName: "disciplinas", underscored: true });

export const Vinculo = sequelize.define("Vinculo", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  disciplina_id: { type: DataTypes.INTEGER, allowNull: false },
  professor_id: { type: DataTypes.INTEGER, allowNull: false },
  turma_id: { type: DataTypes.INTEGER, allowNull: false }
}, { tableName: "vinculos", underscored: true, indexes: [{ unique: true, fields: ["disciplina_id", "professor_id", "turma_id"] }] });

export const Periodo = sequelize.define("Periodo", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  aberto: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  data_inicio: { type: DataTypes.DATEONLY, allowNull: false },
  data_fim: { type: DataTypes.DATEONLY, allowNull: false }
}, { tableName: "periodos", underscored: true });

export const Avaliacao = sequelize.define("Avaliacao", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  aluno_id: { type: DataTypes.INTEGER, allowNull: false },
  vinculo_id: { type: DataTypes.INTEGER, allowNull: false },
  periodo_id: { type: DataTypes.INTEGER, allowNull: false },
  nota_1: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
  nota_2: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
  nota_3: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
  nota_4: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
  nota_5: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
  comentario: { type: DataTypes.STRING(500), allowNull: true }
}, { tableName: "avaliacoes", underscored: true, indexes: [{ unique: true, fields: ["aluno_id", "vinculo_id", "periodo_id"] }] });

Usuario.hasOne(Aluno, { foreignKey: "usuario_id", as: "aluno" });
Aluno.belongsTo(Usuario, { foreignKey: "usuario_id", as: "usuario" });
Turma.hasMany(Aluno, { foreignKey: "turma_id", as: "alunos" });
Aluno.belongsTo(Turma, { foreignKey: "turma_id", as: "turma" });
Disciplina.hasMany(Vinculo, { foreignKey: "disciplina_id" });
Professor.hasMany(Vinculo, { foreignKey: "professor_id" });
Turma.hasMany(Vinculo, { foreignKey: "turma_id" });
Vinculo.belongsTo(Disciplina, { foreignKey: "disciplina_id", as: "disciplina" });
Vinculo.belongsTo(Professor, { foreignKey: "professor_id", as: "professor" });
Vinculo.belongsTo(Turma, { foreignKey: "turma_id", as: "turma" });
Avaliacao.belongsTo(Aluno, { foreignKey: "aluno_id", as: "aluno" });
Avaliacao.belongsTo(Vinculo, { foreignKey: "vinculo_id", as: "vinculo" });
Avaliacao.belongsTo(Periodo, { foreignKey: "periodo_id", as: "periodo" });

