# Paralaxe — arquitetura da interface

Este documento define as regras permanentes para a interface do jogo. Toda nova alteração deve seguir estas convenções.

## Princípios

- Telas montam componentes e conectam eventos; não definem estilos de controles nem implementam regras do jogo.
- Todo botão de interface usa `Button` de `aplicativos/jogo/fonte/compartilhado/componentes/interface`. É proibido usar `<button>` diretamente em telas ou adicionar estilos de botão nelas. Os nomes públicos existentes do kit (`Button`, `Card`, `Checkbox`, `ProgressBar`, `SelectField` e `TextField`) são permitidos somente como tags JSX; variáveis, tipos e novos identificadores continuam em português.
- Cores, tipografia, espaçamentos, raios, sombras e transições vêm de `aplicativos/jogo/fonte/compartilhado/estilos/tokens.css`. Não adicionar valores visuais hardcoded em telas ou componentes.
- Componentes de `compartilhado/componentes/interface` são genéricos e não conhecem regras, estados ou vocabulário do jogo.
- Estado, regras, operações e loop do jogo ficam em hooks, serviços e pacotes de domínio; componentes visuais só exibem dados e encaminham eventos tipados.
- TypeScript é estrito: não usar `any`; todas as props precisam de tipos explícitos.
- Cada componente reutilizável tem sua própria pasta com `Nome.tsx`, `Nome.module.css` e `index.ts`. Os componentes de UI também são exportados por `compartilhado/componentes/interface/index.ts`.
- Não alterar lógica ou comportamento do jogo durante uma migração visual.
- Breakpoints de `@media` e `@container` permanecem literais: o CSS não permite resolver custom properties nessas condições. As medidas usadas dentro das regras continuam vindo dos tokens.

## Backup e persistência local

- O backup é um envelope JSON versionado; a aplicação valida o lote inteiro antes de gravar.
- IDs locais existentes são preservados sem sobrescrita. A restauração do IndexedDB usa uma transação única, e o esquema/limites estão documentados em `documentacao/implementacao/BACKUP-PARTIDAS-LOCAIS.md`.
- O backup é local, não sincroniza nem transmite saves para servidor.

## Renderização das cenas 2D

- React é responsável pelo shell, navegação, acessibilidade, HUD e comandos.
- Phaser 4.3.0 é uma dependência de apresentação: a cena da masmorra é carregada sob demanda e usa WebGL preferencial com fallback Canvas, escala FIT e pixels arredondados.
- O motor não define regras, estado canônico, aleatoriedade, recompensas, progresso ou persistência. Esses contratos permanecem no domínio e nos serviços TypeScript, fora do canvas.
- A troca de tela/sala deve destruir a instância Phaser no cleanup do efeito React. Não manter canvases globais ou criar uma segunda cópia do estado do jogo.
- A configuração do palco e seu comportamento responsivo têm testes unitários específicos em `configurarPalcoDaMasmorra.test.ts` em `funcionalidades/aventura/masmorra/palco/`.

## Onde cada coisa fica

Como o jogo funciona está no [fluxograma](documentacao/arquitetura/FLUXOGRAMA-DO-JOGO.md); o papel de cada arquivo, no [mapa de arquivos](documentacao/arquitetura/MAPA-DE-ARQUIVOS.md). Todo arquivo de código começa com `@file` e uma frase sobre o que ele faz; depois de criar ou renomear um, rode `pnpm mapa`.

```text
aplicativos/jogo/
  fonte/
    principal.tsx         # entrada: carrega os estilos globais e monta o jogo
    aplicativo/           # une tudo: entrada, estrutura, abas, atualização e ações da partida
    funcionalidades/      # uma pasta por assunto do jogo
      acesso, conta, selecao, criacao
      personagem/         # ficha, atributos, tecnicas, prestigio
      inventario
      atividades/         # vida-real
      aventura/           # caminhos, duelo, suprimentos, masmorra (entrada, treino, palco, sala, luta)
      cidade/             # mapa, mercado, banco, obras, codice, amizades, missoes, pedidos
      cartas, conquistas, jornada, animo, clima, retorno, avisos
      guia, glossario, notas, configuracoes, creditos
    compartilhado/        # usado por mais de uma funcionalidade
      componentes/
        interface/        # kit: Button, Card, Modal, TextField…
        jogo/             # peças com o vocabulário do jogo: IconeDoJogo…
      apresentacao/       # ícones, rótulos, tons e formatação de texto
      animacao/, som/, estilos/, ganchos/, navegacao/, partida/, preferencias/
    terceiros/            # código aberto adaptado, com a licença junto
  publico/                # imagens, sons e fontes servidos como estão
  servidor/               # código que roda no servidor
pacotes/
  dominio/fonte/          # regras: personagem, oficios, combate, masmorra, cidade, cartas, mundo
  conteudo/fonte/         # catálogos, com os mesmos assuntos do domínio
  persistencia/fonte/     # gravação no navegador e formatos antigos
  interface/fonte/        # contratos usados pelo aplicativo
ferramentas/
  verificacoes/           # conferem arquitetura, estilos, créditos, idioma e notas
  navegador/              # roteiros que abrem o jogo de verdade
  arte/                   # geram ou preparam imagens e sons
documentacao/             # todos os documentos; decisões em arquitetura/decisoes
```

Regras de lugar:

- Cada pasta de `fonte/` só importa as que estão abaixo dela: `aplicativo` → `funcionalidades` → `compartilhado` → `terceiros`. Testes podem montar várias juntas. `pnpm analisar` recusa o contrário, e também qualquer arquivo ou pasta solta em `funcionalidades/aventura/masmorra/palco/`.
- Código de um assunto só fica na pasta dele, com tela, estilo, regra de apresentação e teste lado a lado. Só vai para `compartilhado/` quando outra funcionalidade passar a usar.
- Pastas de assunto usam minúsculas com hífen. Só componentes reutilizáveis de `compartilhado/componentes` têm pasta própria com o nome do componente.
- Não criar pasta vazia para uso futuro nem `index.ts` que apenas repasse um arquivo. Os pacotes são importados somente por `indice.ts`.
- No mesmo assunto, importe com `./`; fora dele, com `@/`.

Estilos locais ficam em CSS Modules junto de cada componente. Regras globais são apropriadas para a estrutura, responsividade compartilhada e efeitos que atravessam funcionalidades, e `principal.tsx` as carrega na ordem necessária.

`aplicativo/partida/` reúne as operações que coordenam conteúdo e domínio. Regras canônicas permanecem em `pacotes/dominio`; componentes de tela recebem o resultado e encaminham ações.

## Camadas e fluxo de dependências

```text
aplicativos/jogo (telas, ganchos e composição React)
  ├── pacotes/interface (contratos/portas de entrada e saída)
  ├── pacotes/conteudo (catálogos imutáveis do jogo)
  ├── pacotes/dominio (tipos e regras sem dependência de React)
  └── pacotes/persistencia (adaptadores de armazenamento)
```

- `pacotes/dominio` não importa React, navegador ou persistência.
- `pacotes/interface` declara contratos usados pela aplicação, como o repositório de partidas locais; não contém componentes React.
- `pacotes/persistencia` implementa esses contratos. `principal.tsx` é o composition root: instancia o adaptador IndexedDB e o injeta na aplicação. Hooks/serviços recebem a porta por parâmetro e não constroem adaptadores.
- `pacotes/conteudo` guarda dados e catálogos de conteúdo; os serviços de aplicação podem consultar esses catálogos e chamar regras do domínio. Não duplicar dados canônicos em componentes.
- Dependências entre pacotes devem formar um grafo acíclico. O verificador automatizado confere isso junto das fronteiras de importação.

## Decisões e guia de implementação

- Aplicamos Atomic Design de forma pragmática: `compartilhado/componentes/interface` contém controles visuais reutilizáveis; `compartilhado/componentes/jogo` contém peças específicas do universo Paralaxe; `funcionalidades` compõe essas peças em fluxos completos. Não criamos átomos/moléculas sem reutilização concreta.
- Clean Architecture é aplicada nas fronteiras que existem no projeto: regras em domínio, serviços coordenando casos de uso, adaptadores em persistência e composição no ponto de entrada. Evite criar camadas vazias ou transferir lógica para componentes.
- As variantes adicionais de `Button` formalizam padrões visuais já usados pelo jogo (HUD, inventário, navegação, profissão e outros). Elas só recebem estado e eventos tipados; não consultam estado, conteúdo nem regras do jogo.
- Para nova ação, use `primary` para a ação principal, `secondary`/`ghost` para voltar ou cancelar e `danger` para ações destrutivas. Use uma variante oficial específica somente se o padrão se repetir e diferir visualmente. Ícones são passados pela prop `icon`; mantenha texto acessível no botão.
- Para texto, número ou seleção, use `TextField`/`SelectField` com rótulo e estado de erro/ajuda; não monte controles nativos nas telas. Use `ProgressBar` para progresso linear e `Modal`/`Card` quando o padrão corresponder ao componente existente.
- `@/` aponta para `aplicativos/jogo/fonte`; use-o em imports internos longos. Imports entre pacotes usam os nomes `@paralaxe/*` definidos nos manifestos.
- `rotulosDaInterface.ts` centraliza rótulos e mensagens técnicas repetidos. Textos narrativos e conteúdo exclusivo de um recurso permanecem junto ao catálogo/feature correspondente; não extraia frases únicas para um catálogo global.
- `/ui-kit` é uma vitrine de desenvolvimento dos componentes e estados. O ponto de entrada só a monta em `DEV`; ela não é uma tela de jogo nem parte do build de produção.
- Não foi criado um componente de layout genérico separado (Stack/Row/Grid): as composições atuais usam poucos padrões distintos, e o shell/responsividade já são compartilhados nas folhas globais. Extraia um quando a mesma composição concreta surgir em áreas independentes.
- Estado transitório de interação (seleção, confirmação, envio pendente e erro visível) pertence ao hook/feature que executa a ação. O domínio continua puro; telas capturam falhas na fronteira assíncrona e mostram mensagens com `role="alert"` ou `role="status"`. Mensagens técnicas realmente repetidas ficam em `rotulosDaInterface.ts`; mensagens de regras continuam vindo do domínio.
- Números de balanceamento e definições do jogo pertencem a `pacotes/conteudo` e regras canônicas a `pacotes/dominio`, não a CSS/UI. A camada visual não cria cópias editáveis desses valores.
- Recursos distribuídos são associados a uma atribuição em `catalogoDeCreditos.json`; `pnpm verificar:creditos` confere cobertura, avisos locais e links em HTTPS. Os dois PNGs de ambientação e a URL segura do perfil do autor foram incluídos na correção desta revisão.
- O som fica em `aplicativos/jogo/fonte/compartilhado/som/`: `sons.ts` decide o que toca (função pura), `tocador.ts` é o único que fala com o Web Audio e `aplicativo/som/CamadaDeSom.tsx` o libera no primeiro toque. Nenhuma regra de domínio conhece som, toda informação sonora também aparece na tela e qualquer falha de áudio fica em silêncio.

## Verificações

Na raiz, `pnpm analisar` roda `ferramentas/verificacoes/verificarArquitetura.mjs` e os linters dos pacotes. O verificador impede controles nativos fora de `compartilhado/componentes/interface`, imports proibidos da persistência, React no domínio, pastas fora do lugar, dependências na direção errada, ciclos de dependência entre pacotes e ciclos de importação runtime entre módulos locais, além de medidas/cores/tipografia/camadas/durações literais nas folhas CSS. Importações apenas de tipos são apagadas pelo compilador e não criam ciclo runtime. Breakpoints em `@media` e `@container`, e a declaração da fonte no bloco `@font-face`, são exceções técnicas explícitas.

Comandos da raiz:

```sh
pnpm desenvolver
pnpm compilar
pnpm analisar
pnpm verificar:tipos
pnpm testar
pnpm verificar
```

`pnpm verificar` também valida atribuições e licenças dos recursos. Ao acrescentar uma dependência, atualize o manifesto e o lockfile; não faça uma instalação só para alterar a organização do código.

## Migração visual

1. Manter os tokens como fonte única dos valores visuais compartilhados.
2. Compor telas com os componentes de UI, classificando ações principais, secundárias, destrutivas e discretas.
3. Extrair um componente somente quando houver reutilização real; variantes específicas do jogo devem ser oficiais e documentadas.
4. Remover regras antigas sem uso ao alterar uma área da interface.
5. Preservar funções, estado, navegação, regras e conteúdo do jogo durante todo o trabalho visual.

## Comandos e confirmação de gravação

As telas enviam `AlteracaoDaPartida` (`compartilhado/partida/alteracoesDaPartida.ts`), uma transformação avaliada **dentro da fila**, sobre a última partida confirmada. Não enviar uma cópia completa calculada a partir das props: isso pode apagar progresso de outra ação. A fila serializa as gravações, verifica a identidade do personagem e só atualiza memória depois da confirmação da transação. Uma rejeição chega ao chamador sem impedir os próximos comandos. Notificações posteriores não transformam uma transação concluída em falha de gravação.

`useAplicativoDaPartida` injeta o repositório e conecta a fila ao React. `acoesDoBanco`, `acoesDaMasmorra` e `combateDaEstrada` coordenam casos de uso com as regras existentes do domínio. `useMasmorra` e `useCombateDaEstrada` mantêm somente apresentação, bloqueio de operações, relógios visuais e envio dos comandos. Tempo e semente chegam às transições por parâmetro.

O fim da reprodução visual não confirma um combate: o risco permanece bloqueado enquanto o resultado não for salvo. A confirmação deduplica chamadas da mesma reprodução; uma falha permite tentar novamente. Falhas entre a pausa do trabalho e o início de um encontro também oferecem retomada explícita. O disparo periódico revalida o risco ao executar um comando já enfileirado.

## Integridade, carregamento e estilos por funcionalidade

- A persistência verifica a integridade do agregado depois das migrações e antes de substituir um save atual. Valida estrutura, datas, números finitos, quantidades, IDs duplicados e referências entre equipamentos/habilidades. As validações existentes de Vigília e Legado continuam sendo aplicadas. Não consultar catálogos de conteúdo no adaptador nem alterar o formato histórico para organizar código.
- `EstruturaDoJogo` compõe o shell. As peças fixas ficam em `estrutura/` (`BarraSuperior`, `BarraLateral`, `AvisoDoJogo`, `PaineisRapidos`) e as etapas de Dún Liath em `masmorra/` (`EntradaDaMasmorra`, `PreparacaoDaExpedicao`, `IncursaoEmAndamento`, `BolsaDaExpedicao`); `BancadaDaMasmorra` cuida só da sala em jogo. `TelaDoPersonagem`, `TelaDeAventura`, `TelaDaCidade` e `TelaDeAtividades` carregam por `React.lazy`, com `Suspense` na área de conteúdo. Cabeçalho e navegação permanecem montados durante o carregamento.
- Todos os módulos da distribuição, imagens efetivamente exibidas, fontes e avisos de licença permanecem no pré-cache da PWA. Apenas fontes de geração e artes sem consumidor são excluídas por `globIgnores`; continuam disponíveis no repositório e na distribuição. Reavaliar essas exclusões se um arquivo passar a ser usado pela interface.
- `funcionalidades/criacao/CartaoDaClasse` possui a seleção da classe; a arte vem de `funcionalidades/criacao/ArteDaClasse`, que usa as folhas de `funcionalidades/aventura/duelo/lutadores` sempre em ampliação inteira. `Button` recebe conteúdo genérico; não estiliza `.criacao-classe-*`. Preservar tokens, proporções, quadros e redução de movimento ao modificar esse componente.
- Testes de concorrência e falha exercitam a fila/casos de uso; testes semânticos renderizam HTML. Testes estáticos de CSS continuam úteis para tokens/cascata, mas não substituem verificação visual em navegador.


## Fronteiras obrigatórias de dependência

O verificador de arquitetura aplica a seguinte matriz ao código-fonte e aos manifestos do workspace:

| Origem | Dependências internas permitidas |
| --- | --- |
| `@paralaxe/dominio` | Nenhuma |
| `@paralaxe/conteudo` | `@paralaxe/dominio` |
| `@paralaxe/interface` | `@paralaxe/dominio` |
| `@paralaxe/persistencia` | `@paralaxe/dominio`, `@paralaxe/interface` |
| `@paralaxe/jogo` | Domínio, conteúdo, interface e persistência |

O domínio, conteúdo e contratos não podem importar React nem acessar APIs do navegador. O domínio permanece sem dependências externas de infraestrutura. A persistência é conectada no único ponto de composição, `aplicativos/jogo/fonte/principal.tsx`. Ciclos de módulos e pacotes são proibidos.

A checagem CSS ignora comentários e mantém exceções somente para breakpoints em `@media`/`@container`, nos quais custom properties não podem ser usadas. Medidas negativas, cores, tipografia, pesos, camadas e durações em regras comuns devem referenciar tokens definidos em `styles/tokens.css`.


## Seção independente Cartas

A navegação principal inclui o destino cartas, independente de Atividades. A tela é responsável apenas por apresentação, filtros, seleção e comandos tipados. O hook da partida chama o domínio para abrir o pacote e retorna o resultado somente após a persistência; o componente não calcula recompensas. Consulte documentacao/implementacao/CARDS_OPENING.md para fluxo, atlas de arte e limitações atuais.

## Limite de profundidade na validação de saves

A validação recursiva do agregado de partida aplica limite explícito de 256 níveis a todos os campos, inclusive extensões opcionais. Isso protege importação/restauração contra objetos excessivamente aninhados que poderiam esgotar a pilha JavaScript; a validação continua sem mutar o objeto e rejeita o save com erro de caminho. O limite não altera o esquema persistido nem a migração de saves legítimos, cuja estrutura é rasa.

## Uma aba por vez

`abas/disputaDoJogo.ts` usa a trava do navegador (`navigator.locks`) para que só uma aba tenha a partida aberta. Sem isso, duas abas gravariam o mesmo personagem e a última apagaria o progresso da outra. Quem chega depois vê a tela de `UmaAbaPorVez` e pode tomar a vez; a aba anterior se desmonta e volta a esperar. Navegadores sem a trava jogam sem essa proteção.

## Relógio do trabalho

O progresso conta segundos inteiros. `obterInstanteProcessado` guarda até onde o relógio foi contado, e a fração que sobra entra na atualização seguinte: o jogo aberto rende o mesmo que o fechado.
