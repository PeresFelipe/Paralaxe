# Paralaxe — arquitetura da interface

Este documento define as regras permanentes para a interface do jogo. Toda nova alteração deve seguir estas convenções.

## Princípios

- Telas montam componentes e conectam eventos; não definem estilos de controles nem implementam regras do jogo.
- Todo botão de interface usa `Button` de `aplicativos/jogo/fonte/components/ui`. É proibido usar `<button>` diretamente em telas ou adicionar estilos de botão nelas. Os nomes públicos existentes do kit (`Button`, `Card`, `Checkbox`, `ProgressBar`, `SelectField` e `TextField`) são permitidos somente como tags JSX; variáveis, tipos e novos identificadores continuam em português.
- Cores, tipografia, espaçamentos, raios, sombras e transições vêm de `aplicativos/jogo/fonte/styles/tokens.css`. Não adicionar valores visuais hardcoded em telas ou componentes.
- Componentes de `components/ui` são genéricos e não conhecem regras, estados ou vocabulário do jogo.
- Estado, regras, operações e loop do jogo ficam em hooks, serviços e pacotes de domínio; componentes visuais só exibem dados e encaminham eventos tipados.
- TypeScript é estrito: não usar `any`; todas as props precisam de tipos explícitos.
- Cada componente reutilizável tem sua própria pasta com `Nome.tsx`, `Nome.module.css` e `index.ts`. Os componentes de UI também são exportados por `components/ui/index.ts`.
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
- A configuração do palco e seu comportamento responsivo têm testes unitários específicos em `configurarPalcoDaMasmorra.test.ts` na raiz de `fonte/`.

## Estrutura de referência

```text
aplicativos/jogo/fonte/
  components/
    ui/
      Button/
        Button.tsx
        Button.module.css
        index.ts
      Card/
        Card.tsx
        Card.module.css
        index.ts
      Modal/
        Modal.tsx
        Modal.module.css
        index.ts
      index.ts
    jogo/                 # componentes visuais específicos de Paralaxe
      IconeDoJogo/
        IconeDoJogo.tsx
        IconeDoJogo.module.css
        index.ts
      ComparacaoDeEquipamento/
        ComparacaoDeEquipamento.tsx
        ComparacaoDeEquipamento.module.css
        index.ts
      CreditosDosRecursos/
        CreditosDosRecursos.tsx
        CreditosDosRecursos.module.css
        index.ts
  features/               # composição das áreas/telas do jogo
    aplicativo-web/
      EstadoDoJogoWeb/
        EstadoDoJogoWeb.tsx
        EstadoDoJogoWeb.module.css
        index.ts
    jornada/
      MetaDaJornada/
        MetaDaJornada.tsx
        MetaDaJornada.module.css
        index.ts
    personagem/
      PainelDeAtributos/
        PainelDeAtributos.tsx
        PainelDeAtributos.module.css
        index.ts
      PainelDePrestigio/
        PainelDePrestigio.tsx
        PainelDePrestigio.module.css
        index.ts
    cidade/
      BancadaDoMercado/
        BancadaDoMercado.tsx
        BancadaDoMercado.module.css
        index.ts
      PainelDoBanco/
        PainelDoBanco.tsx
        PainelDoBanco.module.css
        index.ts
    aventura/
      BancadaDaMasmorra/
        BancadaDaMasmorra.tsx
        BancadaDaMasmorra.module.css
        index.ts
      BancadaDeCombate/
        BancadaDeCombate.tsx
        BancadaDeCombate.module.css
        index.ts
    atividades/
      TelaDeAtividades/
        TelaDeAtividades.tsx
        TelaDeAtividades.module.css
        index.ts
      IndicadorDeProgressoOcioso/
        IndicadorDeProgressoOcioso.tsx
        IndicadorDeProgressoOcioso.module.css
        index.ts
    inventario/
      GradeDoInventario/
        GradeDoInventario.tsx
        GradeDoInventario.module.css
        index.ts
    navegacao/
      PainelRapido/
        PainelRapido.tsx
        PainelRapido.module.css
        index.ts
  hooks/                  # estado local de tela e prévias derivadas
    useAplicativoDaPartida.ts
    useDistribuicaoDeAtributos.ts
  services/               # operações de aplicação, como serviços de partida
    partida.ts
  styles/
    tokens.css
  estilos.css            # reset e estilos-base da aplicação
  arte-gerada.css        # integração global dos recursos de arte
  disposicao-compacta.css # ajustes responsivos da estrutura
  tipografia.css         # tipografia compartilhada
  tema-do-jogo.css       # tema transversal e estrutura do jogo
  jornada.css            # composição visual compartilhada da Jornada
  interface-do-jogo.css  # apresentação e navegação da aplicação
```

Os diretórios podem crescer conforme novas áreas forem adicionadas; não criar pastas ou componentes sem uso real. A organização atual do monorepo permanece: `aplicativos/jogo` contém a aplicação web, e `pacotes/` contém pacotes compartilhados de domínio, conteúdo, persistência e interface.

`principal.tsx` importa as folhas globais na ordem necessária para o reset, tokens, tipografia, tema e estrutura transversal da aplicação. Estilos locais de componentes ficam em CSS Modules junto de cada componente. Regras globais são apropriadas para o shell, responsividade compartilhada e efeitos que atravessam features; novas regras específicas de um componente devem ficar no seu módulo.

`services/` reúne operações da aplicação que coordenam conteúdo e domínio. Regras canônicas permanecem em `pacotes/dominio`; componentes de tela recebem o resultado do serviço e encaminham ações.

## Camadas e fluxo de dependências

```text
aplicativos/jogo (features, hooks e composição React)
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

- Aplicamos Atomic Design de forma pragmática: `components/ui` contém controles visuais reutilizáveis; `components/jogo` contém peças específicas do universo Paralaxe; `features` compõe essas peças em fluxos completos. Não criamos átomos/moléculas sem reutilização concreta.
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
- O som fica em `aplicativos/jogo/fonte/som/`: `sons.ts` decide o que toca (função pura), `tocador.ts` é o único que fala com o Web Audio e `CamadaDeSom.tsx` o libera no primeiro toque. Nenhuma regra de domínio conhece som, toda informação sonora também aparece na tela e qualquer falha de áudio fica em silêncio.

## Verificações

Na raiz, `pnpm analisar` roda `ferramentas/verificarArquitetura.mjs` e os linters dos pacotes. O verificador impede controles nativos fora de `components/ui`, imports proibidos da persistência, React no domínio, ciclos de dependência entre pacotes e ciclos de importação runtime entre módulos locais, além de medidas/cores/tipografia/camadas/durações literais nas folhas CSS. Importações apenas de tipos são apagadas pelo compilador e não criam ciclo runtime. Breakpoints em `@media` e `@container`, e a declaração da fonte no bloco `@font-face`, são exceções técnicas explícitas.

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

As telas enviam `AlteracaoDaPartida` (`services/alteracoesDaPartida.ts`), uma transformação avaliada **dentro da fila**, sobre a última partida confirmada. Não enviar uma cópia completa calculada a partir das props: isso pode apagar progresso de outra ação. A fila serializa as gravações, verifica a identidade do personagem e só atualiza memória depois da confirmação da transação. Uma rejeição chega ao chamador sem impedir os próximos comandos. Notificações posteriores não transformam uma transação concluída em falha de gravação.

`useAplicativoDaPartida` injeta o repositório e conecta a fila ao React. `acoesDoBanco`, `acoesDaMasmorra` e `combateDaEstrada` coordenam casos de uso com as regras existentes do domínio. `useMasmorra` e `useCombateDaEstrada` mantêm somente apresentação, bloqueio de operações, relógios visuais e envio dos comandos. Tempo e semente chegam às transições por parâmetro.

O fim da reprodução visual não confirma um combate: o risco permanece bloqueado enquanto o resultado não for salvo. A confirmação deduplica chamadas da mesma reprodução; uma falha permite tentar novamente. Falhas entre a pausa do trabalho e o início de um encontro também oferecem retomada explícita. O disparo periódico revalida o risco ao executar um comando já enfileirado.

## Integridade, carregamento e estilos por funcionalidade

- A persistência verifica a integridade do agregado depois das migrações e antes de substituir um save atual. Valida estrutura, datas, números finitos, quantidades, IDs duplicados e referências entre equipamentos/habilidades. As validações existentes de Vigília e Legado continuam sendo aplicadas. Não consultar catálogos de conteúdo no adaptador nem alterar o formato histórico para organizar código.
- `EstruturaDoJogo` compõe o shell. `TelaDoPersonagem`, `TelaDeAventura`, `TelaDaCidade` e `TelaDeAtividades` carregam por `React.lazy`, com `Suspense` na área de conteúdo. Cabeçalho e navegação permanecem montados durante o carregamento.
- Todos os módulos da distribuição, imagens efetivamente exibidas, fontes e avisos de licença permanecem no pré-cache da PWA. Apenas fontes de geração e artes sem consumidor são excluídas por `globIgnores`; continuam disponíveis no repositório e na distribuição. Reavaliar essas exclusões se um arquivo passar a ser usado pela interface.
- `features/criacao/CartaoDaClasse` possui a seleção, arte decorativa e CSS Module da classe. `Button` recebe conteúdo genérico; não estiliza `.criacao-classe-*`. Preservar tokens, proporções, quadros e redução de movimento ao modificar esse componente.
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


## Limite de profundidade na validação de saves

A validação recursiva do agregado de partida aplica limite explícito de 256 níveis a todos os campos, inclusive extensões opcionais. Isso protege importação/restauração contra objetos excessivamente aninhados que poderiam esgotar a pilha JavaScript; a validação continua sem mutar o objeto e rejeita o save com erro de caminho. O limite não altera o esquema persistido nem a migração de saves legítimos, cuja estrutura é rasa.

## Visão geral de pacotes e fronteiras — consolidação do PR #31

#### Estado observado em 21/12/2026

O workspace organiza o jogo em cinco pacotes: `@paralaxe/jogo` (React/Vite e composição), `@paralaxe/dominio` (regras e estado), `@paralaxe/conteudo` (catálogos), `@paralaxe/interface` (contratos compartilhados) e `@paralaxe/persistencia` (IndexedDB, migrações e compatibilidade). Phaser atua como renderizador de cenas; React mantém navegação, HUD e controles. IndexedDB conserva partidas locais, com esquema 19 e adaptador para saves históricos.

#### Fronteiras verificadas

O verificador `ferramentas/verificarArquitetura.mjs` impõe dependências unidirecionais: domínio não depende de pacotes internos; conteúdo/interface dependem do domínio; persistência depende de domínio/interface; jogo compõe todos. Persistência é conectada apenas em `aplicativos/jogo/fonte/principal.tsx`. Núcleo não importa React nem APIs de navegador. O verificador também detecta `any`, ciclos de módulos/pacotes e violações de tokens CSS.

#### CI

`.github/workflows/validar.yml` executa idioma, testes de ferramentas, análise arquitetural, TypeScript, testes de workspace, créditos e build. Antes desta evolução, seus filtros de push e pull_request cobriam somente `main` e `develop`, deixando PRs destinados a `features/automacaoIA` sem esse workflow. Esta mudança adiciona a branch central aos dois filtros.

#### Limitações

Descrição baseada em README, manifesto, stack documentada, workflow e verificador recuperados via GitHub Connector na branch central em 21/12/2026. Não foi possível baixar o workspace nem executar comandos locais neste runtime; esta documentação não substitui validação de CI.
