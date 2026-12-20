# Redesign UI/UX Paralaxe — 20/12/2026

## Estado desta entrega

Implementado na branch `redesign/paralaxe-cozy-ux-2026-12-20`, a partir de `develop` (base `189dacaab83b872ae13e68afaa3d3dcb4f029269`). Esta etapa é um redesign incremental de acabamento global: mantém o shell, telas, ações e modelos existentes e acrescenta uma camada visual carregada depois das folhas atuais.

## Auditoria inicial

- Aplicação React + TypeScript com Vite, monorepo pnpm e separação domínio/conteúdo/persistência/interface.
- Estado da partida e regras centralizados nos pacotes de domínio; persistência local IndexedDB com compatibilidade de saves legados.
- UI em `aplicativos/jogo/fonte`; estilos globais em tokens, tema, layout, interface do jogo e regras responsivas; estilos CSS Modules por feature.
- Shell possui cabeçalho de personagem e recursos, destinos principais, subnavegação contextual e barra de continuidade/atividade.
- Áreas principais documentadas no UX-GDD: Personagem, Atividades, Aventura, Cidade e Jornada; telas complementares incluem inventário, banco, mercado, fabricação, grupo, masmorra e opções.
- O código já traz adaptação mobile, áreas seguras, navegação inferior, estilos de landscape, kit de UI e capturas Playwright. A intervenção preserva isso em vez de substituir o sistema.
- Estado Git remoto inspecionado; branch de trabalho isolada da `develop`. Nenhum arquivo local foi descartado nem alteração de gameplay/salvamento feita.

## Direção visual aplicada

**Conceito:** “refúgio de fantasia em movimento” — superfície escura de pedra/pinho com calor dourado, luz de cena discreta e cartões com elevação leve. O estilo preserva a atmosfera medieval existente e reduz aparência de dashboard através de bordas semânticas, brilho contextual, hierarquia editorial, imagens de cena mais envolventes e microfeedback.

- Mantém paleta e temas semânticos atuais, incluindo tema claro; usa tokens existentes em vez de duplicar valores fixos.
- Títulos de área ganham ritmo e separador de acento; conteúdo tem espaçamento responsivo e textos balanceados.
- Recursos do HUD recebem contraste, contagem tabular e superfície mais rica.
- Painéis, cartões e cenas passam a compartilhar linguagem de borda, raio, gradiente e sombra.
- Seleção contextual é destacada com cor semântica; navegação inferior e barra de continuidade recebem acabamento consistente.
- Foco de teclado fica mais visível; botões e interações recebem feedback curto, sem efeitos excessivos.
- Movimento CSS limitado a entrada de avisos e zoom suave em hover desktop. Redução de movimento é respeitada globalmente.
- Alvos de toque são elevados para cerca de 44–48 px, mantendo os tokens do projeto; subnavegação é scroll-snap no mobile.
- Sem novas dependências ou gameplay; não foram baixados novos assets nesta etapa. Artes e ícones existentes seguem seus créditos atuais em `CREDITOS.md`.

## Segunda rodada de refinamento por tela

- `features/atividades/TelaDeAtividades/TelaDeAtividades.module.css`: oficina com linha de luz discreta, estado ativo com indicador pulsante (reduzido por `prefers-reduced-motion`), seleção de trabalho atual mais legível e cartas de profissão com acento de raridade comum/incomum.
- `features/aventura/BancadaDeCombate/BancadaDeCombate.module.css`: superfície de combate e inimigo com contexto de ameaça, barra de tempo com preenchimento mais suave, aviso e resultado semanticamente destacados e registro colorido por tipo quando o domínio já fornece esse tipo.
- `features/inventario/GradeDoInventario/GradeDoInventario.module.css`: slots quadrados com estado selecionado, feedback tátil sutil, slots vazios menos chamativos e painel de inspeção integrado à linguagem de superfície.
- `features/jornada/MetaDaJornada/MetaDaJornada.module.css`: diário de jornada em painel de registro, seleção de opção com ênfase de borda e barra de progresso customizada sem alterar os valores do domínio.
- `redesign-visual-2026.css`: refinamento complementar da ficha (tiles de XP/pontos/coleção, domínio de ofícios e equipamento selecionado), técnicas, preparação de combate e cenas de risco, cidade e aventura usando os identificadores/classes já presentes.
- Os componentes React e callbacks permanecem os existentes; nenhuma mecânica, texto de regra, custo ou persistência foi alterado.

## Arquivos

- `aplicativos/jogo/fonte/redesign-visual-2026.css`: nova camada global de acabamento responsivo, superfícies, foco e microinterações. Espaçamentos, tamanhos, camadas e duração usam os tokens do design system.
- `aplicativos/jogo/fonte/principal.tsx`: importa a camada final após estilos base e sobrescritas Android, sem modificar o fluxo de montagem React.
- `documentacao/implementacao/REDESIGN-UI-UX-2026-12-20.md`: auditoria, direção visual, alcance e limitações.
- `docs/THIRD_PARTY_ASSETS.md`: registro central de procedência, licença e estado de assets/código externos (ver créditos detalhados e avisos preservados).

## Pesquisa de referências e licença

A pesquisa usou como referências de princípios, não como reprodução visual:
- `Stardew Valley`: separação da área jogável e HUD por plataforma, com adaptação específica a mobile/desktop (referência acadêmica de portabilidade de UI; ver fonte no relatório).
- `Kenney UI Pack`: 400+ sprites e fontes vetoriais, CC0 1.0, uso comercial permitido. Avaliado como candidato futuro; não baixado nem incorporado, pois o Paralaxe já distribui UI licenciada e esta etapa evitou misturar estilos.
- `LottieFiles`: Lottie Simple License permite uso comercial, modificação e distribuição de animações públicas com obrigação de conservar os termos da licença; atribuição opcional/recomendada. Conteúdo premium e criação via planos têm termos separados. Nenhuma animação Lottie foi baixada ou incorporada.

## Validação e limites

- Auditoria de estrutura, fontes de estilo, design tokens, shell e UX-GDD concluída por inspeção do repositório remoto. O PR #9 aciona os workflows de validação, build Android e capturas visuais.
- Pesquisa de referência e verificação documental das páginas de licença citadas concluídas.
- No HEAD `8836948` (20/12/2026), o workflow `Validar versão 0.1` concluiu com sucesso: instalação congelada, verificação de idioma, verificador de idioma, cadência dos GIFs, análise de arquitetura/CSS/dependências, TypeScript, testes automatizados, créditos/licenças e compilação de produção passaram.
- O workflow `Build Paralaxe Android APK` concluiu com sucesso no mesmo HEAD: compilação web, sync Capacitor, APK debug e verificação de assinatura passaram. O artefato `paralaxe-android-apk-debug` está publicado no run 50639043651 e expira em 03/01/2027.
- O workflow de capturas responsivas está em execução no HEAD `8836948`; a compilação de preview e instalação Playwright/Chromium passaram, captura desktop/tablet/mobile ainda não finalizou na última consulta.
- No run visual `50639043745` (HEAD `8836948`), as 35 capturas de 5 viewports concluíram com sucesso e foram publicadas. O playthrough Debug falhou por erro no próprio script de teste: `ReferenceError: nome is not defined` em `confirmarRota`; o parâmetro correto é `salaAnterior`. Corrigido no commit seguinte, para permitir que a expedição automatizada prossiga e revele possíveis falhas reais.
- Teste manual em aparelho Android real, leitura com acessibilidade e avaliação visual humana em diferentes proporções continuam pendentes.
- O redesign cobre globalmente o shell e as superfícies/telas existentes; não refaz integralmente os layouts específicos de cada feature, nem cria novo cenário animado ou sprites. O passo seguinte de refinamento deve revisar telas em capturas reais e ajustar CSS Modules feature por feature.

## Princípios preservados

- Nenhuma mecânica de gameplay, progressão, regra de domínio ou API alterada.
- Nenhum formato de save, banco IndexedDB ou migração alterado.
- Sem dependência nova e sem chamada externa runtime.
- Web e Android continuam na mesma aplicação responsiva; comportamento mobile usa CSS e áreas seguras existentes.
- Documentação e registro de assets atualizados.


## Continuação do trabalho e correções de CI — 20/12/2026

A nova execução automatizada do HEAD `b4f6334` encontrou dois bloqueios que foram identificados para correção antes de prosseguir:

- O verificador de idioma recusou os novos CSS Modules por estarem adicionados dentro da pasta de código `features/` (nome de diretório legado em inglês). Os estilos específicos de Cidade e Aventura foram movidos para um CSS Module de nome português na raiz da fonte e os imports ajustados, mantendo classes e regras visuais.
- A renderização de layout em teste usava um callback vazio para a ação de abrir pacote, mas o contrato agora retorna um resumo de cartas. O teste passou a fornecer um resultado mock tipado com arrays vazios e zero fragmentos; não executa nem altera gameplay.

Os workflows no HEAD `b4f6334` falharam antes de completar a validação/build: CI de idioma identificou os dois caminhos e o TypeScript apontou incompatibilidade no mock `ContratosDeLayout.test.ts`. Esta correção foi feita nesta etapa; a confirmação final depende dos workflows disparados pelo commit corretivo. A documentação e PR devem refletir os novos resultados quando disponíveis.


## Auditoria de arquitetura/CSS da última execução

O workflow `Validar versão 0.1` no HEAD `a1c60f2` avançou além da verificação de idioma e compilação TypeScript, mas o verificador arquitetural/CSS apontou que a barra de progresso de coleção usava diretamente o elemento HTML `<progress>` fora do kit UI e que estilos recém-refinados continham medidas/durações literais em CSS Modules. A barra foi trocada pelo componente compartilhado `ProgressBar` (mesma semântica e valor, sem alteração da lógica de jogo). Medidas de layout e duração de revelação agora usam tokens semânticos novos/atuais; tokens foram registrados no design system. Também foram identificadas ocorrências preexistentes de medidas literais no módulo de Atividades, tratadas nesta revisão de consistência. O próximo workflow deve confirmar se o conjunto completo de verificadores passa.


## Segunda rodada de consistência de tokens

O último CI ainda identificou medidas literais no CSS Module da coleção de cartas e em algumas bordas/tamanhos do acabamento global. Também apontou um token corrompido pela substituição textual automatizada (`--ui-dimension-9var(...)`), que causava erro de minificação Lightning CSS. Corrigido para o token de dimensão de arte/coluna e substituídas medidas restantes por tokens semânticos (incluindo dimensões de modal e carta compacta e duração final do stagger). O resultado deve ser validado novamente pelos workflows; não considerar build aprovado até a conclusão dos novos runs.


## Ajuste final de nomes de tokens

O CI detectou que três tokens semânticos que eu havia proposto já existiam no sistema (`--ui-size-layout-reading-compact`, `--ui-size-layout-reading-wide` e `--ui-size-dialog-lg`). Removi as declarações duplicadas e mantive o CSS usando as definições canônicas existentes. As novas dimensões de carta compacta e tempos de revelação permanecem declaradas. A validação é reexecutada no commit seguinte.


## Correção do token de coluna após minificação

A compilação APK no HEAD `f51896c` detectou outra ocorrência corrompida pela troca automática de medidas: `192px` no grid de cena da Atividade virou `19var(--ui-size-border-strong)`. Corrigido para o token existente `--ui-dimension-192px`. O CI desse commit já passou por idioma, arquitetura/CSS e testes e chegou à compilação de produção, que falhou na minificação por essa expressão; os novos workflows vão validar a correção.


## Correção de minificação no HEAD `c5002f7` — 20/12/2026

A validação, TypeScript, 112 testes automatizados, créditos/licenças e análise arquitetural/CSS passaram no HEAD `c5002f7`, mas a compilação de produção e os workflows de APK/capturas falharam na etapa de minificação CSS. O log isolou um token malformado no grid de cartas do CSS Module de Atividades (`var(--ui-dimension-var(--ui-dimension-180px))`), resíduo de substituição automatizada. Corrigido para `var(--ui-dimension-180px)`, mantendo o mesmo valor de layout. A compilação, APK e capturas precisam ser revalidados no commit corretivo; nenhum resultado desses workflows será considerado aprovado antes disso.


## Revisão visual das capturas responsivas — 20/12/2026

A revisão humana inicial do artefato de capturas do run `50641174620` (HEAD `d3760e9`) identificou um problema de layout na coleção de cartas de Ofícios, visível no viewport desktop 1440×900: a faixa de ações (`Abrir pacote` e `Reunir 3 fragmentos`) ficava comprimida numa coluna estreita, com quebra de texto quase vertical. A causa era o grid de três colunas da faixa de progresso/recursos/ações que, entre 561 e 900 px de largura disponível, mantinha as ações como terceiro item implícito.

Correção visual: até 900 px de largura disponível, a faixa passa a usar uma coluna para progresso, recursos e ações; os botões podem dividir espaço horizontal com flex-wrap, têm largura mínima controlada e altura tátil de 48 px, sem texto vertical. A regra mobile já existente até 560 px conserva os botões em pilha de largura integral. Nenhum callback, regra de cartas, custo, recompensa ou persistência foi alterado.

A captura que motivou a correção é uma revisão visual humana do artefato de CI; os workflows do novo commit precisam confirmar compilação e testes. O erro de playthrough da masmorra permanece adiado conforme prioridade atual.
\n\n## Regressão de layout protegida por teste — 20/12/2026\n\nAdicionado contrato em `ContratosDeLayout.test.ts` para proteger o ajuste responsivo da coleção: abaixo de 900 px a faixa deve passar a uma coluna e os botões devem preservar altura tátil, permitir flex-wrap e não impor largura mínima que provoque texto vertical. O workflow `Validar versão 0.1` no commit `a66d5cd` passou; o workflow de capturas visuais/playthrough para esse mesmo commit ainda está em execução. A validação do teste recém-adicionado será feita pelo CI deste commit.\n

## Reparo do teste e preservação do CSS da coleção — 20/12/2026

O CI do HEAD `0bccc17` detectou sequências `\\n` gravadas literalmente no bloco do teste de layout, causando falha de sintaxe TypeScript/Oxlint e bloqueando a compilação web e APK. Ao reparar o teste, uma atualização intermediária também alterou incorretamente parte do CSS existente da coleção; esta correção restaura a estrutura completa do CSS Module a partir do commit anterior validado e reaplica somente o ajuste intencional: faixa responsiva de uma coluna abaixo de 900 px e ações em largura completa de linha, com botões flexíveis e altura de toque mínima. O teste agora é formatado com quebras reais de linha. A nova execução do CI precisa confirmar a correção antes de declarar build/testes verdes.


## Ajuste do playthrough da masmorra — 20/12/2026

O workflow visual no HEAD `a0f66b9` produziu as 40 capturas responsivas (5 viewports × 8 estados), sem overflow horizontal, e publicou o artefato. O APK Android debug e a validação de versão também passaram. O playthrough isolado, porém, parou em `Portão Quebrado` por uma falha do próprio script de automação: as escolhas da expedição são renderizadas em um `<section>` acessível com botões `aria-pressed`, mas o seletor de teste exigia um `role=region` que o componente não declara. Isso gerava falso negativo de “sem ação” embora os controles estivessem visíveis (`Seguir adiante`, `Confirmar escolha`, `Limpar seleção`).

Correção: a rotina automatizada agora localiza a seção que contém as opções selecionáveis e escolhe a última seção visível pertinente, sem exigir uma role ARIA inexistente. A mudança é apenas no teste browser; não altera a interface, o domínio, gameplay ou persistência. Os novos workflows precisam confirmar a conclusão do playthrough em desktop e celular antes de fechar a validação.


Ajuste do seletor no playthrough browser está no commit `5f80693`. O CI precisa ser disparado sobre esse HEAD e confirmar o resultado; não reutilizar a conclusão dos runs anteriores para declarar esta correção validada.


## Refinamento da ficha de Personagem — 20/12/2026

A tela real de Personagem agora utiliza um CSS Module próprio na raiz da aplicação para organizar a visão geral, a navegação entre seis abas, o resumo de ofícios, equipamentos e técnicas. A navegação horizontal preserva todos os destinos em telas estreitas, sem comprimir os rótulos; a visão geral separa o retrato/equipamento em uso dos indicadores de legado e do domínio dos ofícios; métricas usam números tabulares e superfícies semânticas; equipamento e técnicas têm estados selecionados e foco visual mais claros. Em mobile, a ficha empilha retrato e resumos, usa uma coluna para equipamentos e mantém alvos de toque de 44–48 px.

A alteração reaproveita Button, Card, IconeDoJogo, os dados da partida e callbacks existentes. Não adiciona ações, níveis, atributos, efeitos, regras de equipamento ou persistência. O CSS respeita prefers-reduced-motion e não introduz assets/dependências de terceiros. Validação automatizada desta revisão: pendente dos workflows disparados pelo novo commit; revisão em aparelho Android físico continua pendente.


## Correção da convenção de commits e status da CI — 20/12/2026

A primeira execução do workflow `Validar versão 0.1` para a árvore visual da ficha falhou exclusivamente no passo inicial de verificação de idioma das mensagens de commit: o prefixo `feat(ui)` não pertence à lista portuguesa permitida (`funcionalidade`, `correcao`, `refatoracao`, `documentacao`, `teste`, `infraestrutura`, `desempenho`, `estilo`, `acessibilidade`, `integracao`). A mensagem do commit foi normalizada para `estilo: refinar ficha responsiva do personagem`, preservando exatamente a mesma árvore de código. O workflow Android APK para essa mesma árvore concluiu com sucesso; tipos, testes, análise CSS, créditos e build de produção não chegaram a executar no job que falhou e aguardam nova CI. O workflow visual/playthrough ainda estava em execução na última consulta. Não considerar a validação completa até que os novos checks do HEAD revisado terminem.


## Sincronização do playthrough com a persistência — 20/12/2026

As capturas responsivas do workflow foram concluídas, mas o playthrough parou em Pátio Afundado: as opções e a ação de confirmação já estavam renderizadas, enquanto o script verificava a lista de rotas habilitadas durante a janela em que a persistência assíncrona mantinha os botões desabilitados. O roteiro agora aguarda uma opção `button[aria-pressed]` visível e habilitada após acionar `Resolver sala`, antes de consultar/selecionar a rota. A correção é exclusiva do teste browser e não toca no domínio, nas regras da masmorra ou no IndexedDB. A validação integral e o playthrough precisam ser repetidos no novo HEAD.


## Tokenização do detalhe de profundidade da ficha — 20/12/2026

A análise arquitetural apontou o valor literal de camada `z-index: -1` usado pelo brilho de fundo do retrato. Ele foi centralizado como `--ui-z-surface-decoration` em `styles/tokens.css` e aplicado ao pseudoelemento do CSS Module da ficha; a profundidade permanece igual, sem adicionar regras ou dependências. A CI seguinte deve confirmar novamente os verificadores e a compilação.


## Refinamento da navegação em tablet — 20/12/2026

A captura 1024×768 revelou que o rótulo “Personagem” quebrava no trilho lateral compacto. A navegação em tablet paisagem (981–1250 px) agora usa ícones isolados, com os nomes mantidos em `aria-label` e `title`; o tablet retrato (721–980 px) continua com os quatro destinos em faixa horizontal. Nenhum destino ou ação foi removido.


## Refinamento mobile de pacotes e cartas — 20/12/2026

A captura em dispositivos estreitos mostrou a grade de revelação excessivamente comprimida e o rótulo do botão Fechar quebrando. Até 560 px, as três cartas agora são apresentadas em uma única coluna, com título mais legível e altura da ação de fechamento protegida; o diálogo conserva rolagem vertical interna e o rodapé “Guardar descobertas” continua acessível após a rolagem. O restante do fluxo (raridade, nova/duplicata, profissão, descrição, efeito e fragmentos) permanece ligado ao mesmo resultado de domínio. prefers-reduced-motion continua sem animação de entrada.


## Resultado final validado — 20/12/2026

O HEAD `4db2b1c18e9adcbe0f7d4a26d4f99b0361b250cc` concluiu com sucesso os três workflows do GitHub Actions. A validação estática [50650652196](https://github.com/PeresFelipe/Paralaxe/actions/runs/50650652196) aprovou idioma, arquitetura/CSS/dependências, tipos, testes automatizados, créditos/licenças e compilação de produção. O workflow Android [50650652233](https://github.com/PeresFelipe/Paralaxe/actions/runs/50650652233) compilou o jogo web, sincronizou o Capacitor, gerou o APK debug, verificou a assinatura e publicou o artefato `paralaxe-android-apk-debug`. O workflow visual [50650652297](https://github.com/PeresFelipe/Paralaxe/actions/runs/50650652297) gerou 40 de 40 capturas em cinco viewports (390×844, 430×932, 768×1024, 1024×768, 1440×900), com oito estados por viewport e nenhuma rolagem horizontal indevida. O playthrough de Dún Liath também passou: 146 capturas, zero erros de página, zero erros de console e zero overflow horizontal.

A inspeção visual das evidências confirmou: (1) ficha de personagem reorganizada em desktop e celular; (2) navegação lateral sem rótulos quebrados no tablet paisagem; (3) pacote de cartas com uma coluna até 560 px, botão Fechar legível e cards com raridade, profissão, nova descoberta/duplicata, efeito e índice; (4) cidades, aventura, jornada e inventário registrados nas jornadas visuais. O artefato `paralaxe-evidencias-visuais-dungeon` está disponível no run 50650652297.

**Limitação remanescente:** não foi possível executar interação manual em aparelho Android físico neste ambiente; o APK e as dimensões simuladas foram validados na CI. Não foram introduzidas dependências nem assets externos novos, portanto não há novas atribuições/licenças a acrescentar. As regras de gameplay, sorteios, recompensas, saves e persistência permaneceram intactas.
