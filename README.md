# Availa.Edu - Sistema de Avaliação de Disciplinas

Aplicação web com frontend React/Vite/TypeScript e API Node.js/Express/Sequelize.

## Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL local ou hospedado

## Backend

```bash
cd backend
npm install
```

Configure `backend/.env` com uma URL PostgreSQL válida (copie `.env.example` e preencha `DATABASE_URL` com os dados do seu banco). A aplicação não inicia sem essa variável.

```bash
npm run migrate
npm run seed
npm run dev
```

A API conecta e prepara o schema PostgreSQL antes de começar a receber requisições em `http://localhost:4000`.

Confirme que ela está ativa em `http://localhost:4000/api/health`.

Conta inicial:
- E-mail: `coordenador@availa.edu`
- Senha: `coordenador123`

Conta demonstrativa de aluno:
- E-mail: `lucas.mendes@availa.edu`
- Senha: `aluno123`
- Matrícula: `202600001`

Contas adicionais para teste:

| Matrícula | E-mail | Senha |
|---|---|---|
| 202600001 | lucas.mendes@availa.edu | aluno123 |
| 202600002 | mariana.alves@availa.edu | aluno123 |
| 202600003 | joao.pedro@availa.edu | aluno123 |
| 202600004 | ana.clara@availa.edu | aluno123 |
| 202600005 | rafael.souza@availa.edu | aluno123 |
| 202600006 | beatriz.lima@availa.edu | aluno123 |
| 202600007 | gabriel.santos@availa.edu | aluno123 |
| 202600008 | camila.rocha@availa.edu | aluno123 |
| 202600009 | thiago.costa@availa.edu | aluno123 |
| 202600010 | juliana.ferreira@availa.edu | aluno123 |
| 202600011 | pedro.henrique@availa.edu | aluno123 |
| 202600012 | larissa.martins@availa.edu | aluno123 |

## Rotas principais

- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/auth/register`
- `GET /api/aluno/disciplinas`
- `POST /api/avaliacoes`
- `GET /api/periodos` e `PATCH /api/periodos/:id/{abrir|encerrar|reabrir}`
- `GET/POST/PATCH /api/turmas`
- `GET/POST/PATCH /api/disciplinas`
- `GET/POST/PATCH /api/professores`
- `GET/POST /api/vinculos`
- `GET /api/resultados`
- `GET /api/resultados/ranking`

Todas as respostas seguem os formatos `sucesso/dados` e `sucesso/erro` definidos em `Specs/design.md`.

### PostgreSQL local e Render

- **Local:** instale/inicie o PostgreSQL, crie um banco para a aplicação e configure `DATABASE_URL` em `backend/.env` usando a URL fornecida pela sua instalação. Não use SQLite.
- **Render:** crie um banco Render PostgreSQL e configure `DATABASE_URL` nas variáveis de ambiente do serviço backend, preferindo a URL interna quando serviço e banco estiverem na mesma região.
- Em produção, a conexão exige TLS e valida certificados por padrão. Para uma URL interna do Render que use certificado TLS autoassinado, defina `DATABASE_SSL_REJECT_UNAUTHORIZED=false` somente se necessário; conexões externas com certificados confiáveis devem manter a validação habilitada.
- Configure também `FRONTEND_URL` com a origem principal publicada na Vercel. Previews do projeto `avalia-o-disciplinas2` da equipe `jo-jo-7073` também são aceitos pelo CORS.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

A interface inicia em `http://localhost:5173`.

Para acessar de outros computadores ou celulares na mesma rede:

```powershell
npm run dev
```

Depois, descubra o endereço IPv4 do servidor com `ipconfig` e acesse
`http://IP-DO-COMPUTADOR:5173`. Mantenha backend e frontend em execução.

## Estrutura

- `backend/`: API REST, modelos Sequelize, autenticação e regras de negócio.
- `frontend/`: interface responsiva para aluno e coordenador.
- `Specs/`: requisitos, design, schema e tarefas SDD.
