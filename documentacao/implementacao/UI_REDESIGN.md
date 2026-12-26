# Redesign de UI — Mundo Vivo

Data: 20/12/2026  
Branch: `AQUI2` · base `develop` / `189dacaab83b872ae13e68afaa3d3dcb4f029269`

## Direção visual implementada

Fantasia medieval aconchegante em linguagem de diorama: verde musgo e pinho, pedra fria, madeira escura, pergaminho e luz âmbar. A visão geral do personagem recebeu um panorama vetorial original da Cidade Livre, com muralhas, casas, rio, ponte, lanternas e habitantes estilizados; bruma e pontos de luz se movimentam discretamente.

A composição sai do padrão de dashboard. No desktop há trilho de navegação, HUD superior, área principal e resumo auxiliar. No celular, a navegação vira dock inferior e o painel auxiliar sai do fluxo para priorizar o jogo.

## HTML e CSS

- O HTML de entrada foi refeito preservando `#raiz`, metadados mobile, tema inicial e entrada React.
- Dez folhas globais antigas foram removidas e deixaram de ser carregadas: `estilos.css`, `arte-gerada.css`, `disposicao-compacta.css`, `tipografia.css`, `tema-do-jogo.css`, `jornada.css`, `interface-do-jogo.css`, `responsivo-refinamento.css`, `tema-claro.css` e `android-mobile.css`.
- A nova camada `mundo-vivo.css` substitui a cascata global anterior.
- CSS Modules específicos de inventário, cartas, combate, masmorra, mercado, personagem e fabricação foram preservados: são dependências diretas dos componentes e mantêm a geometria interna das mecânicas.

## Telas e integração

A nova linguagem global abrange acesso/criação/seleção, shell de Personagem, Atividades, Aventura e Cidade, abas, painéis rápidos, diálogos e estados de risco. As subtelas específicas continuam ligadas aos componentes funcionais: atributos, equipamento, técnicas, inventário e prestígio; sete profissões, coleta, produção e cartas; serviço/combate, grupo e Dún Liath; taverna, mercado, banco, Códice e projetos.

Os valores continuam derivados de `PartidaLocal`, catálogos e callbacks existentes. A cena principal não contém indicadores ou números inventados. Nenhum pacote de domínio, conteúdo ou persistência foi reescrito.

## Animação e acessibilidade

- Panorama com escala lenta, bruma e quatro luzes ambientes usando CSS.
- `prefers-reduced-motion` remove movimento e reduz transições.
- Dock mobile mantém quatro destinos com ícone e rótulo.
- Foco visível, skip link e áreas seguras do dispositivo preservados.

## Assets

O panorama é SVG original do Projeto Paralaxe, armazenado localmente e creditado no catálogo do jogo. Foram avaliados pacotes Kenney CC0 e um UI kit fantasy CC0; nenhum foi incorporado, porque misturariam outra linguagem visual ou aumentariam a distribuição sem benefício claro. Nenhuma dependência externa nova foi adicionada.

## Validação

Inspeção arquitetural e de arquivos via GitHub concluída. Não foram executados TypeScript, oxlint, Vitest, Vite build, Playwright, APK ou teste em aparelho Android nesta sessão. O clone local falhou por indisponibilidade de DNS/rede; nenhum workflow foi iniciado.


## Referências visuais examinadas

| Jogo / fonte | O que foi observado | Decisão aplicada ao Paralaxe |
|---|---|---|
| [Stardew Valley](https://forums.stardewvalley.net/threads/report-1-6-issues-here.27915/page-5) | HUD de dia/recursos e inventário em painel sobre o mundo, com ferramentas e itens organizados em slots. | Manter estado do mundo legível e indicadores sempre acessíveis; deixar inventário em suas telas especializadas sem transformar a tela inicial em grade de cards. |
| [Cozy Grove — press kit](https://www.qag.io/cg) | Cena ilustrada e densa, ferramentas/contexto próximos da ação e leitura de recursos sem remover a identidade do cenário. | Dar prioridade ao panorama da cidade e concentrar atalhos num trilho/dock; não copiar os desenhos ou a paleta do jogo. |
| [Spiritfarer](https://coop-land.ru/allgames/sandbox/18434-spiritfarer.html) | Painel contextual de construção com categorias, requisitos de materiais e o mundo continuando visível ao lado. | Aplicar o princípio de painel contextual com requisito/estado real visível para produção e cidade; preservar o mundo como contexto. |
| [Tiny Glade](https://store.steampowered.com/app/2198150/Tiny_Glade/) | Diorama medieval, profundidade de cenário e detalhe ambiental como parte principal da experiência. | Inspirou a leitura em camadas do panorama autoral; não foram copiados modelos, capturas ou assets. |
| [Rusty's Retirement](https://store.steampowered.com/app/2666510/Rustys_Retirement/) | Jogo idle desenhado para ficar numa faixa inferior ou lateral, com alternativas de zoom/foco. | A informação ociosa deve ser consultável sem dominar o cenário. O Paralaxe usa HUD e navegação persistentes, sem reproduzir o modo de janela do Rusty. |
| [Forager — catálogo de UI](https://interfaceingame.com/games/forager/) | Inventário, árvore de habilidades, mapa, progresso, overlay e menu tratados como tipos de tela próprios. | Manter a apresentação específica de cada domínio em componentes/CSS Modules, evitando um card universal para todas as áreas. |
| [Melvor Idle — banco](https://peakd.com/hive-140217/%40enjar/taking-a-look-at-melvor-idle) | Grade compacta de itens com contagens, slots e controles de organização. | Preservar densidade informativa dos inventários e separar contagem, raridade e ação. |

## Referências de código pesquisadas

- [crystal-menu-ui](https://github.com/zq52xy/crystal-menu-ui): sistema React/TypeScript de menus RPG com licença MIT anunciada. Foi estudado como referência de componentes tipados, mas seus painéis glass/efeitos não combinam com a direção orgânica do Paralaxe; nenhum código foi copiado.
- [ciefa/idle-game-template](https://github.com/ciefa/idle-game-template): template idle React/TypeScript com licença MIT. A documentação de créditos já registra adaptação anterior de `NavbarIcon.tsx`; nada novo foi copiado nesta branch.
- [OpenIdle-Engine](https://github.com/simonfruehauf/OpenIdle-Engine): engine idle modular com licença MIT anunciada. Foi avaliado como referência de apresentação de tarefas/recursos; não foi incorporado para não substituir ou duplicar o domínio e persistência próprios do Paralaxe.

A implementação desta branch reutiliza o próprio domínio e componentes do Paralaxe, mais CSS/SVG original. As referências serviram para decisões de composição e não autorizam copiar arte, marca ou personagens dos jogos citados.


## Cartas — abertura visual e coleção (branch features/abertura-visual-cartas)

A área Cartas foi separada da tela de Atividades e passou a integrar a navegação principal. A tela contém catálogo do pacote de profissões, abertura individual de três cartas, resumo da recompensa persistida e coleção com filtros por raridade/profissão, detalhes e equipamento. O tratamento visual segue a fantasia sombria acolhedora com capas, versos e ilustrações originais. O resultado da abertura é persistido pelo fluxo existente antes da apresentação; revelar todas apenas acelera a animação. Consulte documentacao/implementacao/CARDS_OPENING.md para arquitetura, limites do catálogo e assets.


## Refatoração de áreas ilustradas — 22/12/2026

A tela de Atividades passou a apresentar Mineração, Lenhador, Pesca, Herbologia, Metalurgia, Forja e Culinária como áreas ilustradas agrupadas em Coleta e Produção. A área consultada cresce no mesmo grupo e revela arte em movimento, resumo de nível/XP e status; os controles completos de atividade continuam abaixo, no mesmo contexto. O catálogo de recursos/receitas recebeu grade adaptativa e mantém todas as operações já existentes.

A escolha técnica foi CSS Grid + transições por tokens + imagens PNG/GIF já existentes. Não foi adicionada Motion, PixiJS ou nova instância Phaser: para sete blocos, a expansão por grid e transformações discretas não justifica peso de runtime adicional. A implementação completa de gameplay permanece nos serviços/domínio. A validação local e capturas reais permanecem pendentes, como registrado no estado atual.


## Segunda camada da refatoração — 22/12/2026

A branch estende o novo padrão de mundo vivo a Personagem, Inventário, Equipamentos, Cidade, Aventura, Combate, Desafios e Cartas. Cada tela mantém sua estrutura adequada: efigie/atributos e abas para Personagem; grade inspecionável para Inventário; peças com estado equipado para Equipamentos; panorama responsivo e serviços ilustrados para Cidade; destinos diferenciados para Aventura; cena contextual para Combate; progresso de coleção para Desafios; códice por profissão para Cartas.

As telas existentes continuam controlando suas ações e estados. Componentes visuais não escrevem no save nem definem regras de domínio. Não foram inventadas páginas de Missões/Estatísticas, porque não existem como destinos independentes no código atual. A galeria de cartas continua acessível pela tela de Atividades por profissão.

A checagem estática conferiu os nomes de classes e tokens dos módulos adicionados. Testes de runtime, screenshots reais e validação em WebView aguardam ambiente executável.
