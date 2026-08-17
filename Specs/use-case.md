# Casos de Uso — Sistema de Avaliação de Disciplinas

## Atores

### Aluno
Responde às avaliações das disciplinas e professores da sua turma.

### Coordenador
Gerencia os períodos e a estrutura das avaliações e consulta seus resultados.

---

## CU01 — Responder avaliação

**Ator:** Aluno

**Objetivo:** Avaliar uma disciplina e seu professor.

**Fluxo:**
1. Acessa uma avaliação disponível.
2. Atribui notas aos critérios.
3. Adiciona um comentário opcional.
4. Envia a avaliação.
5. O sistema valida e registra a resposta.

---

## CU02 — Gerenciar período de avaliação

**Ator:** Coordenador

**Objetivo:** Controlar quando os alunos podem responder às avaliações.

**Fluxo:**
1. Acessa o período.
2. Abre ou encerra a avaliação.
3. O sistema libera ou bloqueia os formulários para os alunos.

---

## CU03 — Gerenciar estrutura

**Ator:** Coordenador

**Objetivo:** Organizar disciplinas, professores e turmas.

**Fluxo:**
1. Acessa o gerenciamento.
2. Cadastra disciplinas, professores e turmas.
3. Realiza os vínculos entre eles.
4. O sistema registra as informações.

---

## CU04 — Consultar resultados

**Ator:** Coordenador

**Objetivo:** Analisar os resultados das avaliações.

**Fluxo:**
1. Acessa os resultados.
2. Seleciona os filtros desejados.
3. O sistema apresenta médias e resultados consolidados.
4. O sistema mantém as respostas anônimas.

---

## CU05 — Visualizar ranking

**Ator:** Coordenador

**Objetivo:** Visualizar as disciplinas mais bem avaliadas.

**Fluxo:**
1. Acessa o ranking.
2. O sistema calcula as médias válidas.
3. O sistema apresenta as disciplinas ordenadas pelos resultados.