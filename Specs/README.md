# Sistema de Avaliação de Disciplinas

Sistema desenvolvido para permitir que alunos avaliem as disciplinas e as práticas pedagógicas dos professores de forma anônima, substituindo o processo de avaliação em papel por uma solução digital.

## Sobre o projeto

O Sistema de Avaliação de Disciplinas tem como objetivo facilitar a coleta e a análise das opiniões dos alunos ao final de cada bimestre letivo. A plataforma permite registrar avaliações, consultar resultados e gerar médias e rankings por disciplina.

O sistema possui dois perfis de acesso: aluno e coordenador.

## Funcionalidades

### Aluno
- Acessar o sistema com sua conta.
- Visualizar as disciplinas vinculadas à sua turma.
- Avaliar as disciplinas durante os períodos autorizados.
- Atribuir notas de 1 a 5 para cinco critérios obrigatórios.
- Adicionar um comentário opcional de até 500 caracteres.
- Enviar apenas uma avaliação por vínculo acadêmico em cada período.

### Coordenador
- Gerenciar professores, disciplinas, turmas e seus vínculos.
- Abrir, encerrar e reabrir períodos de avaliação.
- Consultar resultados por turma, disciplina, professor e período.
- Visualizar médias e rankings por disciplina.
- Administrar os períodos de avaliação.

## Critérios de avaliação

As avaliações consideram os seguintes critérios:

1. Clareza das explicações.
2. Domínio do conteúdo.
3. Material e atividades.
4. Respeito e postura.
5. Devolutiva das avaliações.

Cada critério recebe uma nota de 1 a 5.

## Regras de negócio

- Somente alunos autenticados podem enviar avaliações.
- O aluno só pode avaliar vínculos acadêmicos associados à sua própria turma.
- As avaliações só podem ser enviadas durante um período global aberto e dentro das datas permitidas.
- Cada aluno pode avaliar o mesmo vínculo apenas uma vez por período.
- Os resultados não devem expor a identidade dos alunos.
- As médias só devem ser exibidas quando houver pelo menos cinco avaliações válidas no grupo consultado.
- O sistema permite apenas um período aberto por vez.

## Tecnologias

- **Frontend:** React Native e Expo Router.
- **Backend:** Node.js e Express.
- **Banco de dados:** PostgreSQL.
- **ORM:** Sequelize.
- **Comunicação:** API REST com respostas em JSON.

## Estrutura do projeto

```text
Sistema-de-Avaliacao/
├── specs/
│   ├── requirements.md
│   ├── design.md
│   └── tasks.md
├── database/
│   └── schema.sql
├── frontend/
└── backend/
```

*Observação: `frontend/` e `backend/` representam a organização planejada para o código da aplicação. Ajuste esses nomes caso as pastas reais sejam diferentes.*

## Banco de dados

O arquivo `database/schema.sql` contém o script SQL responsável pela criação das seguintes tabelas:

- `usuarios`
- `turmas`
- `alunos`
- `professores`
- `disciplinas`
- `vinculos`
- `periodos`
- `avaliacoes`

O banco utiliza chaves primárias, chaves estrangeiras, restrições de integridade e índices para organizar os dados e ajudar a garantir a consistência das informações.

### Como preparar o banco

1. Instale o PostgreSQL.
2. Crie um banco de dados vazio para o projeto.
3. Abra o arquivo `database/schema.sql` no pgAdmin ou em outra ferramenta compatível.
4. Execute o script no banco criado.
5. Verifique se as oito tabelas foram criadas corretamente.

## Privacidade e anonimato

O sistema armazena a identificação do aluno internamente para controlar duplicidade de avaliações. Entretanto, as consultas de resultados não devem disponibilizar dados pessoais ou identificadores dos avaliadores.

O sistema busca preservar o anonimato, embora comentários que revelem informações pessoais possam permitir identificação indireta.

## Status do projeto

O projeto está em fase de desenvolvimento e estruturação. A documentação e o modelo inicial do banco de dados estão sendo preparados para orientar a implementação da aplicação.

## Autor

**João Vitor**

Projeto acadêmico — IFAL, Campus Rio Largo.
