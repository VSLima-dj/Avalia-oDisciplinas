# Design.md — Sistema de Avaliação de Disciplinas

| **Versão**     | 2.0                      |
| -------------- | ------------------------ |
| **Data**       | 31/08/2026                |
| **Baseado em** | `requirements.md`        |

## Overview

O Sistema de Avaliação de Disciplinas é uma aplicação que substitui processos manuais de avaliação de professores e disciplinas por um fluxo digital, permitindo que alunos avaliem as disciplinas e professores de sua turma e que coordenadores administrem períodos de avaliação, a estrutura acadêmica (disciplinas, professores, turmas e seus vínculos) e consultem resultados consolidados.

A arquitetura segue o padrão **cliente-servidor**, com um Front-end em **React  + Expo** (Expo Router) responsável pela interface e pelas validações básicas de entrada, uma **API REST em JavaScript/Node.js** concentrando toda a lógica de negócio, validação e controle de permissões, e um **Banco de Dados** responsável pela persistência das informações. O sistema lida com regras fortemente ligadas à integridade dos dados — impedir avaliações duplicadas, restringir a avaliação às disciplinas da turma do aluno, controlar a abertura/fechamento de períodos e garantir o anonimato na exibição dos resultados — o que orienta as principais decisões de arquitetura abaixo.
 
### Decisões de Design Principais

- **Regras de negócio centralizadas no Back-end, nunca só na UI**: a validação de notas (1 a 5), o limite de 500 caracteres em comentários, a checagem de período aberto e a restrição de avaliação às disciplinas da turma do aluno são verificadas em toda requisição à API, não apenas ocultando opções na interface. Uma tentativa de avaliação fora dessas regras é rejeitada pela API mesmo que a requisição seja manipulada diretamente.

- **Prevenção de avaliação duplicada garantida na camada de persistência**: a combinação aluno + vínculo (disciplina + professor + turma) + período é única, evitando que um aluno avalie a mesma disciplina/professor mais de uma vez dentro do mesmo período — sem depender apenas de checagem no cliente.

- **Anonimato por desenho, não por ocultação**: a tabela avaliacoes armazenará o identificador do aluno para impedir envios duplicados. Entretanto, as rotas de consulta de resultados não deverão retornar identificadores ou dados pessoais dos alunos, e os comentários serão apresentados sem associação à identidade do autor. As médias só serão exibidas quando houver pelo menos cinco avaliações válidas no grupo consultado. O sistema deverá reduzir o risco de identificação indireta por meio dos filtros e comentários, sem prometer anonimato absoluto caso o próprio comentário revele a identidade do autor.

- **Médias calculadas sob demanda, com piso mínimo de amostra**: os resultados (médias e ranking) são calculados via consulta agregada no momento da consulta pelo coordenador, exibindo a média apenas quando houver ao menos cinco avaliações registradas para o vínculo consultado — sem necessidade de pré-computação, já que a consulta de resultados não ocorre sob alta carga.

- **Período de avaliação como controlador central do fluxo**: toda submissão de avaliação depende da existência de um período global aberto e de a data atual estar dentro do intervalo permitido. A turma e a disciplina não determinam a abertura do período; elas são verificadas por meio do vínculo acadêmico associado ao aluno. Abrir, encerrar ou reabrir períodos é uma ação exclusiva do coordenador. O sistema permitirá apenas um período aberto por vez, com proteção no banco de dados contra operações simultâneas.

- **Interface mobile-first**: como o uso principal do aluno ocorre no celular (preenchimento de avaliação) e o do coordenador pode ocorrer tanto em tablet quanto em desktop (administração e consulta de resultados), o Front-end é construído em React Native + Expo, com foco em usabilidade mobile e boa legibilidade também em telas maiores.

- **Regra de abertura e encerramento dos períodos**: o sistema permitirá apenas um período de avaliação aberto por vez. A abertura e o encerramento serão realizados exclusivamente pelo coordenador. Enquanto um período estiver aberto e dentro das datas permitidas, os alunos poderão avaliar os vínculos pertencentes às suas respectivas turmas. A API deverá validar o estado do período e as datas no momento do envio, impedindo novas avaliações quando o período estiver fechado ou fora do prazo. A regra de apenas um período aberto deverá ser protegida contra operações simultâneas.

## Architecture

```mermaid
graph TD
    subgraph "Cliente (React Native + Expo)"
        A[App] --> B[Componentes UI por Perfil]
        A --> C[Custom Hooks]
        C --> D[Cliente HTTP]
    end

    subgraph "Backend"
        D --> E[API REST - Node.js]
        E --> F[Camada de Validação e Permissões]
        F --> G[Camada de Regras de Negócio]
        G --> H[Banco de Dados]
    end

    B --> I[Expo Router]
    I --> J[Navegação por perfil: Aluno / Coordenador]
    I --> K[TelaDisciplinas]
    I --> L[FormAvaliacao]
    I --> M[PainelCoordenador]
    I --> N[GestaoAcademica]
    I --> O[ResultadosConsolidados]

    C --> P[useDisciplinas]
    C --> Q[useAvaliacao]
    C --> R[usePeriodos]
    C --> S[useResultados]
    C --> T[useAuth]
```

### Fluxo de Dados — Envio de Avaliação (Aluno)

```mermaid
sequenceDiagram
    participant Aluno
    participant App as Front-end (React Native)
    participant API as API REST
    participant DB as Banco de Dados

    Aluno->>App: Seleciona disciplina/professor da turma
    Aluno->>App: Preenche os 5 critérios e comentário opcional
    App->>API: POST /api/avaliacoes { vinculoId, notas[], comentario }
    API->>API: Verifica se período está aberto para a turma/disciplina
    API->>DB: Verifica se já existe avaliação do aluno para o vínculo no período
    alt período fechado
        API-->>App: 400 - período de avaliação encerrado
    else avaliação já existente
        API-->>App: 409 - avaliação já realizada
    else notas fora do intervalo 1-5 ou comentário > 500 caracteres
        API-->>App: 400 - dados inválidos
    else avaliação válida
        API->>DB: INSERT avaliacao (sem exposição pública do vínculo com o aluno)
        DB-->>API: Confirmação
        API-->>App: 201 Created
    end
    App-->>Aluno: Confirmação de envio
```

### Fluxo de Dados — Consulta de Resultados (Coordenador)

```mermaid
sequenceDiagram
    participant Coord as Coordenador
    participant App as Front-end
    participant API as API REST
    participant DB as Banco de Dados

    Coord->>App: Aplica filtros (turma, disciplina, professor, período)
    App->>API: GET /api/resultados?filtros
    API->>DB: Agrega avaliações do vínculo filtrado
    DB-->>API: Contagem e soma de notas
    alt menos de 5 avaliações no vínculo
        API-->>App: 200 - média oculta (amostra insuficiente)
    else 5 ou mais avaliações
        API->>API: Calcula média e posição no ranking
        API-->>App: 200 - média, ranking e comentários anônimos
    end
    App-->>Coord: Exibe resultados consolidados
```

### Camadas da aplicação

| Camada             | Responsabilidade                                                                       | Tecnologia                       |
| ------------------ | ---------------------------------------------------------------------------------------- | --------------------------------- |
| Apresentação        | Renderização de telas, navegação condicional por perfil                                | React Native + Expo, Expo Router  |
| Lógica de Estado    | Estado local, formulário de avaliação, filtros de consulta                             | React Hooks (useState, useEffect) |
| Autenticação        | Login e identificação de perfil (Aluno / Coordenador)                                  | Autenticação via API              |
| Serviço de Dados    | Comunicação com a API REST                                                             | Cliente HTTP (fetch/axios)        |
| Validação e Permissões | Checagem de perfil, de período aberto e de pertencimento à turma em cada requisição | Middleware da API (Node.js)       |
| Regras de Negócio   | Prevenção de duplicidade, cálculo de médias, anonimato, ranking                        | Camada de serviço da API          |
| Persistência        | Armazenamento de alunos, professores, disciplinas, turmas, vínculos e avaliações       | Banco de Dados                    |



### Árvore de Componentes

```
App
├── Header
│   ├── Logo do sistema
│   └── UsuarioMenu (nome, perfil, logout)
├── Rotas (Expo Router)
│   ├── /login
│   │   └── LoginForm
│   ├── /aluno (perfil: Aluno)
│   │   ├── TelaDisciplinas (disciplinas da turma do aluno)
│   │   └── FormAvaliacao
│   │       ├── CriteriosAvaliacao (5 critérios)
│   │       ├── ComentarioOpcional (máx. 500 caracteres)
│   │       └── ConfirmacaoEnvio
│   └── /coordenacao (perfil: Coordenador)
│       ├── GestaoAcademica
│       │   ├── CadastroDisciplina
│       │   ├── CadastroProfessor
│       │   └── CadastroTurma
│       │  
│       ├── GestaoPeriodos (abrir/fechar período)
│       └── ResultadosConsolidados
│           ├── FiltroResultados (turma, disciplina, professor, período)
│           ├── MediasPorDisciplina
│           └── Ranking
└── Componentes Compartilhados
    ├── PeriodoStatusBadge
    ├── CriterioInput (nota de 1 a 5)
    └── EstadoVazio
```



### Tela de gestão de períodos

**Objetivo:** permitir que o coordenador controle a abertura, o encerramento e a reabertura dos períodos de avaliação.

**Componentes:**
- `CabecalhoPeriodos`: apresenta o título e a descrição da tela.
- `TabelaPeriodos`: lista os períodos de avaliação, suas datas, seu status e as ações disponíveis.
- `IndicadorStatusPeriodo`: diferencia visualmente os períodos abertos e encerrados.
- `BotaoAbrirPeriodo`: permite abrir um período encerrado.
- `BotaoEncerrarPeriodo`: permite encerrar um período aberto.
- `BotaoReabrirPeriodo`: permite reabrir um período encerrado, conforme as regras do sistema.

A interface deve solicitar confirmação antes de alterar o status de um período. A API deve validar as permissões do coordenador e o status atualizado deve ser refletido na tela. A abertura e o encerramento devem respeitar as datas e as regras definidas para o período.

### Custom Hooks

```typescript
function useDisciplinas(turmaId: string) {
  // Retorna: { disciplinas, isLoading, error }
}

function useAvaliacao() {
  // Retorna: { enviarAvaliacao, isLoading, error }
}

function usePeriodos() {
  // Retorna: {
  //   periodos,
  //   abrirPeriodo,
  //   fecharPeriodo,
  //   reabrirPeriodo,
  //   isLoading,
  //   error
  // }

}

function useResultados(filtros: {
  turmaId?: string;
  disciplinaId?: string;
  professorId?: string;
  periodoId?: string;
}) {
  // Retorna: { resultados, isLoading, error }
}

function useAuth() {
  // Retorna: { usuario, login, logout, isAuthenticated }
}
```

## Data Models

### Estrutura do Banco de Dados

```
banco_de_dados/
├── usuarios
│   ├── id, nome, email, senha_hash, perfil (aluno | coordenador)
├── turmas
│   ├── id, nome (UNIQUE)
├── alunos
│   ├── id, usuario_id (FK → usuarios), turma_id (FK → turmas)
├── professores
│   ├── id, nome
├── disciplinas
│   ├── id, nome
├── vinculos
│   ├── id, disciplina_id (FK → disciplinas), professor_id (FK → professores), turma_id (FK → turmas)
│   └── chave única (disciplina_id, professor_id, turma_id)
├── periodos
│   ├── id, nome, aberto (bool), data_inicio, data_fim
└── avaliacoes
    ├── id, aluno_id (FK → alunos), vinculo_id (FK → vinculos), periodo_id (FK → periodos)
    ├── nota_1..nota_5 (1 a 5), comentario (máx. 500 caracteres), criado_em
    └── chave única (aluno_id, vinculo_id, periodo_id) — impede avaliação duplicada
```

```mermaid
erDiagram
    USUARIOS ||--o{ ALUNOS : "é"
    TURMAS ||--o{ ALUNOS : agrupa
    TURMAS ||--o{ VINCULOS : possui
    DISCIPLINAS ||--o{ VINCULOS : compõe
    PROFESSORES ||--o{ VINCULOS : leciona
    VINCULOS ||--o{ AVALIACOES : recebe
    PERIODOS ||--o{ AVALIACOES : contem
    ALUNOS ||--o{ AVALIACOES : registra
```

**Observação sobre anonimato:** embora `avaliacoes.aluno_id` seja persistido para viabilizar a checagem de duplicidade (chave única `aluno_id + vinculo_id + periodo_id`), nenhuma rota de consulta de resultados retorna esse campo — a agregação e a listagem de comentários são feitas sem vínculo com a identidade do aluno, garantindo o anonimato exigido pelas regras de negócio.

## Correctness Properties

### Property 1

Um aluno nunca deve conseguir registrar mais de uma avaliação para o mesmo vínculo (disciplina + professor + turma) dentro do mesmo período, independentemente da via de acesso (UI ou requisição direta à API).

### Property 2

Uma avaliação só pode ser registrada se (a) o período estiver aberto para a turma/disciplina no momento da submissão e (b) o vínculo avaliado pertencer à turma do aluno autenticado.

### Property 3

A média de um vínculo nunca deve ser exibida ao coordenador com menos de cinco avaliações registradas, e nenhuma consulta de resultados deve expor a identidade do aluno associado a uma avaliação ou comentário.

## Error Handling

| Cenário                                                          | Ação                                              | Feedback ao Usuário                                              |
| ------------------------------------------------------------------ | -------------------------------------------------- | -------------------------------------------------------------------- |
| Aluno tenta avaliar disciplina/professor de outra turma           | Bloquear via middleware (403)                      | "Você só pode avaliar disciplinas da sua turma."                     |
| Aluno tenta enviar avaliação com período fechado                  | Bloquear submissão (400)                           | "O período de avaliação para esta disciplina está encerrado."        |
| Aluno tenta avaliar o mesmo vínculo mais de uma vez no período    | Bloquear (409)                                     | "Você já avaliou esta disciplina/professor neste período."           |
| Nota fora do intervalo de 1 a 5                                    | Bloquear submissão (400)                           | "As notas devem estar entre 1 e 5."                                  |
| Comentário acima de 500 caracteres                                 | Bloquear submissão (400)                           | "O comentário deve ter no máximo 500 caracteres."                    |
| Coordenador consulta resultado com menos de 5 avaliações           | Ocultar média, exibir apenas contagem              | "Ainda não há avaliações suficientes para exibir a média."           |
| Falha de conexão ao enviar avaliação                                | Manter dados preenchidos, oferecer nova tentativa  | "Não foi possível enviar a avaliação. Tente novamente."              |
| Nenhum resultado para os filtros aplicados                         | Exibir estado vazio                                | "Não há resultados para os critérios selecionados."                  |

## Testing Strategy

- **Testes Baseados em Propriedades**: uso de testes baseados em propriedades para validar a exibição de médias apenas com amostra mínima de cinco avaliações (Property 3) e a impossibilidade de duplicidade (Property 1) em diversas combinações de aluno, vínculo e período.
- **Testes Unitários**: validação da camada de validação de notas (1-5), limite de 500 caracteres em comentários e checagem de período aberto.
- **Testes de Integração**: cobertura do fluxo completo de avaliação — envio, tentativa de reenvio duplicado (deve falhar) e consulta de resultados pelo coordenador, validando que o anonimato é preservado nas respostas da API.
- **Testes de Autorização**: casos específicos para os perfis Aluno e Coordenador tentando acessar rotas e turmas fora de seu escopo, garantindo retorno `403` consistente na API, não apenas na UI.

## API

## API — Rotas, permissões e contratos

A API será desenvolvida com Node.js e Express, seguindo o modelo REST. A comunicação entre o aplicativo e o servidor utilizará JSON. Cada rota deverá validar os dados recebidos, a autenticação, as permissões do usuário e as regras de negócio correspondentes.

### 1. Padrão de respostas

As respostas de sucesso seguirão este formato:

```json
{
  "sucesso": true,
  "dados": {}
}
```

As respostas de erro seguirão este formato:

```json
{
  "sucesso": false,
  "erro": {
    "codigo": "CODIGO_DO_ERRO",
    "mensagem": "Descrição do problema."
  }
}
```

Códigos HTTP utilizados:

- `200 OK`: operação concluída.
- `201 Created`: registro criado.
- `400 Bad Request`: requisição malformada ou com campos obrigatórios ausentes.
- `401 Unauthorized`: usuário não autenticado ou credenciais inválidas.
- `403 Forbidden`: usuário sem permissão para a operação.
- `404 Not Found`: recurso não encontrado.
- `409 Conflict`: conflito com uma regra do sistema, como avaliação duplicada.
- `422 Unprocessable Content`: dados recebidos, mas inválidos para a operação.
- `500 Internal Server Error`: erro inesperado no servidor.

### 2. Autenticação

#### POST `/api/auth/login`

**Objetivo:** autenticar o usuário e permitir o acesso às funcionalidades de seu perfil.

**Permissão:** acesso público.

**Entrada:**

```json
{
  "email": "usuario@exemplo.com",
  "senha": "senha_informada"
}
```

**Sucesso (`200`):** retorna os dados básicos do usuário autenticado, incluindo identificador, nome e perfil (`aluno` ou `coordenador`), além do mecanismo de autenticação definido para o sistema.

**Erros:** `400` para dados ausentes ou malformados; `401` para credenciais inválidas.

#### GET `/api/auth/me`

**Objetivo:** consultar os dados básicos do usuário autenticado.

**Permissão:** usuário autenticado.

**Sucesso (`200`):** retorna identificador, nome e perfil.

**Erros:** `401` se não houver autenticação válida.

### 3. Rotas do aluno

#### GET `/api/aluno/avaliacoes/disponiveis`

**Objetivo:** listar as disciplinas e os professores que o aluno pode avaliar.

**Permissão:** aluno autenticado.

**Regras:**
- Consultar os vínculos associados à turma do aluno autenticado.
- Considerar somente o período de avaliação que estiver aberto e dentro das datas permitidas.
- Excluir os vínculos que o aluno já avaliou naquele período.
- Não permitir que o aplicativo escolha outra turma para consultar avaliações.

**Sucesso (`200`):** retorna os itens disponíveis para avaliação. Se não houver período aberto ou avaliações disponíveis, retorna uma lista vazia.

**Erros:** `401` para usuário não autenticado; `403` para usuário sem perfil de aluno.

#### POST `/api/avaliacoes`

**Objetivo:** registrar uma avaliação de disciplina e professor.

**Permissão:** aluno autenticado.

**Entrada:**

```json
{
  "vinculo_id": 7,
  "periodo_id": 2,
  "notas": {
    "clareza_explicacoes": 5,
    "dominio_conteudo": 4,
    "material_atividades": 5,
    "respeito_postura": 5,
    "devolutiva_avaliacoes": 4
  },
  "comentario": "As explicações foram claras."
}
```

**Regras de validação:**
- As cinco notas são obrigatórias, inteiras e devem estar entre 1 e 5.
- O comentário é opcional e pode ter até 500 caracteres.
- O período deve existir, estar aberto e estar dentro do intervalo permitido.
- O vínculo deve pertencer à turma do aluno autenticado.
- O aluno não pode avaliar o mesmo vínculo mais de uma vez no mesmo período.
- O identificador do aluno deve ser obtido da autenticação, e não aceito como fonte de identidade no corpo da requisição.
- A restrição de unicidade `(aluno_id, vinculo_id, periodo_id)` no banco deve impedir duplicidade mesmo em envios simultâneos.

**Sucesso (`201`):**

```json
{
  "sucesso": true,
  "dados": {
    "mensagem": "Avaliação enviada com sucesso."
  }
}
```

**Erros:** `400` para estrutura inválida; `401` para usuário não autenticado; `403` para vínculo fora da turma do aluno; `404` para período ou vínculo inexistente; `409` para avaliação duplicada ou período indisponível; `422` para notas ou comentário inválidos.

### 4. Rotas de períodos

Os períodos representam os bimestres de avaliação. Neste planejamento, a abertura é global: o coordenador abre ou encerra um período para o sistema, e a API verifica seu status e suas datas ao receber cada avaliação. A turma e a disciplina são verificadas por meio do vínculo acadêmico.

#### GET `/api/periodos`

**Objetivo:** listar os períodos cadastrados, suas datas e seus status.

**Permissão:** coordenador autenticado.

**Sucesso (`200`):** retorna a lista de períodos.

**Erros:** `401` para usuário não autenticado; `403` para usuário que não seja coordenador.

#### POST `/api/periodos`

**Objetivo:** cadastrar um período de avaliação.

**Permissão:** coordenador autenticado.

**Entrada:**

```json
{
  "nome": "2º Bimestre",
  "data_inicio": "2026-05-01",
  "data_fim": "2026-07-15"
}
```

**Regras:** exigir nome e datas válidas; a data final não pode ser anterior à inicial. O período será criado fechado por padrão.

**Sucesso (`201`):** retorna os dados do período criado.

**Erros:** `400` para dados malformados; `409` para duplicidade conforme as regras de cadastro; `422` para datas inválidas.

#### PATCH `/api/periodos/:id/abrir`

**Objetivo:** abrir um período para receber avaliações.

**Permissão:** coordenador autenticado.

**Regras:** o período deve existir, estar fechado e respeitar as datas configuradas. Não poderá haver mais de um período aberto simultaneamente, caso essa regra seja mantida no sistema.

**Sucesso (`200`):** retorna o período atualizado.

**Erros:** `404` se o período não existir; `409` se o período não puder ser aberto naquele momento.

#### PATCH `/api/periodos/:id/encerrar`

**Objetivo:** encerrar um período de avaliação.

**Permissão:** coordenador autenticado.

**Regras:** após o encerramento, novas avaliações para esse período serão recusadas.

**Sucesso (`200`):** retorna o período atualizado com status fechado.

**Erros:** `404` se o período não existir; `409` se a operação entrar em conflito com o estado atual.

#### PATCH `/api/periodos/:id/reabrir`

**Objetivo:** reabrir um período anteriormente encerrado.

**Permissão:** coordenador autenticado.

**Regras:** o período deve existir e respeitar as regras de datas e de abertura definidas para o sistema.

**Sucesso (`200`):** retorna o período atualizado com status aberto.

**Erros:** `404` se o período não existir; `409` se a reabertura não for permitida.

### 5. Rotas de gestão acadêmica

As rotas desta seção correspondem às funcionalidades de cadastro de disciplinas, professores e turmas presentes na área de coordenação. A tabela `vinculos` continua necessária para relacionar esses registros, mesmo sem uma tela exclusiva para sua administração.

#### GET `/api/disciplinas`

**Objetivo:** listar disciplinas cadastradas.

**Permissão:** coordenador autenticado.

**Sucesso (`200`):** retorna as disciplinas disponíveis para gestão.

#### POST `/api/disciplinas`

**Objetivo:** cadastrar uma disciplina.

**Permissão:** coordenador autenticado.

**Entrada:** dados necessários para identificar a disciplina, incluindo nome.

**Sucesso (`201`):** retorna a disciplina criada.

**Erros:** `400` para dados inválidos; `409` para duplicidade conforme as regras de cadastro.

#### PATCH `/api/disciplinas/:id`

**Objetivo:** editar os dados de uma disciplina existente.

**Permissão:** coordenador autenticado.

**Entrada:** campos que podem ser atualizados, conforme o modelo de disciplina.

**Sucesso (`200`):** retorna a disciplina atualizada.

**Erros:** `400` para dados inválidos; `404` se a disciplina não existir; `409` para conflito com as regras de cadastro.

#### GET `/api/professores`

**Objetivo:** listar professores cadastrados.

**Permissão:** coordenador autenticado.

**Sucesso (`200`):** retorna os dados necessários para a gestão acadêmica.

#### POST `/api/professores`

**Objetivo:** cadastrar um professor.

**Permissão:** coordenador autenticado.

**Entrada:** dados cadastrais definidos pelo modelo de professor.

**Sucesso (`201`):** retorna o professor criado.

**Erros:** `400` para dados inválidos; `409` para duplicidade conforme as regras de cadastro.

#### PATCH `/api/professores/:id`

**Objetivo:** editar os dados de um professor existente.

**Permissão:** coordenador autenticado.

**Entrada:** campos que podem ser atualizados, conforme o modelo de professor.

**Sucesso (`200`):** retorna o professor atualizado.

**Erros:** `400` para dados inválidos; `404` se o professor não existir; `409` para conflito com as regras de cadastro.

#### GET `/api/turmas`

**Objetivo:** listar turmas cadastradas.

**Permissão:** coordenador autenticado.

**Sucesso (`200`):** retorna as turmas disponíveis para gestão.

#### POST `/api/turmas`

**Objetivo:** cadastrar uma turma.

**Permissão:** coordenador autenticado.

**Entrada:** dados necessários para identificar a turma, incluindo nome ou código, conforme o modelo adotado.

**Sucesso (`201`):** retorna a turma criada.

**Erros:** `400` para dados inválidos; `409` para duplicidade conforme as regras de cadastro.

#### PATCH `/api/turmas/:id`

**Objetivo:** editar os dados de uma turma existente.

**Permissão:** coordenador autenticado.

**Entrada:** campos que podem ser atualizados, conforme o modelo de turma.

**Sucesso (`200`):** retorna a turma atualizada.

**Erros:** `400` para dados inválidos; `404` se a turma não existir; `409` para conflito com as regras de cadastro.

#### GET `/api/vinculos`

**Objetivo:** consultar as associações existentes entre disciplinas, professores e turmas.

**Permissão:** coordenador autenticado.

**Sucesso (`200`):** retorna os vínculos cadastrados com os dados necessários para a gestão e a consulta de resultados.

#### POST `/api/vinculos`

**Objetivo:** criar uma associação entre disciplina, professor e turma.

**Permissão:** coordenador autenticado.

**Entrada:**

```json
{
  "disciplina_id": 3,
  "professor_id": 8,
  "turma_id": 2
}
```

**Regras:** os três registros devem existir e a combinação não pode estar duplicada.

**Sucesso (`201`):** retorna o vínculo criado.

**Erros:** `400` para dados inválidos; `404` se algum registro relacionado não existir; `409` se o vínculo já estiver cadastrado.

### 6. Rotas de resultados consolidados

#### GET `/api/resultados`

**Objetivo:** consultar os resultados consolidados das avaliações, com filtros opcionais.

**Permissão:** coordenador autenticado.

**Parâmetros opcionais:**
- `periodo_id`: período de avaliação.
- `turma_id`: turma.
- `disciplina_id`: disciplina.
- `professor_id`: professor.

**Exemplo:**

`GET /api/resultados?periodo_id=2&turma_id=3&disciplina_id=5`

**Regras:**
- Aplicar os filtros informados à consulta.
- Calcular médias a partir das avaliações válidas de cada grupo consultado.
- Exibir a média somente quando o grupo tiver pelo menos cinco avaliações válidas.
- Para grupos com menos de cinco avaliações, retornar a indicação “Amostra insuficiente” e não exibir a média.
- Não retornar identificador, nome, e-mail ou outros dados que permitam identificar os alunos.
- Se não houver resultados para os filtros, retornar uma lista vazia.

**Sucesso (`200`):** retorna os resultados agrupados, a quantidade de avaliações e a média quando a amostra for suficiente.

Exemplo de estrutura de retorno:

```json
{
  "sucesso": true,
  "dados": [
    {
      "disciplina_id": 5,
      "disciplina": "Matemática",
      "total_avaliacoes": 8,
      "media_geral": 4.5,
      "situacao": "disponivel"
    },
    {
      "disciplina_id": 6,
      "disciplina": "História",
      "total_avaliacoes": 3,
      "media_geral": null,
      "situacao": "amostra_insuficiente"
    }
  ]
}
```

**Erros:** `401` para usuário não autenticado; `403` para usuário sem perfil de coordenador; `422` para filtros inválidos.

#### GET `/api/resultados/ranking`

**Objetivo:** consultar o ranking das disciplinas com base nos resultados consolidados.

**Permissão:** coordenador autenticado.

**Parâmetros opcionais:** `periodo_id` e `turma_id`, quando aplicáveis à análise.

**Regras:**
- Agrupar o ranking por disciplina, não por vínculo individual.
- Considerar apenas grupos com pelo menos cinco avaliações válidas.
- Não apresentar médias de grupos com amostra insuficiente.
- Não expor a identidade dos alunos.
- Ordenar as disciplinas pela média, da maior para a menor.

**Sucesso (`200`):** retorna as disciplinas classificadas, suas médias e a quantidade de avaliações consideradas.

**Erros:** `401` para usuário não autenticado; `403` para usuário sem perfil de coordenador; `422` para filtros inválidos.

### 7. Regras comuns de segurança e consistência

- Todas as rotas administrativas devem verificar o perfil do usuário no servidor.
- O identificador do aluno usado para registrar uma avaliação deve vir da autenticação.
- A API deve verificar o período aberto no momento do envio, mesmo que o aplicativo já tenha consultado as avaliações disponíveis.
- O vínculo deve ser validado para confirmar que pertence à turma do aluno.
- A prevenção de duplicidade deve existir tanto na API quanto na restrição de unicidade do banco de dados.
- Os resultados e comentários devem ser apresentados sem associação à identidade do aluno.
- As respostas de erro devem seguir o formato definido nesta seção e não revelar senhas, tokens ou detalhes internos do servidor.