
-- Sistema de Avaliação de Disciplinas
-- PostgreSQL: execute em um banco vazio; este script cria as tabelas, não o banco.

BEGIN;

CREATE TABLE usuarios (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL,
    perfil VARCHAR(20) NOT NULL
        CHECK (perfil IN ('aluno', 'coordenador'))
);

CREATE TABLE turmas (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE alunos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id INTEGER NOT NULL UNIQUE
        REFERENCES usuarios(id) ON DELETE RESTRICT,
    turma_id INTEGER NOT NULL
        REFERENCES turmas(id) ON DELETE RESTRICT
);

CREATE TABLE professores (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(150) NOT NULL
);

CREATE TABLE disciplinas (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(150) NOT NULL
);

CREATE TABLE vinculos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    disciplina_id INTEGER NOT NULL
        REFERENCES disciplinas(id) ON DELETE RESTRICT,
    professor_id INTEGER NOT NULL
        REFERENCES professores(id) ON DELETE RESTRICT,
    turma_id INTEGER NOT NULL
        REFERENCES turmas(id) ON DELETE RESTRICT,
    CONSTRAINT uq_vinculos_disciplina_professor_turma
        UNIQUE (disciplina_id, professor_id, turma_id)
);

CREATE TABLE periodos (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE,
    aberto BOOLEAN NOT NULL DEFAULT FALSE,
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    CONSTRAINT ck_periodos_intervalo CHECK (data_fim >= data_inicio)
);

-- No máximo um período aberto, inclusive diante de operações simultâneas.
CREATE UNIQUE INDEX uq_periodo_unico_aberto
    ON periodos (aberto)
    WHERE aberto = TRUE;

CREATE TABLE avaliacoes (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    aluno_id INTEGER NOT NULL
        REFERENCES alunos(id) ON DELETE RESTRICT,
    vinculo_id INTEGER NOT NULL
        REFERENCES vinculos(id) ON DELETE RESTRICT,
    periodo_id INTEGER NOT NULL
        REFERENCES periodos(id) ON DELETE RESTRICT,
    nota_1 SMALLINT NOT NULL CHECK (nota_1 BETWEEN 1 AND 5),
    nota_2 SMALLINT NOT NULL CHECK (nota_2 BETWEEN 1 AND 5),
    nota_3 SMALLINT NOT NULL CHECK (nota_3 BETWEEN 1 AND 5),
    nota_4 SMALLINT NOT NULL CHECK (nota_4 BETWEEN 1 AND 5),
    nota_5 SMALLINT NOT NULL CHECK (nota_5 BETWEEN 1 AND 5),
    comentario VARCHAR(500),
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_avaliacao_aluno_vinculo_periodo
        UNIQUE (aluno_id, vinculo_id, periodo_id)
);

CREATE INDEX idx_alunos_turma_id ON alunos (turma_id);
CREATE INDEX idx_vinculos_turma_id ON vinculos (turma_id);
CREATE INDEX idx_avaliacoes_vinculo_periodo ON avaliacoes (vinculo_id, periodo_id);
CREATE INDEX idx_avaliacoes_periodo_id ON avaliacoes (periodo_id);

COMMIT;
