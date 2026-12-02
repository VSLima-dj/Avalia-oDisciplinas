Tasks --- Sistema de Avaliação de Disciplinas
Equipe 11 --- João Vitor

## Estado de conclusão
- Implementação funcional concluída para o fluxo de aluno, coordenação, autenticação, períodos, resultados e estrutura acadêmica.
- Frontend compilado e validado em navegador.
- Backend validado com testes automatizados.
- Ainda pendem substituição de PostgreSQL no ambiente local e testes end-to-end automatizados em navegador.

Organização do projeto
- [ ] T01 --- Preparar a estrutura do projeto
  - [ ] Criar o repositório principal do sistema.
  - [ ] Criar as pastas backend/, frontend/ e docs/.
  - [ ] Manter o backend e o frontend organizados separadamente.
  - [ ] Adicionar arquivos iniciais de documentação e configuração
    do repositório.
Backend
- [ ] T02 --- Inicializar e estruturar o backend
  - [ ] Inicializar o projeto Node.js dentro de backend/.
  - [ ] Configurar o projeto para utilizar ES Modules.
  - [ ] Instalar e configurar o Express.
  - [ ] Criar app.js e server.js na raiz do backend.
  - [ ] Criar a estrutura de diretórios: config/, controllers/,
    database/, middlewares/, models/, routes/, services/,
    utils/ e validators/.
  - [ ] Criar a rota GET /api/health para verificar o
    funcionamento da API.
  - [ ] Configurar os scripts de execução e desenvolvimento no
    package.json.
- [ ] T03 --- Configurar a conexão com o banco de dados
  - [ ] Instalar e configurar Sequelize e o driver do PostgreSQL.
  - [ ] Criar o arquivo config/database.js.
  - [ ] Configurar as variáveis de ambiente em um arquivo .env.
  - [ ] Criar o banco de dados PostgreSQL para o projeto.
  - [ ] Testar a conexão entre a aplicação e o banco de dados.
  - [ ] Criar um arquivo .env.example sem credenciais reais.
- [ ] T04 --- Configurar migrations e seeders
  - [ ] Escolher e configurar a ferramenta de migrations compatível
    com Sequelize.
  - [ ] Criar as pastas database/migrations/ e
    database/seeders/.
  - [ ] Criar uma migration de teste.
  - [ ] Testar a execução e a reversão de migrations.
  - [ ] Criar e executar um seeder de teste.
  - [ ] Definir um fluxo consistente para aplicar migrations e
    seeders no ambiente de desenvolvimento.
- [ ] T05 --- Desenvolver os modelos do banco de dados
  - [ ] Criar os modelos Usuario, Turma, Aluno, Professor,
    Disciplina, Vinculo, Periodo e Avaliacao.
  - [ ] Definir os atributos, tipos de dados e restrições de cada
    modelo.
  - [ ] Definir as associações entre os modelos.
  - [ ] Configurar as regras de nulidade e unicidade necessárias.
  - [ ] Permitir que o registro acadêmico de um aluno exista antes
    da criação de sua conta, mantendo usuario_id opcional e único
    no modelo Aluno.
  - [ ] Garantir que a matrícula do aluno e o e-mail do usuário
    sejam únicos.
  - [ ] Manter os modelos compatíveis com a estrutura definida nas
    migrations.
- [ ] T06 --- Criar as migrations do banco de dados
  - [ ] Criar as migrations das oito tabelas do sistema.
  - [ ] Definir chaves primárias e estrangeiras.
  - [ ] Definir restrições NOT NULL, UNIQUE e demais regras de
    integridade necessárias.
  - [ ] Permitir usuario_id nulo na tabela de alunos, mantendo a
    unicidade quando preenchido.
  - [ ] Garantir a unicidade da matrícula e do e-mail.
  - [ ] Criar uma restrição que impeça mais de uma avaliação do
    mesmo aluno para o mesmo vínculo e período, utilizando a
    combinação aluno_id, vinculo_id e periodo_id.
  - [ ] Testar a execução e a reversão das migrations.
  - [ ] Verificar se a estrutura criada corresponde aos modelos
    Sequelize.
- [ ] T07 --- Implementar os seeders
  - [ ] Criar seeders para os dados iniciais necessários ao
    desenvolvimento e aos testes.
  - [ ] Preparar dados de turmas, alunos, professores, disciplinas,
    vínculos e períodos.
  - [ ] Criar um usuário coordenador inicial por procedimento
    controlado.
  - [ ] Permitir que registros acadêmicos de alunos sejam criados
    sem uma conta de usuário vinculada.
  - [ ] Garantir que a execução dos seeders não gere duplicações
    indevidas.
  - [ ] Verificar se os dados inseridos respeitam as relações e
    restrições do banco.
- [ ] T08 --- Implementar a autenticação
  - [ ] Implementar o cadastro público de alunos.
  - [ ] Validar a matrícula informada no cadastro com um registro
    acadêmico existente.
  - [ ] Vincular a conta criada ao registro acadêmico
    correspondente.
  - [ ] Definir o perfil aluno no backend, sem aceitar que o
    cliente escolha ou altere o próprio perfil.
  - [ ] Restringir a criação de contas de coordenador a um
    procedimento administrativo controlado.
  - [ ] Implementar o login com verificação de senha utilizando
    hash.
  - [ ] Implementar autenticação com JWT armazenado em cookie
    HttpOnly.
  - [ ] Configurar segredo e tempo de expiração do token por
    variáveis de ambiente.
  - [ ] Implementar os endpoints POST /api/auth/register,
    POST /api/auth/login, POST /api/auth/logout e
    GET /api/auth/me.
  - [ ] Configurar as opções de segurança do cookie, incluindo
    Secure e SameSite adequados ao ambiente.
  - [ ] Definir uma estratégia de expiração ou revogação compatível
    com o uso de JWT.
- [ ] T09 --- Implementar middlewares de segurança e autorização
  - [ ] Criar authMiddleware.js para verificar o JWT e identificar
    o usuário autenticado.
  - [ ] Criar roleMiddleware.js para controlar o acesso de acordo
    com o perfil.
  - [ ] Criar errorMiddleware.js para tratamento centralizado de
    erros.
  - [ ] Criar, se necessário, validateMiddleware.js para integrar
    os validadores às rotas.
  - [ ] Proteger as rotas que exigem autenticação.
  - [ ] Restringir operações administrativas ao perfil de
    coordenador.
  - [ ] Garantir que as permissões sejam verificadas no backend, e
    não somente no frontend.
  - [ ] Configurar CORS para permitir as requisições do frontend com
    credenciais.
  - [ ] Configurar proteção contra CSRF adequada ao uso de cookies.
  - [ ] Configurar limitação de requisições em endpoints sensíveis,
    como login e cadastro.
  - [ ] Impedir que requisições alterem indevidamente o perfil do
    usuário.
- [ ] T10 --- Implementar os validadores da API
  - [ ] Instalar e configurar Joi.
  - [ ] Criar validadores para cadastro e login.
  - [ ] Criar validadores para dados de turmas, disciplinas,
    professores e vínculos.
  - [ ] Criar validadores para abertura e fechamento de períodos.
  - [ ] Validar notas entre 1 e 5 para cada critério.
  - [ ] Validar o comentário opcional com limite máximo de 500
    caracteres.
  - [ ] Validar os dados enviados nas avaliações.
  - [ ] Padronizar as mensagens de validação retornadas pela API.
- [ ] T11 --- Implementar serviços e regras de negócio
  - [ ] Implementar as regras de cadastro e associação entre
    usuários e registros acadêmicos de alunos.
  - [ ] Garantir que o aluno consulte e avalie somente vínculos
    relacionados à sua turma.
  - [ ] Permitir o envio de avaliações somente durante um período
    aberto.
  - [ ] Impedir avaliações duplicadas do mesmo aluno para o mesmo
    vínculo e período.
  - [ ] Impedir alterações em avaliações após o envio, conforme as
    regras do sistema.
  - [ ] Implementar os cinco critérios fixos de avaliação definidos
    no escopo.
  - [ ] Implementar o cálculo das médias por critério.
  - [ ] Garantir que médias e resultados somente sejam apresentados
    quando houver pelo menos cinco avaliações.
  - [ ] Indicar amostra insuficiente quando a quantidade de
    avaliações for inferior a cinco.
  - [ ] Garantir que a identificação do aluno seja utilizada para
    controle de duplicidade, sem ser exposta nas consultas de
    resultados.
  - [ ] Implementar os filtros por turma, disciplina, professor e
    período.
  - [ ] Implementar o cálculo e a ordenação do ranking das
    disciplinas mais bem avaliadas.
  - [ ] Respeitar os quatro períodos bimestrais definidos no escopo.
  - [ ] Manter os comentários como opcionais e respeitar o limite de
    500 caracteres.
- [ ] T12 --- Desenvolver os controllers
  - [ ] Criar controllers para autenticação.
  - [ ] Criar controllers para gerenciamento de turmas, disciplinas,
    professores e vínculos.
  - [ ] Criar controllers para gerenciamento dos períodos de
    avaliação.
  - [ ] Criar controllers para consulta e envio de avaliações.
  - [ ] Criar controllers para consulta de resultados, médias e
    ranking.
  - [ ] Manter os controllers responsáveis por receber requisições e
    encaminhar as operações aos serviços.
  - [ ] Padronizar as respostas conforme o formato definido no
    documento de design.
- [ ] T13 --- Configurar as rotas da API
  - [ ] Criar e organizar as rotas de autenticação.
  - [ ] Criar as rotas de gerenciamento acadêmico.
  - [ ] Criar as rotas de gerenciamento dos períodos.
  - [ ] Criar as rotas para consultar avaliações disponíveis.
  - [ ] Criar a rota para enviar avaliações.
  - [ ] Criar as rotas de consulta de resultados e ranking.
  - [ ] Aplicar os middlewares de autenticação, autorização e
    validação nas rotas correspondentes.
  - [ ] Organizar as rotas sob o prefixo /api.
- [ ] T14 --- Implementar o tratamento de erros
  - [ ] Integrar o middleware global de erros à aplicação.
  - [ ] Padronizar as respostas de sucesso e erro conforme o
    documento de design.
  - [ ] Tratar erros de autenticação e autorização.
  - [ ] Tratar dados inválidos e falhas de validação.
  - [ ] Tratar tentativas de avaliações duplicadas.
  - [ ] Tratar tentativas de envio fora do período permitido.
  - [ ] Utilizar os códigos HTTP adequados para cada situação.
  - [ ] Evitar expor detalhes internos do servidor nas respostas
    enviadas ao cliente.
- [ ] T15 --- Testar o backend
  - [ ] Testar cadastro, login, logout e identificação do usuário
    autenticado.
  - [ ] Testar permissões de aluno e coordenador.
  - [ ] Testar o gerenciamento de dados acadêmicos.
  - [ ] Testar abertura e fechamento dos períodos.
  - [ ] Testar a restrição de avaliações aos vínculos da turma do
    aluno.
  - [ ] Testar o bloqueio de envio durante períodos fechados.
  - [ ] Testar a prevenção de avaliações duplicadas.
  - [ ] Testar a impossibilidade de edição após o envio.
  - [ ] Testar notas, comentários e demais validações.
  - [ ] Testar o cálculo das médias por critério.
  - [ ] Testar a regra de amostra mínima de cinco avaliações.
  - [ ] Testar a indicação de amostra insuficiente.
  - [ ] Verificar se os resultados não expõem a identidade dos
    alunos.
  - [ ] Testar filtros por turma, disciplina, professor e período.
  - [ ] Testar o cálculo e a ordenação do ranking.
  - [ ] Verificar os códigos HTTP e o formato das respostas.
Frontend
- [ ] T16 --- Inicializar o frontend web
  - [ ] Inicializar o projeto com React, Vite e TypeScript dentro de
    frontend/.
  - [ ] Instalar e configurar React Router.
  - [ ] Organizar a estrutura inicial de páginas, componentes,
    serviços e estilos.
  - [ ] Configurar as variáveis de ambiente necessárias.
  - [ ] Executar o projeto e verificar se a aplicação inicializa
    corretamente.
- [ ] T17 --- Implementar a interface visual
  - [ ] Utilizar o protótipo existente no Figma como referência para
    a implementação.
  - [ ] Reproduzir a identidade visual e a organização das telas
    previstas no protótipo.
  - [ ] Criar os componentes reutilizáveis necessários.
  - [ ] Implementar as páginas e os elementos visuais para os perfis
    de aluno e coordenador.
  - [ ] Adaptar a interface para diferentes tamanhos de tela.
  - [ ] Manter a implementação visual alinhada ao escopo do sistema.
- [ ] T18 --- Implementar a autenticação no frontend
  - [ ] Implementar a tela de login.
  - [ ] Implementar a tela de cadastro de aluno.
  - [ ] Integrar os formulários aos endpoints de autenticação.
  - [ ] Configurar as requisições para enviar credenciais e cookies.
  - [ ] Implementar mensagens de validação e retorno de erros.
  - [ ] Identificar o perfil do usuário autenticado.
  - [ ] Implementar a recuperação do estado de autenticação ao
    acessar a aplicação.
- [ ] T19 --- Implementar as funcionalidades do aluno
  - [ ] Implementar a página inicial do aluno.
  - [ ] Exibir disciplinas e professores vinculados à turma do
    aluno.
  - [ ] Exibir as avaliações disponíveis durante o período aberto.
  - [ ] Implementar o formulário com os cinco critérios fixos.
  - [ ] Permitir a seleção de notas de 1 a 5 para cada critério.
  - [ ] Implementar o campo de comentário opcional com limite de 500
    caracteres.
  - [ ] Integrar o envio da avaliação à API.
  - [ ] Exibir confirmação após o envio.
  - [ ] Exibir avaliações já respondidas.
  - [ ] Impedir, na interface, novas tentativas de envio ou edição
    quando a avaliação já tiver sido respondida.
  - [ ] Exibir mensagens quando não houver avaliações disponíveis.
- [ ] T20 --- Implementar as funcionalidades do coordenador
  - [ ] Implementar o painel administrativo.
  - [ ] Implementar as telas de gerenciamento de turmas.
  - [ ] Implementar as telas de gerenciamento de disciplinas.
  - [ ] Implementar as telas de gerenciamento de professores.
  - [ ] Implementar o gerenciamento dos vínculos entre disciplina,
    professor e turma.
  - [ ] Implementar a interface de abertura e fechamento dos
    períodos de avaliação.
  - [ ] Implementar a consulta dos resultados das avaliações.
  - [ ] Implementar filtros por turma, disciplina, professor e
    período.
  - [ ] Exibir as médias dos cinco critérios quando houver pelo
    menos cinco avaliações.
  - [ ] Exibir indicação de amostra insuficiente quando houver menos
    de cinco avaliações.
  - [ ] Implementar a visualização do ranking das disciplinas mais
    bem avaliadas.
  - [ ] Garantir que a interface de resultados e comentários não
    exponha a identidade dos alunos.
Integração e controle de acesso
- [ ] T21 --- Integrar frontend e backend
  - [ ] Configurar o cliente HTTP e a URL base da API.
  - [ ] Configurar as variáveis de ambiente para comunicação entre
    frontend e backend.
  - [ ] Integrar login, cadastro, logout e identificação do usuário.
  - [ ] Configurar o envio de cookies nas requisições.
  - [ ] Integrar as consultas e operações de aluno.
  - [ ] Integrar as operações administrativas do coordenador.
  - [ ] Integrar abertura e fechamento dos períodos.
  - [ ] Integrar consulta de resultados, filtros, médias e ranking.
  - [ ] Configurar o envio do token ou mecanismo de proteção CSRF,
    conforme a estratégia adotada no backend.
  - [ ] Tratar os erros e respostas da API na interface.
  - [ ] Verificar a comunicação entre frontend e backend em ambiente
    de desenvolvimento.
- [ ] T22 --- Implementar o controle de acesso e os fluxos de
  navegação
  - [ ] Proteger as rotas privadas do frontend.
  - [ ] Direcionar o usuário para as áreas correspondentes ao seu
    perfil.
  - [ ] Impedir a navegação do aluno para páginas exclusivas do
    coordenador.
  - [ ] Impedir a navegação do coordenador para funcionalidades
    exclusivas do aluno, quando aplicável.
  - [ ] Implementar o fluxo de logout.
  - [ ] Tratar tokens expirados e usuários não autenticados.
  - [ ] Garantir que a proteção de rotas no frontend complemente,
    mas não substitua, a autorização realizada pelo backend.
Testes e finalização
- [ ] T23 --- Realizar testes funcionais do sistema
  - [ ] Testar o fluxo completo de cadastro e login do aluno.
  - [ ] Testar o fluxo de autenticação do coordenador.
  - [ ] Testar a consulta de disciplinas disponíveis pelo aluno.
  - [ ] Testar o envio de avaliações durante um período aberto.
  - [ ] Testar o bloqueio de envio durante períodos fechados.
  - [ ] Testar a prevenção de avaliações duplicadas.
  - [ ] Testar a impossibilidade de editar avaliações enviadas.
  - [ ] Testar o acesso às funcionalidades conforme o perfil.
  - [ ] Testar o gerenciamento acadêmico pelo coordenador.
  - [ ] Testar a abertura e o fechamento dos períodos.
  - [ ] Testar filtros e consultas de resultados.
  - [ ] Testar médias, amostra mínima e ranking.
  - [ ] Verificar o anonimato na apresentação dos resultados.
  - [ ] Testar a aplicação em diferentes tamanhos de tela e
    navegadores.
- [ ] T24 --- Realizar correções e ajustes
  - [ ] Corrigir erros identificados durante os testes.
  - [ ] Corrigir falhas na comunicação entre frontend e backend.
  - [ ] Ajustar validações e mensagens apresentadas ao usuário.
  - [ ] Corrigir problemas de autenticação, autorização e segurança.
  - [ ] Ajustar a responsividade e a usabilidade.
  - [ ] Executar novamente os testes após as correções.
  - [ ] Verificar se as correções não provocaram regressões em
    funcionalidades existentes.
- [ ] T25 --- Preparar documentação e entrega
  - [ ] Atualizar o README do projeto.
  - [ ] Documentar os requisitos para instalação e execução.
  - [ ] Documentar a configuração das variáveis de ambiente.
  - [ ] Documentar a criação do banco, execução das migrations e
    seeders.
  - [ ] Documentar como executar backend e frontend.
  - [ ] Documentar os endpoints da API.
  - [ ] Conferir a organização final do repositório.
  - [ ] Preparar os materiais necessários para apresentação e
    entrega.