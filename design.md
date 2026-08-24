# Design — Sistema de Avaliação de Disciplinas

## 1. Visão Geral

O sistema será desenvolvido com uma arquitetura cliente-servidor,
separando a aplicação em Front-end e Back-end.

O Front-end será responsável pela interface e interação com os usuários,
enquanto o Back-end ficará responsável pelo processamento das informações,
validações e regras de negócio.

A comunicação entre as duas partes será realizada por meio de uma API REST,
utilizando HTTP e dados no formato JSON.

O sistema terá dois tipos principais de usuários:

- Aluno;
- Coordenador.

O aluno utilizará o sistema para realizar as avaliações das disciplinas e
professores de sua turma.

O coordenador utilizará o sistema para administrar os períodos de avaliação,
gerenciar a estrutura acadêmica e consultar os resultados consolidados.

---

## 1.1. Arquitetura do Sistema

Define a estrutura cliente-servidor utilizada pelo sistema e a divisão das
responsabilidades entre suas diferentes partes.

---

## 1.2. Front-end

Responsável pela interface visual e pela interação dos usuários com o
sistema.

### 1.2.1 Tecnologia

Será utilizado React Native com Expo para o desenvolvimento da aplicação,
com Expo Router para organização e navegação entre as telas.

### 1.2.2 Responsabilidades

- Exibir as informações do sistema;
- Permitir o preenchimento das avaliações;
- Exibir resultados;
- Permitir a interação do coordenador;
- Enviar e receber dados do Back-end;
- Realizar validações básicas de entrada.

---

## 1.3. Interface do Aluno

Responsável por permitir que o aluno visualize suas disciplinas e realize
suas avaliações.

### Principais funções

- Visualizar disciplinas;
- Selecionar disciplina e professor;
- Preencher os cinco critérios;
- Adicionar comentário opcional;
- Enviar avaliação;
- Receber confirmação do envio.

---

## 1.4. Interface do Coordenador

Responsável por disponibilizar as funções administrativas e a visualização
dos resultados.

### Principais funções

- Gerenciar disciplinas;
- Gerenciar professores;
- Gerenciar turmas;
- Vincular disciplinas, professores e turmas;
- Abrir e fechar períodos;
- Consultar resultados;
- Utilizar filtros;
- Visualizar médias;
- Visualizar ranking.

---

## 1.5. Back-end

Responsável pelo processamento das informações, aplicação das regras de
negócio e comunicação com o Banco de Dados.

### 1.6 Tecnologia

Será utilizado JavaScript com Node.js para o desenvolvimento do servidor.

### 1.6.1 Responsabilidades

- Receber requisições;
- Validar dados;
- Aplicar regras de negócio;
- Controlar períodos de avaliação;
- Impedir avaliações duplicadas;
- Controlar permissões;
- Registrar avaliações;
- Calcular médias;
- Processar o ranking;
- Retornar respostas ao Front-end.

---

## 1.7 Regras de Negócio no Back-end

Responsável por garantir que as regras definidas no `requirements.md`
sejam respeitadas durante o funcionamento do sistema.

### Principais regras

- Impedir avaliações duplicadas;
- Verificar se o período está aberto;
- Validar notas entre 1 e 5;
- Limitar comentários a 500 caracteres;
- Permitir avaliação somente das disciplinas da turma do aluno;
- Garantir o anonimato na exibição;
- Exibir médias somente com pelo menos cinco avaliações.

---

## 1.8. Comunicação entre Front-end e Back-end

Responsável pela troca de informações entre a aplicação e o servidor.

Será utilizada uma API REST com HTTP e dados no formato JSON.

### Fluxo

```text
Usuário
   ↓
Front-end
   ↓
Requisição HTTP
   ↓
Back-end
   ↓
Validação e processamento
   ↓
Resposta JSON
   ↓
Front-end

## 2. API REST

A API será responsável pela comunicação entre o Front-end e o Back-end,
utilizando o padrão REST, HTTP e JSON.

### 2.1 Recursos da API

A API terá os seguintes recursos principais:

- `/api/alunos`
- `/api/professores`
- `/api/disciplinas`
- `/api/turmas`
- `/api/vinculos`
- `/api/periodos`
- `/api/avaliacoes`
- `/api/resultados`

### 13.2. Professores

Responsável pelo cadastro e consulta dos professores.

```text
GET   /api/professores
POST  /api/professores
GET   /api/professores/:id



# 3. Arquitetura do Sistema

A arquitetura será baseada no modelo cliente-servidor.

A aplicação será dividida em três partes principais:

- Front-end;
- Back-end;
- Banco de Dados.

```text
┌─────────────────────────────────────────┐
│                FRONT-END                │
│                                         │
│          React Native + Expo            │
│              Expo Router                │
│                                         │
│      ┌──────────┐     ┌────────────┐    │
│      │  Aluno   │     │ Coordenador│    │
│      └──────────┘     └────────────┘    │
└───────────────────┬─────────────────────┘
                    │
                HTTP / JSON
                    │
                    ▼
┌─────────────────────────────────────────┐
│                 BACK-END                │
│                                         │
│            JavaScript + Node.js         │
│                                         │
│  ┌──────────┐ ┌─────────┐ ┌─────────┐   │
│  │Validação │ │ Regras  │ │Processa.│   │
│  │          │ │ negócio │ │resultados│  │
│  └──────────┘ └─────────┘ └─────────┘   │
└───────────────────┬─────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│              BANCO DE DADOS             │
│                                         │
│   Armazenamento das informações do      │
│   sistema                               │
└─────────────────────────────────────────┘


-refinar oque e onde deve ser cadastrado: ex: professor, disciplina, etc...
-implementar a API