# Auditoria arquitetural e pesquisa de UI/UX — Paralaxe

Data da inspeção: 20/12/2026  
Snapshot auditado: `ce921952edd3ae19cb5acc638e611562ecde953d`  
Branch de trabalho: `evolucao/stack-profissional-2026`  
Status: investigação e direção preliminar concluídas; implementação e validação pós-redesign seguem nesta branch.

## 1. Escopo e método

A auditoria partiu da árvore Git, das rotas e estados usados pelo código, dos componentes React, dos CSS globais e módulos, dos tokens, do catálogo de conteúdo e dos contratos de domínio. Não foram inferidas telas ou mecânicas a partir de ideias de produto.

A baseline foi executada no Chromium pelo workflow Playwright e capturou 35 imagens em cinco perfis: celular 390×844, celular 430×932, tablet 768×1024, tablet 1024×768 e desktop 1440×900. Foram capturadas as telas de Acesso, Personagem, Atividades, Aventura, Cidade, Jornada e Inventário, além de estados da masmorra, combate, escolhas, retomada após reload e extração. O artefato original está no [workflow de evidências visuais do commit auditado](https://github.com/PeresFelipe/Paralaxe/actions/runs/50634648178).

A automação é evidência de renderização e interação em viewports simulados. Ela não equivale a teste em aparelho Android físico, avaliação humana com jogadores ou medição de desempenho em hardware de baixo custo; essas limitações permanecem explícitas.

## 2. Inventário real do produto

### Navegação principal

`features/navegacao/tiposDeNavegacao.ts` define quatro destinos:

- **Personagem:** Visão geral, Atributos, Equipamento, Técnicas, Inventário e Prestígio.
- **Atividades:** seletor de sete profissões, cena do ofício, progresso/XP, coleta, fabricação, prioridades, atividades paralelas conforme Prestígio, minigame opcional e cartas da profissão selecionada.
- **Aventura:** Visão geral, Serviço, Masmorra, Desafios e Grupo. A masmorra possui estados de preparação, risco, combate, escolha de rota, chefe, extração e retomada.
- **Cidade:** Visão geral, Taverna, Mercado, Ferreiro, Banco, Relicário, Códice e Reconstrução.

A estrutura também oferece acesso rápido a Jornada, Inventário e Trabalhos em andamento; há navegação por trilho no desktop/tablet e dock inferior em celulares. Acesso local e seleção/criação de personagem antecedem o jogo.

### Coleção de cartas — funcionalidade confirmada no código

O domínio (`pacotes/dominio/fonte/cartas/cartas.ts`) e catálogo (`pacotes/conteudo/fonte/cartas/cartas.ts`) definem:

- 14 cartas no total, duas para cada uma das sete profissões.
- Raridades existentes: comum e incomum.
- Cada abertura revela três cartas distintas no mesmo pacote.
- Uma carta pode ser equipada por profissão.
- Efeitos atuais alteram apenas XP por ciclo (+12%) ou duração do ciclo (-8%).
- Duplicatas concedem fragmentos; três fragmentos convertem-se em um pacote.
- Pacotes iniciais e marcos de progressão de profissão já existem.

A tela de Atividades listava as cartas em cartões textuais. A ação de abertura persistia a transação e comunicava os nomes por uma mensagem global; não havia uma apresentação visual da revelação. O redesign dá forma à recompensa que já existe, sem alterar sorteio, quantidade, raridade, efeitos, duplicatas ou save.

### Arquitetura confirmada

- `aplicativos/jogo/fonte`: aplicação React, rotas/telas, componentes, hooks, serviços de apresentação e estilos.
- `pacotes/dominio/fonte`: estado da partida e regras determinísticas.
- `pacotes/conteudo/fonte`: catálogos de atividades, receitas, itens, cartas e conteúdo do mundo.
- `pacotes/persistencia/fonte`: IndexedDB, backups, validação e migrações.
- `pacotes/interface`: contratos compartilhados.
- Phaser 4.3.0 é utilizado para a cena 2D de Dún Liath; não é o motor das telas de gerenciamento.
- A fila de alterações em `useAplicativoDaPartida` aplica ações à última versão salva e aguarda persistência antes de atualizar a interface.
- `principal.tsx` define a ordem da cascata CSS. Tokens e estilos globais convivem com CSS Modules. Essa ordem é contrato atual e não será reescrita globalmente sem comparação.

## 3. Diagnóstico da interface anterior

| Área | O que funciona e deve permanecer | Problema observado | Direção da correção |
|---|---|---|---|
| Identidade | Dark fantasy, logotipo/wordmark, Antiquity Print em títulos, molduras licenciadas, cenas e ícones próprios | A identidade é forte na marca e nas cenas, mas menos perceptível em áreas de gerenciamento | Estender materiais, composição editorial e símbolos do mundo às telas funcionais |
| Shell | Quatro destinos claros, trilho desktop, dock mobile, estado de risco bloqueia saída indevida | Navegação ativa usa um bloco grande e isolado; cabeçalho e recursos podem disputar atenção | Tornar o estado ativo mais preciso, conectar navegação e contexto sem introduzir destinos novos |
| Recursos globais | Vida, mana, fôlego e ouro são persistidos e expostos semanticamente no HUD | Quatro caixas com aparência semelhante para valores de naturezas distintas | Reforçar semântica por cor/ícone e agrupar como um único painel de estado |
| Personagem | Retrato, slots de equipamento, domínio dos ofícios, abas próprias | Grande espaço escuro no retrato/equipamento e blocos de estatísticas pouco conectados ao retrato | Tratar como ficha de personagem: retrato/equipamento como coluna e atributos/progressão como registro |
| Atividades | Cena do ofício, trabalho/progresso, linhas de rendimento e filtros são específicos do sistema | A área de cartas aparece como um painel de texto genérico; pacote não produz descoberta visual | Coleção com objetos-card e revelação modal de três cartas; separar estado do ofício e arquivo |
| Inventário | Molduras de slot, filtros e inspeção contextual | Slot vazio e filtros podem competir com o item selecionado em áreas estreitas | Manter grade de equipamento; reforçar foco do item selecionado e densidade mobile |
| Aventura | Ilustração contextual e estados de risco próprios | Ações e informação de serviço/masmorra podem herdar o mesmo ritmo visual de outras seções | Preservar cena como âncora e ajustar painéis ao contexto de combate, exploração ou escolha |
| Cidade | Cenário reconhecível e serviços reais (mercado, banco, taverna, códice etc.) | Tiles de serviço podem parecer atalhos de painel quando descolados da geografia | Organizar serviços como locais do mundo, sem remover os fluxos existentes |
| Jornada e overlays | Diálogo nativo, foco/Escape, progresso de trabalhos e resumo de meta | Algumas superfícies reutilizadas não comunicam se são diário, inventário ou status | Diferenciar a estrutura por finalidade e manter foco acessível |

Não foram classificados como genéricos todos os elementos minimalistas. Linhas de catálogo, por exemplo, são adequadas para comparar rendimento e custo sem criar uma parede de cartões. O redesign evita substituir um padrão repetitivo por outro.

## 4. Pesquisa comparativa de referências

| Referência | Solução observada | Princípio aproveitável | O que não reproduzir |
|---|---|---|---|
| [Melvor Idle — loja oficial](https://store.steampowered.com/app/1267910/Melvor%20Idle) e [notas oficiais de Early Access](https://news.melvoridle.com/early-access-patch-notes/) | Progressão de muitas habilidades, skills com interdependência, níveis visíveis na sidebar, modo compacto e destaque para habilidades ativas | Leitura rápida de quais ofícios estão evoluindo; estado ativo pode ser reconhecido sem abrir cada tela | Não transformar o Paralaxe em clone de barra de habilidades, nem reduzir seu mundo ilustrado a uma planilha |
| [Melvor Idle — atualização 1.2](https://news.melvoridle.com/major-update-v1-2/) | Cor e ícones para itens/áreas, estado de equipamento e limite de auto-alimentação expostos contextualmente | Cor semântica e requisitos junto da decisão reduzem inspeções desnecessárias | Não usar cor como única codificação ou saturar cada número |
| [Balatro — press kit oficial](https://www.playbalatro.com/press-kit) | Pacotes Arcana/Celestial, Jokers e níveis de mão tratados como objetos de regras diferentes; foco visual em recompensa e estado do turno | Componentes de colecionável e pacote devem parecer objetos de jogo, não cards de painel administrativo | Não reproduzir estética de pôquer, layout de jogo de cartas ou iconografia do título |
| [Slay the Spire — arquivo de telas](https://interfaceingame.com/games/slay-the-spire/) | Mapa, combate, escolhas, coleção, loja e overlays tratados como contextos distintos | A navegação muda o ritmo da composição conforme o tipo de decisão; informação de combate fica perto da ação | Não imitar layout de batalha por turnos, mão de cartas ou mapa de rota do título |
| [Pokémon TCG Pocket — visão oficial de design](https://corporate.pokemon.co.jp/en/topics/detail/t-28/) e [entrevista dos desenvolvedores no Google Play](https://play.google.com/store/apps/editorial?hl=en_US&id=mc_games_editorialmd_pokemontcgpocket_interview_ryotsujikawa_and_satorunagaya_fcp) | Textura, espessura, virada e gesto de abrir pacote são usados para dar presença física ao colecionável digital | A abertura deve dar contexto à revelação; a carta deve parecer um item guardável, e não uma caixa de descrição | Não copiar pacote, animação, som, marcas, molduras ou art direction de Pokémon; no Paralaxe não há justificativa para adicionar áudio/haptics à primeira entrega |
| [Android Accessibility — tamanho de alvo de toque](https://support.google.com/accessibility/android/answer/7101858?hl=en) | Recomenda 48×48 dp e separação de 8 dp para ações de toque | Controles principais de mobile precisam de área real de toque, não só ícone visível | Não comprimir a interface desktop para caber; avaliar cada fluxo em layout próprio |

### Síntese da pesquisa aplicada

1. Mostrar rapidamente o que está ativo e em evolução, sem exigir navegação profunda (Melvor).
2. Colocar requisito, custo, estado e consequência perto do controle que decide (Melvor).
3. Dar aos pacotes e cartas uma linguagem de objeto colecionável, com descoberta legível e estado de duplicata/nova carta (Balatro/TCG Pocket).
4. Compor cada fluxo conforme sua tarefa; combate, mapa, inventário e catálogo não precisam compartilhar a mesma grade de cartões (Slay the Spire).
5. Manter alvo de toque de pelo menos 48 dp em ações primárias, com espaço suficiente entre alvos (Android Accessibility).

## 5. Capturas e escopo de validação

Baseline gerada no commit auditado:
- 35 capturas distribuídas por celular, tablet e desktop.
- sete jornadas: acesso, Personagem, Atividades, Aventura, Cidade, Jornada e Inventário.
- estados detalhados de masmorra/combate em celular, incluindo retomada após reload.

A pós-validação deverá repetir a mesma matriz. Os fluxos de gameplay, os dois temas, foco/teclado, redução de movimento e teste do pacote serão avaliados. O workflow gera APK debug, mas a disponibilidade de um arquivo instalável não equivale à inspeção em um telefone físico.

## 6. Limitações conhecidas durante a auditoria

- Não há dispositivo Android físico conectado ao executor. A evidência mobile atual usa Chromium/Playwright em viewports touch e o APK é compilado pelo CI.
- As capturas não medem legibilidade subjetiva ou preferência de jogadores reais; não foi feito estudo com participantes.
- A raridade e os efeitos de cartas são limitados ao catálogo atual (comum/incomum, XP e tempo). Não há arte dedicada exclusiva para cada uma das 14 cartas no catálogo; a UI não inventará ilustrações, efeitos raros ou poderes.
- As referências são usadas para extrair princípios. Os jogos, marcas, artes, layouts e animações não serão copiados.

## 7. Links internos da auditoria

- [Estado atual](../../implementacao/ESTADO-ATUAL.md)
- [Sistema atual de cartas](../../implementacao/SISTEMA-DE-CARTAS-PROFISSOES.md)
- [Padrões CSS e HTML](../../padroes-interface-css.md)
- [Direção visual do redesign](../../design-system/DIRECAO-VISUAL-PARALAXE-2026.md)
- [Decisão arquitetural UI/UX](../../arquitetura/decisoes/ADR-0001-DIRECAO-UI-UX-E-REVELACAO-DE-CARTAS.md)
