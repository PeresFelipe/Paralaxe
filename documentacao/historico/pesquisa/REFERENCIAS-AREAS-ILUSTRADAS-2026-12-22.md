# Pesquisa — navegação por áreas ilustradas no Paralaxe

**Data:** 22/12/2026  
**Escopo:** padrões de mapa/área selecionável, animação React, renderização 2D e licença de assets para a refatoração de Atividades.

## Limitações das referências fornecidas

O Shorts \`https://youtube.com/shorts/w-Q00VEdY7U?is=HolODEF1XdYryDhQ\` não foi carregado pela ferramenta de navegação nesta sessão. Não atribuo ao vídeo nenhum comportamento que não tenha sido observado. As três imagens anexadas em conversa anterior também não estavam disponíveis como arquivos nesta sessão; a leitura de sua descrição no briefing foi usada como requisito, não como inspeção visual das imagens. O link de Evil Hunter Town foi informado como a raiz genérica \`https://github.com/\`, sem proprietário/repositório identificável; a busca encontrou material de Evil Hunter Tycoon, mas não é possível confirmar que seja o mesmo título.

## Referências de jogos

| Referência | O que funciona | O que pode ser adaptado | O que não deve ser copiado |
|---|---|---|---|
| [Firestone Idle RPG](https://store.steampowered.com/app/1013320/Firestone_Idle_RPG/) | O mundo organiza atividades em locais temáticos reconhecíveis; a cena ajuda a localizar o sistema. | Diferenciar visualmente lugares/atividades antes de abrir controles; manter navegação curta entre hubs. | Personagens, mapas, ícones, composição ou identidade visual da marca. |
| [Umbranomicon](https://store.steampowered.com/app/3597000/Umbranomicon/) | Apresentação de mundo e objetivos com uma camada de mapa distinta dos detalhes de missão. | Reforçar a leitura espacial do universo e separar visão geral de detalhe selecionado. | Ilustrações, layout de mapa, símbolos e linguagem visual proprietária. |
| Evil Hunter Town / Evil Hunter Tycoon (referência não confirmada) | Capturas públicas de gerenciamento exibem construções, espaços e serviços como elementos do povoado. | Tratar construção/serviço como parte do lugar, com estado visível. | Arte, ícones, nomes, proporções e mecânicas de outro título. A correspondência com “Evil Hunter Town” não foi confirmada. |
| [Stardew Valley](https://www.stardewvalley.net/) | Ambientes e personagens contextualizam ações cotidianas; a leitura permanece clara mesmo com muitos sistemas. | Dar identidade às áreas e manter ações principais imediatamente reconhecíveis. | Sprites, personagens, mapas, interface, paleta exata ou recursos do jogo. |
| [Cozy Grove](https://www.cozygrove.com/) | A ambientação e a descoberta gradual valorizam a sensação de lugar. | Usar pequenas variações de cena e pistas ambientais sem competir com a tarefa. | Personagens, cenas, ilustrações, UI e marcas. |
| [Spiritfarer](https://thunderlotusgames.com/spiritfarer/) | A atmosfera acolhedora nasce do cenário e das tarefas integradas ao ambiente; a cena carrega emoção, não apenas decoração. | Ilustrar o contexto da profissão e preservar densidade de interação baixa. | Arte, animações, cenários, personagens e composição. |
| [Melvor Idle](https://melvoridle.com/) | Grande variedade de habilidades e progressão em fluxo consistente, com dados operacionais rápidos de ler. | Preservar eficiência, hierarquia de nível/XP e ações diretas mesmo com nova camada visual. | Iconografia, layouts, textos e qualquer conteúdo protegido. |
| [Forager](https://store.steampowered.com/app/751780/Forager/) | Recursos, produção e espaço de mundo ficam conectados visualmente. | Usar blocos ilustrados para comunicar origem/uso de recursos, sem criar mecânicas novas. | Sprites, mapa, UI, personagens e assets. |

## Pesquisa de tecnologias

### CSS Grid e Web Animations API

**Escolha para esta entrega: CSS Grid + transições CSS.** A composição tem sete áreas, um estado de seleção e duas formas de layout. O Grid resolve a expansão e rearranjo sem abstração adicional; transições de borda, sombra e escala são discretas e podem ser desligadas por \`prefers-reduced-motion\`. A Web Animations API permanece opção para sequências pontuais que precisem de controle imperativo; não é necessária para a expansão atual.

### Motion for React

[Motion](https://motion.dev/) é uma opção React/TypeScript com licença MIT, layout animations, \`layoutId\`, \`AnimatePresence\` e gestos. Seria uma escolha forte se a experiência precisasse de compartilhamento complexo de elementos entre árvores distintas, presença de elementos com desmontagem animada ou orquestração de gestos. Para a seleção por grid implementada aqui, isso não compensa adicionar dependência e bytes ao cliente; manter a solução nativa simplifica acessibilidade e manutenção.

### PixiJS

[PixiJS](https://pixijs.com/) oferece renderização 2D baseada em GPU e pode ser útil para cenas com muitos sprites, partículas, câmera e interação espacial. A tela de Atividades usa sete ilustrações 2D já prontas e controles DOM; um canvas/cena Pixi seria desproporcional, adicionaria outra camada de input/acessibilidade e não melhoraria a operação dos botões. Não foi adicionado.

### Phaser

O projeto já declara Phaser 4.3.0 e sua arquitetura o reserva à apresentação 2D da masmorra, sob demanda, com destruição da instância no cleanup React. A grade de Atividades não precisa de uma segunda cena nem de nova instância Phaser. Reaproveitar essa engine para imagens decorativas acoplaria elementos simples ao ciclo de vida de jogo sem benefício funcional.

## Auditoria de assets e licenças

**Usados:** os 14 arquivos de arte fonte versionados em `aplicativos/jogo/publico/arte/atividades`: sete PNGs estáticos e sete GIFs originais. Os caminhos `*-suave.gif` são derivados de build/teste, criados por `ferramentas/arte/prepararAnimacoesDeOficios.mjs` e cobertos pelo mesmo crédito da produção visual do projeto; não são arquivos fonte versionados.

**Avaliados, não integrados:**

- [PtDesigns — Medieval Village Pixel Art Pro](https://ptdesigns.itch.io/medieval-village-pixel-art-props-tiles): pacote de props/tile isométrico anunciado sob CC0. Seria útil para uma futura cena de cidade em pixel art; não foi usado porque o estilo e a perspectiva não coincidem com a arte atual das profissões.
- [Quaternius — Medieval Village MegaKit](https://quaternius.com/packs/medievalvillagemegakit.html): modelos 3D sob CC0, com possibilidade de uso comercial conforme a licença publicada. Exigiria pipeline de renderização/recorte para compor arte 2D; não foi incorporado.
- [Quaternius — Fantasy Props MegaKit](https://quaternius.com/packs/fantasypropsmegakit.html): modelos 3D/props sob CC0; candidato para futuras peças de ambientação após validação de estilo e exportação.
- [Quaternius — Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit): natureza estilizada sob CC0; não integrado pelo mesmo motivo de pipeline e consistência artística.
- [bodhiii — 2-Bit Medieval Town Tileset](https://bodhiii.itch.io/medieval-town-tileset): tileset CC0, paleta reduzida e baixa resolução. Útil como referência técnica para tilemaps; não combina diretamente com a linguagem visual atual.

Não houve compra, assinatura, cópia de assets externos ou alteração de autoria/licença. “Gratuito” não foi tratado como sinônimo de permissão comercial; as opções listadas acima foram consideradas somente conforme o tipo de licença declarado na página de origem. A implementação atual não depende delas.

## Decisões aplicadas

1. Sete áreas em dois grupos de navegação.
2. PNG nos blocos não selecionados; GIF somente no bloco em consulta.
3. GIFs respeitam \`prefers-reduced-motion\` e a cena amplia sem remover os comandos da profissão.
4. Estado consultado continua separado do trabalho ativo.
5. Recursos e receitas usam grade adaptativa, preservando requisitos, materiais e callbacks.
6. CSS Modules e tokens existentes; não foi adicionada biblioteca de animação nem motor 2D novo.

## Fontes técnicas consultadas

- [Motion — Layout animations](https://motion.dev/docs/react-layout-animations) e [AnimatePresence](https://motion.dev/docs/react-animate-presence).
- [PixiJS — Renderers](https://pixijs.com/guides/basics/renderers) e [repositório/licença](https://github.com/pixijs/pixijs).
- [Phaser](https://phaser.io/) e arquitetura interna em \`ARCHITECTURE.md\`.
- [Web Animations API — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API).
- [Licença CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).


## Extensão às telas existentes em 22/12/2026

Além de Atividades, foram revisados Personagem, Inventário, Equipamentos, Cidade, Aventura, Combate e Desafios. A cidade já possuía uma cena de evolução ligada ao estágio real, com variantes mobile, e ícones próprios para os seis estabelecimentos; esses recursos foram aproveitados em vez de introduzir novos assets. A coleção de cartas recebeu acabamento visual por profissão dentro da tela existente. O sistema de Desafios é a implementação de marcos/jornada encontrada no código; não foi encontrado um destino independente de Missões ou Estatísticas.

### Compatibilidade e dependências

A nova apresentação utiliza CSS Modules, React, componentes Button/Card e tokens existentes. Não foi adicionada Motion, PixiJS, nova engine Phaser ou recursos externos. As animações CSS podem ser reduzidas; as cenas animadas de ofícios continuam com PNG alternativo. Não foram adicionados assets de terceiros, portanto nenhuma licença externa nova foi introduzida.

### Validação

A conferência estática encontrou correspondência entre classes usadas e declaradas e entre variáveis CSS usadas e tokens do sistema. Ainda é necessário confirmar em execução o layout e os comportamentos. O Shorts enviado não pôde ser carregado e as imagens anteriores não estavam disponíveis; essa limitação continua válida.
