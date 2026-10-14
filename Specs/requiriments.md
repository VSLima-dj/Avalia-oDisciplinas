# Requirements — Sistema de Avaliação de Disciplinas

## 1. Objetivo

Permitir que os alunos avaliem disciplinas e professores ao final de cada
bimestre de forma anônima, substituindo a avaliação em papel e permitindo
que a coordenação visualize os resultados de forma consolidada.

---

## 2. Usuários

### Aluno
- Visualiza as disciplinas e professores da sua turma.
- Responde às avaliações disponíveis.
- Atribui notas aos critérios.
- Adiciona comentário opcional.

### Coordenador
- Gerencia disciplinas, professores e turmas.
- Controla os períodos de avaliação.
- Consulta e filtra resultados.
- Visualiza médias e ranking.

---

# 3. Requisitos Funcionais

### RF01 — Visualizar disciplinas e professores

O sistema deve permitir que o aluno visualize as disciplinas e os professores
vinculados à sua turma.

### RF02 — Responder avaliação

O sistema deve permitir que o aluno avalie uma disciplina e o professor responsável por ela, desde que esse vínculo pertença à sua turma e exista um período de avaliação aberto.

### RF03 — Registrar avaliação

O sistema deve permitir que o aluno atribua notas de 1 a 5 aos cinco critérios fixos de avaliação, apresentados em uma única tela, e adicione um comentário opcional de até 500 caracteres.

### RF04 — Impedir avaliações duplicadas

o sistema deve impedir que um aluno envie mais de uma avaliação para a mesma combinação de disciplina, professor e turma durante o mesmo período.

### RF05 — Controlar período de avaliação

O sistema deve permitir que o coordenador abra e encerre os períodos de
avaliaçã. Com mecanismos de estabelecimento de datas e horários, o sistema deve liberar ou bloquear os formulários de avaliação para os alunos, aceitando respostas somente durante o período aberto.

### RF06 — Gerenciar estrutura

O sistema deve permitir que o coordenador cadastre disciplinas, professores e
turmas e estabeleça os vínculos entre eles.

### RF07 — Consultar resultados

O sistema deve permitir que o coordenador consulte os resultados consolidados
das avaliações.

### RF08 — Filtrar resultados

O sistema deve permitir que o coordenador filtre os resultados por disciplina,
professor e período e turma.

### RF09 — Exibir médias

O sistema deve apresentar as médias das avaliações somente quando houver pelo menos cinco avaliações válidas para o resultado consultado. Abaixo desse limite, deve informar que a amostra é insuficiente.

### RF10 — Preservar anonimato

O sistema deve apresentar os resultados sem associá-los à identidade dos
alunos, de maneira que apenas a coordenação possa visualizar as respostas individuais, caso necessário.

### RF11 — Gerenciar acesso

O sistema deve restringir as funcionalidades administrativas aos usuários
autorizados como coordenadores.

### RF12 — Exibir ranking

O sistema deve apresentar um ranking das disciplinas mais bem avaliadas,
considerando somente resultados válidos.

---

# 4. Requisitos Não Funcionais

### RNF01 — Usabilidade

O sistema deve possuir uma interface simples e intuitiva.

### RNF02 — Responsividade

O sistema deve funcionar adequadamente em diferentes tamanhos de tela.

### RNF03 — Desempenho

O sistema deve processar as operações em tempo adequado, evitando esperas
desnecessárias.

### RNF04 — Segurança

O sistema deve impedir o acesso não autorizado às funcionalidades
administrativas.

### RNF05 — Privacidade

O sistema deve preservar o anonimato dos alunos na apresentação dos
resultados.

### RNF06 — Integridade

O sistema deve garantir que as avaliações registradas sejam armazenadas
corretamente.

---

# 5. Regras de Negócio

### RN01 — Avaliação anônima

A identidade do aluno não deve ser apresentada junto à avaliação.

### RN02 — Uma avaliação por período

Cada aluno pode avaliar uma combinação de disciplina e professor mais de uma
vez por período.

### RN03 — Avaliação sem edição

A avaliação não pode ser alterada após o envio.

### RN04 — Período aberto

O aluno somente pode enviar avaliações durante um período aberto.

### RN05 — Amostra mínima

A média somente deve ser exibida quando houver pelo menos cinco avaliações.

### RN06 — Amostra insuficiente

Com menos de cinco avaliações, o sistema deve apresentar "Amostra
insuficiente".

### RN07 — Comentário

O comentário é opcional e possui limite de 500 caracteres.

### RN08 — Notas

Cada critério deve receber uma nota entre 1 e 5.

### RN09 — Disciplinas avaliáveis

O aluno somente pode avaliar disciplinas vinculadas à sua turma.

### RN10 — Critérios fixos

A avaliação deve utilizar somente os cinco critérios definidos pelo sistema.

---

## 6. Critérios de Avaliação

1. Clareza das explicações
2. Domínio do conteúdo
3. Material e atividades
4. Respeito e postura
5. Devolutiva das avaliações

---

## 7. Períodos

- 1º bimestre
- 2º bimestre
- 3º bimestre
- 4º bimestre

---

## 8. Fora do Escopo

- Critérios ou perguntas personalizáveis.
- Análise automática de sentimentos.
- Moderação automática de comentários.
- Comparação histórica entre bimestres ou anos.
- Direito de resposta dos professores.