## Instruções para implementação da interface a partir do Figma

Utilize as imagens e capturas de tela exportadas do Figma como referência visual principal para desenvolver a interface do Sistema de Avaliação de Disciplinas.

### Diretrizes de implementação

- Analise todas as imagens fornecidas antes de começar a implementar as telas.
- Reproduza fielmente o layout apresentado no Figma, respeitando cores, tipografia, espaçamentos, alinhamentos, dimensões, bordas, ícones e demais elementos visuais.
- Utilize as imagens do Figma como referência de design, e não como imagens de fundo que substituem a interface real. Os componentes devem ser implementados individualmente em código.
- Identifique os elementos presentes em cada tela e implemente-os utilizando React Native e Expo Router, seguindo a estrutura e as tecnologias já definidas no projeto.
- Organize os componentes de forma reutilizável, mantendo o código legível e fácil de manter.
- Utilize os arquivos de imagem fornecidos na pasta de assets do projeto sempre que forem necessários para reproduzir a interface. Não invente imagens ou elementos visuais que alterem o design original.
- Preserve os textos, rótulos, ícones e a hierarquia visual apresentados nas referências.
- Desenvolva as telas para que se adaptem adequadamente aos diferentes tamanhos de tela Android, sem comprometer a fidelidade visual.
- Implemente os elementos interativos de acordo com sua finalidade, incluindo botões, campos de entrada, seleções, navegação e formulários, quando presentes nas referências.
- Não invente funcionalidades, telas ou fluxos que não estejam definidos nas referências visuais ou nos requisitos do projeto.
- Considere as regras de negócio e a documentação existente (`requirements.md`, `design.md` e `tasks.md`) ao implementar o comportamento das telas.
- Antes de criar novos componentes, verifique se já existem componentes ou estilos reutilizáveis no projeto.

### Ordem de trabalho

1. Analise as referências visuais disponíveis.
1.1 Acesse o caminho por: specs/wireframe/ e use as imagens exportadas no mesmo
2. Identifique as telas e seus componentes.
3. Implemente uma tela por vez, priorizando a fidelidade ao Figma.
4. Verifique a aparência no emulador ou dispositivo Android e compare com as referências.
5. Corrija diferenças de layout, cores, dimensões e espaçamentos.
6. Após validar a interface, conecte os componentes à API e implemente os comportamentos previstos nos requisitos.

### Regra principal

O Figma é a referência visual oficial do projeto. A implementação deve reproduzir o design apresentado nas imagens, sem substituir o layout por uma interface genérica. Em caso de dúvida sobre o comportamento de um elemento, consulte os requisitos e o documento de design antes de tomar decisões.