# Estado atual da implementação

## Atualização técnica — 20/12/2026

A linha de evolução atualiza a renderização de Dún Liath para Phaser 4.3.0, acrescenta cartas complementares às sete profissões e backup JSON validado para saves locais. O esquema atual da partida é 19, com migração a partir do esquema 18 e concessão retroativa dos marcos de profissão.

A CI foi modernizada para Node.js 24 e pnpm 12.3.4 por meio do `pnpm/setup` oficial, com versões de ações atualizadas e instalação congelada pelo lockfile. O pipeline inclui validação estática, tipos, testes, build, capturas responsivas, playthrough de Dún Liath e APK Android. O resultado dos workflows do commit de atualização deve ser consultado no próprio PR; esta documentação não considera uma execução pendente como aprovada.

Os testes atuais também verificam a precisão fracionária dos bônus de tempo e o combate com trabalhos pausados dentro da expedição. O playthrough registra melhor os controles visíveis em telas sem avanço; o build Gradle possui cache e repetição limitada para respostas HTTP 429.


A auditoria das branches e a consolidação da evolução técnica estão registradas em [CONSOLIDACAO-BRANCHES-2026-12-20.md](../arquitetura/CONSOLIDACAO-BRANCHES-2026-12-20.md). O PR #8 foi redirecionado para `develop`; a integração aguarda a nova CI antes de ser considerada concluída.


## Projeto

**Paralaxe** — título provisório.

## Versão

**0.1 — Fase 1: Jogo Local**.

## Marco atual

**M6 — Versão 0.1 validável: ✅ FECHADO**

Pacote seguinte em implementação nesta branch: Códice, Desafios e expansão funcional do Prestígio, descritos em [GAMIFICACAO-0.2.md](../jogo/GAMIFICACAO-0.2.md).

O M5.5 — Fundamentos de UX e o M6 — Versão 0.1 validável estão concluídos. A Versão 0.1 local possui fluxo integrado de criação de personagem, progresso automático durante a ausência, fabricação, equipamento, Mercado, Banco, combate, Serviço e Dún Liath — Fácil, usando o `EstruturaDoJogo` canônico.

O primeiro pacote de gamificação foi autorizado e aplicado à Versão 0.1 em 15/09/2026: meta opcional de fabricação na Jornada, comparação de equipamento, primeira fabricação registrada, contexto de meta no retorno sem conexão e encerramento narrativo de Dún Liath. Detalhes em [GAMIFICACAO-0.1.md](GAMIFICACAO-0.1.md). O partida passa ao esquema 10 com migração das versões anteriores. Receitas, custos, tempos, recompensas e regras de risco permanecem os mesmos.

O pacote 0.2 entrega Códice, desafios e efeitos funcionais de Prestígio. Não adicionar sistemas Conectado ou conteúdo fora deste escopo.

O disposição compacto da Versão 0.1 está registrado como experimento visual reversível em `documentacao/historico/versao-0.1/DISPOSICAO-COMPACTA-0.1.md`. O disposição anterior foi preservado em `backup/layout-0.1-740e1c5` antes da aplicação do passe.

A proposta de Interface de jogo de 15/09/2026 aplica navegação persistente com animações em quadros, molduras Dark Ages UI licenciadas, inventário de 24 espaços e distinção entre profissão consultada e tarefa em execução. Pesquisa, licenças e verificação estão em [INTERFACE-DE-JOGO-2026-09-15.md](../pesquisa/INTERFACE-DE-JOGO-2026-09-15.md). Os 78 testes e o configuração passaram; a revisão visual em navegador real permanece pendente por bloqueio de prévia neste ambiente. A proposta preserva conteúdo, esquema e regras da Versão 0.1.

A evolução de usabilidade web foi aplicada sobre a Versão 0.1, com pesquisa documentada em [USABILIDADE-DE-JOGO-WEB-2026-09.md](../pesquisa/USABILIDADE-DE-JOGO-WEB-2026-09.md). Ela adiciona PWA com cache de aplicação/artes, controles operacionais legíveis, Atividades com atalhos de materiais, progresso animado pelo navegador e painéis acessíveis por teclado. O estado anterior está preservado em `backup/web-usability-453dbba`. A instalação e o carregamento sem conexão completo ainda precisam ser conferidos em um publicação HTTPS.

Documento de fechamento do M6:

```text
documentacao/implementacao/M6-VALIDACAO.md
```

## Sequência de marcos concluída da Versão 0.1

```text
M0 — Projeto abre                         ✅
M1 — Criar e carregar personagem          ✅
M2 — Ocioso persiste e funciona sem conexão     ✅
M3 — Fabricação e equipamento               ✅
M4 — Primeiro combate completo            ✅
M5 — Dún Liath completa                   ✅
M5.5 — Fundamentos de UX                      ✅
M6 — Versão 0.1 validável                  ✅
```

## Estado técnico validado

- matriz estrutural `6 classes × 4 rotas`: **24/24**;
- análise estática sem erros;
- verificação de tipos completo;
- testes automatizados de domínio/content/persistência passando;
- compilação de produção passando;
- CI normal do repositório usado como fonte final de verdade após o fechamento documental.

## Implementado na Versão 0.1

- criação e carregamento de partida `OFFLINE`;
- seis classes e sete presentes iniciais;
- persistência IndexedDB com esquema versionado e migração automática;
- sete Profissões;
- Antiquity Print, de SciGho, integrada à marca sob CC BY 4.0; no tema de jogo, títulos e navegação operacional em Georgia para consistência de acentos; créditos acessíveis na tela de acesso e em Configurações, dentro do jogo; TTF original preservado com cache sem conexão;
- Ícones Shikashi v2, de Matt Firth (shikashipx), integrados por definitionId/SkillId em Atividades, indicadores globais, Inventário, Banco e Equipamento; créditos CC BY 4.0 e proveniência game-icons.net registrados junto aos recortes;
- arte individual de Pesca em arte em pixels fantasia sombria: GIF 480 × 270 com quatro quadros, selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- arte individual de Mineração em arte em pixels fantasia sombria: GIF 480 × 270 com seis quadros (golpe, impacto e retorno), selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- arte individual de Lenhador em arte em pixels fantasia sombria: GIF 480 × 270 com seis quadros (machado acima, corte e retorno), selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- arte individual de Herbologia em arte em pixels fantasia sombria: GIF 480 × 270 com seis quadros (coleta, colocação no cesto e retorno), selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- arte individual de Metalurgia em arte em pixels fantasia sombria: GIF 480 × 270 com seis quadros (crisol, vazamento e retorno), selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- arte individual de Forja em arte em pixels fantasia sombria: GIF 480 × 270 com quatro quadros (billet aquecido, martelo, impacto e lâmina concluída), selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- arte individual de Culinária em arte em pixels fantasia sombria: GIF 480 × 270 com quatro quadros (ingredientes, mistura, tempero e panela pronta), selecionado apenas sem preferência de redução de movimento; alternativa PNG estático via `<picture>`;
- revisão visual de 12/09/2026: sete GIFs com 400 ms por quadro (antes 600 ms), ciclos de 1,6 s ou 2,4 s; somente os atrasos dos quadros foram alterados, preservando os pixels e os PNGs estáticos. Cenas 16:9 limitadas a 224 px no computador, 192 px até 980 px, 160 px até 720 px e 128 px até 420 px de área visível, com `object-fit: contain` e URLs dos GIFs em `v=3`;
- Árvore de Prestígio do personagem com 32 nós (quatro ramos puros e quatro caminhos híbridos), estado persistido, custos/pré-requisitos e desbloqueio condicionado às sete Profissões em Prestígio I;
- ritual de Prestígio do personagem integrado à aba Personagem, com confirmação antes do reinício de nível/atributos e bloqueio enquanto houver atividade automática ou produção;
- uma atividade automática por vez;
- quatro coletas iniciais com progresso sem conexão;
- produção Ocioso determinística;
- receitas iniciais de Metalurgia, Forja e Culinária;
- comunicação visual de progresso Ocioso com ciclo atual, tempo restante, próxima conclusão e progresso de Profissão;
- equipamentos como instâncias individuais;
- reforço +1;
- Anel do Viajante funcional;
- afixos procedurais aplicados às estatísticas correspondentes;
- progressão geral 1–10 e distribuição confirmável de atributos;
- Inventário com 24 espaços, materiais até 9.999 e consumíveis/comida até 99 por pilha;
- Banco funcional com 80 espaços, depósito e retirada sem custo;
- capacidade de armazenamento respeitada em Coleta, Produção, Mercado, contrato e extração de Masmorra;
- fabricação atômico quando o resultado não cabe no Inventário;
- Mercado PNJ básico;
- Motor de Combate determinístico/seedable;
- habilidades, recarga, recursos, aviso de ataque e interrupção;
- dois espaços de consumíveis com uso manual/automático e limiares;
- Serviço — Estrada Baixa com recompensa extra idempotente no primeiro conclusão;
- penalidade monetária de derrota fora de Masmorra;
- `ExpedicaoNaMasmorra` persistível;
- rota irreversível e salas idempotentes;
- Dún Liath — Fácil com Bolsa de Expedição, desgaste, recuperação e retirada segura;
- Crúbach, Tromghiallach, Cosantóir e Fairtheoir em duas fases;
- decisão Matar/Poupar persistente;
- Registro de Suprimentos, Fragmento do Tratado e recompensas de primeiro conclusão;
- `EstruturaDoJogo` canônico com `Personagem / Atividades / Aventura / Cidade`;
- Jornada e Inventário rápido como camadas globais de continuidade;
- continuidade Ocioso em navegação segura, Preparação e retorno de risco;
- Combate e Masmorra como estados focados;
- retorno sem conexão dedicado;
- visual execução alinhado à Direção Visual 0.1 e estratégia responsiva/mobile.

## Esquema atual

```text
versaoDoEsquemaDaPartida = 11
```

- v7: Banco persistente;
- v8: normalização/migração do Anel do Viajante como equipamento real;
- v9: estado persistente da Árvore de Prestígio do personagem.
- v10: meta e histórico de fabricação da Jornada;
- v11: descobertas do Códice e desafios concluídos; migrações preservam Jornada e restante da partida.

## Observação de validação qualitativa

Um teste com jogadores humano independente continua recomendado para avaliar ritmo, clareza, resposta e sensação de jogo. Ele não foi registrado como executado automaticamente e não deve ser confundido com a suíte técnica que fechou o M6.

## Não implementar sem novo marco aprovado

- servidor;
- conta Conectado;
- Partida na Nuvem;
- Mercado P2P;
- Risco/Confiança operacional;
- Masmorra Certificada;
- Registro de Relíquias Conectado;
- PostgreSQL remoto;
- Supabase;
- Tauri obrigatório;
- expansão de conteúdo sem novo escopo definido.


## Abertura visual de cartas — branch de implementação

A implementação em features/abertura-visual-cartas introduz a seção independente Cartas, com Pacotes e Coleção. O domínio atual oferece um pacote de cartas de profissões e 21 cartas (comum/incomum); não foram criados tipos, probabilidades, raridades ou recompensas fictícias. A tela revela o resultado já persistido pelo hook, carta por carta. O estado visual da animação é transitório e não participa do save. As ilustrações originais foram adicionadas em atlas SVG com 21 cenas vetoriais, capa SVG e verso SVG. A execução visual e a captura Playwright ainda precisam ser verificadas no checkout local; esta anotação não as declara concluídas.


## Validação técnica da seção Cartas — 22/12/2026

- A análise automática de arquitetura, CSS Modules, dependências e idioma passou no commit b2338bab4da46e210f6eead6f54dda261b009a7a.
- A verificação de tipos passou nesse commit após a atualização do contrato do callback de abertura e do mock de layout.
- Os testes automatizados passaram nesse commit: 28 arquivos e 130 testes no aplicativo, incluindo os três testes de mapeamento das 21 ilustrações.
- A verificação de créditos falhou nesse commit porque os três SVGs novos ainda não tinham registros no catálogo JSON. Foram adicionados registros individuais para atlas, capa e verso; a confirmação do verificador e a compilação dependem de uma execução automática posterior.
- A matriz Playwright agora inclui as sete etapas de Cartas em sete viewports, mas ainda não foi executada e não há capturas reais anexadas.
- Não foi produzido APK nem validado Android WebView nesta branch. O empacotamento nativo é gerado durante os workflows Capacitor 8; a base atual do PR não aciona o workflow Android e não foi feito disparo manual.


## Resultado da validação automática do PR #57 — 22/12/2026

O workflow #555, associado ao commit 2fa211f9740d2f2f51de4534b18eae7c63b6133e, concluiu com sucesso todas as etapas: idioma, testes dos verificadores, análise de arquitetura/CSS/dependências, tipagem, testes automatizados, créditos/licenças e compilação de produção. Foram aprovados 28 arquivos de teste/130 testes no aplicativo e o catálogo registrou 152 recursos visuais, 29 contribuições e 29 avisos locais. O comando agregado pnpm verificar não foi invocado literalmente; suas quatro etapas constituintes foram executadas pelo workflow e passaram.

A matriz Playwright agora contém as sete etapas de Cartas, porém não foi executada contra o jogo nesta sessão. Não há capturas reais anexadas. Também não foi gerado APK nem testado Android WebView: o workflow de APK não tem a branch-base features/automacaoIA entre seus gatilhos e não foi feito disparo manual.


## Refatoração visual de Atividades — branch `features/redesign-areas-ilustradas` (22/12/2026)

Implementado nesta branch: seletor em grade ilustrada para as quatro profissões de Coleta e três de Produção; expansão do bloco consultado; nome, cena, nível, XP, barra proporcional e estado de trabalho; layouts compactos e expansivos para mobile/desktop; catálogo de recursos/receitas com apresentação em blocos; uso dos sete GIFs suavizados `*-suave.gif`, gerados por `prepararAnimacoesDeOficios.mjs` a partir dos GIFs originais durante a preparação; fallback PNG para movimento reduzido. A troca da profissão consultada continua sem acionar callbacks de início/parada.

A implementação preserva os comandos e os dados existentes na tela: trabalho principal/secundário/terciário, prioridade, prestígio, minigame, cartas equipadas, ingredientes, requisitos, busca, filtro de bloqueados, comparação de equipamento e acompanhamento da Jornada. Não houve alteração dos pacotes de domínio, conteúdo ou persistência para introduzir mecânicas.

**Validação automatizada do PR #58:** o workflow [Validar versão 0.1 — execução 51094659028](https://github.com/PeresFelipe/Paralaxe/actions/runs/51094659028) concluiu com sucesso. `pnpm analisar`, `pnpm verificar:tipos`, `pnpm testar` (27 arquivos, 127 testes), `pnpm verificar:creditos` e `pnpm compilar` passaram; junto aos testes de idioma e cadência dos GIFs. O script agregado `pnpm verificar` não foi invocado como wrapper, mas todos os seus comandos constituintes foram executados individualmente e passaram. A execução local não foi possível porque o clone deste ambiente não resolveu `github.com`.


## Continuação da refatoração visual — revisão 22/12/2026

Além da grade ilustrada em Atividades, a branch agora inclui estilos específicos para Personagem, Equipamentos, Inventário, Cidade, Aventura, Combate e Desafios. As abas de Personagem possuem faixa horizontal acessível; visão geral, peças equipadas, técnicas e bolsa receberam hierarquia visual própria. A Cidade reutiliza a cena evolutiva existente (desktop e mobile) e os ícones originais dos estabelecimentos. A visão geral da Aventura diferencia serviço, masmorra, grupo e desafios. O combate usa a paisagem existente de Aventura como contexto, e os desafios exibem progresso e estado em blocos.

A grade do Inventário recebeu estados de seleção e inspeção mais claros; os cards de profissão receberam tratamento de coleção. A implementação não alterou dados, regras ou persistência.

**Limites de escopo confirmados no código:** não existe destino independente de Cartas, Missões ou Estatísticas na navegação atual. A coleção de cartas integra Atividades; o sistema de Desafios é o destino relacionado a marcos. Não foi criado conteúdo novo para preencher essas lacunas.

**Validação:** a execução automática [#51094659028](https://github.com/PeresFelipe/Paralaxe/actions/runs/51094659028) passou por idioma, arquitetura/CSS/dependências, tipos, 127 testes automatizados, créditos/licenças e compilação de produção. A conferência estática de classes CSS Modules e tokens também passou. O ambiente local não resolveu `github.com`, portanto não houve execução local de Playwright ou WebView. `pnpm validar:visual` e `pnpm validar:visual:jornadas`, inspeção em navegador real, Android WebView e capturas de desktop/mobile permanecem pendentes.

## Integração do PR #58 — 22/12/2026

O PR [#58 — Redesenha Atividades com áreas ilustradas](https://github.com/PeresFelipe/Paralaxe/pull/58) foi integrado à branch `features/automacaoIA` no commit `7e0e7c807b3b2deca800651e65af2ddc8863050`. A integração preservou o PR #57 (Cartas), combinou os tokens CSS sem duplicação, manteve os registros de créditos e reuniu as atualizações de UX, Android, Design System, redesign e evidências. O commit da refatoração e o commit-base do PR #57 permanecem na ancestralidade do merge.

A execução automática pós-atualização [#51099900272](https://github.com/PeresFelipe/Paralaxe/actions/runs/51099900272) falhou exclusivamente na etapa de verificação do idioma das mensagens de commit: o assunto `mesclagem: integrar redesign de áreas ilustradas com Cartas` não usa um prefixo aceito pelo verificador. Os passos posteriores de análise, tipagem, testes, créditos e compilação foram ignorados nessa execução. Portanto, a validação anterior [#51094659028](https://github.com/PeresFelipe/Paralaxe/actions/runs/51094659028) continua válida para o commit anterior do PR #58, mas não comprova a compilação da árvore final integrada. Playwright visual e Android WebView continuam pendentes.
