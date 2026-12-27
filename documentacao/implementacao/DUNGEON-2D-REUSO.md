# Dún Liath: cena 2D e reaproveitamento de código

Implementação em 8/11/2026. A cena substitui o espaço reservado de arte da sala ativa. O jogador vê seu aventureiro, o encontro ou ponto de exploração e a sala concluída. Os desenhos SVG são representações esquemáticas próprias, não sprites extraídos de For the King. O combate continua sendo a simulação existente; não há combate tático por turnos nem equipe de três personagens nesta entrega.

## Primeira versão em SVG

### Código copiado

| Origem e versão auditada | Trecho utilizado | Adaptação |
|---|---|---|
| JohnVonDrashek/dungeon-crawler-now, c64ee3c6247eafd9f0efa09403b111a6925232c7 | src/systems/DungeonGenerator.ts | Arquivo copiado para fonte/terceiros; configuração da quantidade de salas, dimensões validadas, tipos compatíveis com TypeScript estrito, reinicialização determinística e embaralhamento Fisher–Yates. |
| Mesmo projeto | Estados UNVISITED, ACTIVE, CLEARED de src/systems/RoomManager.ts | Constantes extraídas e estado derivado da expedição; gerenciamento Phaser não importado. |
| itajaja/hb, fe97718def25736a4000e93efca6894530ba0c86 | src/ui/stageView/iso.ts | Fórmulas projectHex e hexCorner, constantes e vértices; tipos estruturais substituem dependências antigas. |

Ambos têm licença MIT, que permite distribuição comercial com preservação dos avisos. As licenças integrais estão junto ao código e em publico/creditos; o catálogo de créditos do jogo inclui os dois projetos. Nenhum asset desses repositórios foi incorporado. Outros motores pesquisados não são dependências desta implementação.

### Fluxo e responsabilidades

O domínio continua proprietário das conexões, encontros, recompensas, recursos, decisões narrativas e extração. visualizacaoDaMasmorra.ts utiliza a semente persistida para gerar posições estáveis para as salas existentes. Os corredores e tipos de sala do gerador importado não substituem os do Paralaxe. A interface revela apenas salas visitadas e saídas da sala atual; saídas não exploradas não exibem nomes. A navegação ocorre pelos botões existentes, respeitando resolução e restrições do domínio. Recarregar reconstitui a mesma geometria sem novo campo de save.

CenaDaMasmorra usa projeção hexagonal para o piso e um mapa expansível para reduzir ruído visual. Legendas e descrição SVG dão contexto sem depender só da cor. Não há animação automática nem novas bibliotecas de renderização.

### Verificação

Testes verificam 100 sementes, cobertura de todas as salas, posições distintas, limites, determinismo, repetição do gerador, domínio imutável, revelação parcial e validação de dimensões. Executar pnpm verificar e pnpm compilar. Para inspeção manual: iniciar uma expedição, resolver sala, escolher saída, abrir mapa, recarregar e testar extração. O gerador é apenas visual: não transforma a dungeon existente numa cópia completa de For the King.

## Revisão da cena original

A cena esquemática em SVG foi substituída pela renderização Phaser. O mapa explorado continua separado e as ações de combate e de rota são executadas pelo domínio do Paralaxe.

| Origem | Código reaproveitado | Situação |
|---|---|---|
| Dungeon Crawler Now, c64ee3c6247eafd9f0efa09403b111a6925232c7, MIT | Métodos de src/systems/AssetGenerator.ts para aventureiro, piso, paredes, inimigos e objetos. Ramo de tiles simples de src/scenes/game/GameSceneInit.ts. | Ativo. Os comandos que desenham as texturas são os originais. O laço de tiles usa os limites da sala atual. |
| Hexa Battle, fe97718def25736a4000e93efca6894530ba0c86, MIT | Projeção de src/ui/stageView/iso.ts da primeira cena. Cópias de src/ui/stageView/store.ts e src/engine/actions/action.ts para estudar a seleção de ações. | Referência em fonte/terceiros e documentacao/terceiros/hexa-battle. |
| ROT.js, 46782e248c2db9d379a5e4f13bb8323f18dff04b, BSD-3-Clause | src/rng.ts com cabeçalho de Alea e licença do repositório. | Cópia para referência em documentacao/terceiros/rot.js. |

O novo palco gera texturas com o código upstream e o motor Phaser. Phaser e EventEmitter3 são distribuídos com seus avisos MIT em publico/creditos. As escolhas de rota e eventos continuam usando a implementação existente.

## Escolhas de Dún Liath

A revisão adapta `indexCells`, `selectAction` e o ramo de execução de `selectCell` do [store do Hexa Battle](https://github.com/itajaja/hb/blob/fe97718def25736a4000e93efca6894530ba0c86/src/ui/stageView/store.ts) (MIT). O original está em `documentacao/terceiros/hexa-battle`. A adaptação em `fonte/terceiros/hexa-battle/selecaoDeAlvos.ts` substitui coordenadas por IDs de opções e indexa apenas alvos disponíveis.

Rotas, destino do Protetor e portão do chefe exibem opções e consequências antes da confirmação. A seleção é transitória. A confirmação chama os comandos de domínio e a fila de persistência existentes. Opções bloqueadas pelo requisito de item continuam visíveis com a razão do bloqueio.


## Atualização do motor — Phaser 4.3.0

Em 19/12/2026, o palco foi atualizado de Phaser 3.90.0 para Phaser 4.3.0. O motor é carregado sob demanda pelo React e permanece restrito à apresentação 2D da sala: decisões, mapas canônicos, encontros, recompensas, aleatoriedade e persistência continuam sob responsabilidade do domínio e dos serviços do Paralaxe.

- `AUTO` permite usar WebGL quando disponível e preservar Canvas como fallback do próprio Phaser.
- `Scale.FIT` e `CENTER_BOTH` ajustam o canvas ao espaço disponível sem alterar a resolução lógica da sala. `autoRound` e `pixelArt` preservam a intenção de pixel art.
- O elemento hospedeiro mantém suas dimensões enquanto o canvas está carregando. Isso permite que o Scale Manager meça o container corretamente antes de exibir a cena.
- O palco continua sem input e sem áudio; os comandos continuam nos controles acessíveis do React. O efeito do React destrói a instância Phaser no cleanup, evitando canvases órfãos ao trocar de sala.
- Nenhum formato de save, versão de esquema, regra de combate ou catálogo de conteúdo foi alterado.

### Resiliência do Playwright e build Android

O teste de navegação da masmorra seleciona ações pelo texto visível e localiza a região de escolha pelo nome acessível (`Próxima rota`, `Escolha a próxima rota` ou `Portão do Bastião`), sem acoplar o roteiro aos nomes internos dos CSS Modules. As opções são identificadas pelo estado semântico `aria-pressed`; o teste confirma que a seleção foi aplicada e que o botão de confirmação habilitou antes de avançar. A checagem de progresso consulta as opções habilitadas dessas regiões sem depender de classes de estilo. Após confirmar, o Playwright aguarda o título da sala seguinte mudar para não confundir o bloqueio transitório durante a persistência com um travamento. Em viewports touch, a seleção, a limpeza e a confirmação usam `tap`, reproduzindo a interação por toque em vez de depender apenas de clique sintético desktop. Para ações de sala, o seletor ignora controles desabilitados (como `Resolver sala` enquanto uma escolha ainda aguarda confirmação). Quando não encontra ação, seleção ou rota, anexa ao erro a lista dos botões disponíveis para distinguir falha funcional de incompatibilidade do seletor.

O build Android ativa cache Gradle e repete até três vezes a compilação quando repositórios Maven retornam falhas transitórias HTTP 429. Falhas persistentes continuam bloqueando o workflow.

### Limite do playthrough automatizado

Os mapas de Dún Liath possuem no máximo 20 salas por expedição. O Playwright reserva até duas etapas por sala (resolução e seleção de rota), mais quatro etapas de margem para decisões e retomadas, limitando a jornada a 44 etapas sem reduzir o número de salas que podem ser percorridas.

### Continuidade do trabalho durante o risco

Ao entrar em Dún Liath, os relógios de coleta e fabricação são congelados e o trabalho permanece salvo para retomada após o retorno. Esse estado não representa produção paralela durante a expedição. Por isso, a simulação de combate permite o trabalho preservado somente quando há uma expedição ativa; fora da masmorra, a restrição de interromper o trabalho antes de um combate normal permanece. O teste de domínio cobre os dois lados dessa regra.

### Validação desta migração

O teste unitário `criarOpcoesDoPalco.test.ts` verifica a escolha do renderer, o ajuste FIT, a centralização, a resolução lógica derivada da sala, o arredondamento de pixels e a ausência de input/áudio no motor. O CI da branch executa também análise estática, TypeScript, suíte de domínio/conteúdo/persistência/aplicação e build web.

Para a homologação visual final, usar Chromium e o WebView Android em larguras estreitas e largas, alternar entre salas, resolver baú/encontro, navegar para outra tela e voltar. A aprovação dos testes automatizados não substitui a conferência visual em dispositivo físico.

Referências: [Phaser 4.3.0 — changelog oficial](https://www.phaser.io/download/release/v4.3.0/changelog), [Scale Manager — guia oficial](https://www.phaser.io/oss/docs/phaser/concepts/scale-manager).

## Sala jogável e luta ao vivo — 22/12/2026

Esta revisão substitui a cena estática. As texturas procedurais de `AssetGenerator.ts` e o renderizador de tiles do Dungeon Crawler Now foram removidos; o gerador e os estados de sala continuam no mapa explorado.

| Origem | Código reaproveitado | Adaptação |
|---|---|---|
| ROT.js 2.2.1, BSD-3-Clause | `src/path/astar.ts` e `path.ts` | `fonte/terceiros/rot-js/buscaDeCaminho.ts`: função única, quatro direções, retorno em lista, TypeScript estrito. |

- `ferramentas/arte/montarSpritesDaMasmorra.py` gera heróis (32×32), inimigos (48×48), objetos, sete salas (240×144) e os cartazes de encontro em GIF e PNG 1920×1080, com os corpos dos heróis do Tiny Dungeon, da Kenney (CC0), e o restante em desenho próprio.
- `fonte/funcionalidades/aventura/masmorra/palco/palcoVivo.ts` mantém um único motor durante a expedição e remonta a cena a cada sala. O palco agora recebe toque, sem impedir a rolagem da página.
- Tudo o que se toca na sala também existe em botões. Com movimento reduzido, a cena troca de estado sem animação e os cartazes usam PNG.

### Regras

| Mecânica | Regra |
|---|---|
| Luta | Continua automática. A simulação roda antes e o registro é reproduzido; cada decisão refaz a luta a partir do instante atual. O resultado é gravado no fim. |
| Guarda | Custa 8% do Fôlego máximo, dura 1,2 s, recarrega em 4 s e atrasa a próxima ação em 0,6 s. Reduz o golpe à metade; erguida até 0,4 s antes dele, deixa passar 15% e o inimigo recebe 25% mais dano por 2 s. |
| Consumível | Os dois espaços podem ser usados na hora escolhida, além do uso automático. |
| Armadilha | Parar o marcador na faixa clara evita o dano; na faixa ao redor, ou passando devagar, o dano cai à metade. A Destreza alarga a faixa. |
| Vasculhar | Nas salas de evento, um lugar por sala: 25% nada, 10% farpas (4% da Vida), 25% Vida (8%), 25% Fôlego (20%), 15% uma sucata. |
| Sala do chefe | Depois de entrar, só se sai pelo resultado da luta. Sem isso, recarregar a página durante a luta permitiria fugir de uma derrota. |

O formato do save não mudou. Fechar o jogo no meio de uma luta a descarta: ao voltar, a sala continua por resolver.
