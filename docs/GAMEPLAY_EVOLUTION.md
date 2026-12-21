# Evolução de Gameplay — Paralaxe

## 2026-12-21 — Regressão de cartas, fabricação e marcos de profissão

### Base auditada
Branch central `features/automacaoIA`; código de cartas consultado em `pacotes/dominio/fonte/cartas.ts` (blob `6144975f691c83a35d7d06abde658c936c95d386`), testes em `pacotes/dominio/fonte/cartas.test.ts` (blob `93a98ac5d31c708414aaefbffeda7699f25a3e45`), fabricação em `pacotes/dominio/fonte/fabricacao.ts`, catálogo em `pacotes/conteudo/fonte/cartas.ts`, GDD e `package.json`. A branch central possui um commit recente de correção do seletor de rotas do playthrough de masmorra: `018e1733332126cbe702d2d580ca733479902247` (20/12/2026).

### Escopo
Ampliação da suíte `cartas.test.ts` com cenários para:
- determinismo do pacote mesmo com catálogo em ordem diferente;
- imutabilidade da partida original e do catálogo durante abertura;
- efeito de XP da carta sobre receitas de fabricação sem mutar a definição;
- remoção de carta equipada sem perda de descobertas, pacotes ou fragmentos;
- concessão de todos os marcos de profissão atravessados em salto de nível e idempotência dos marcos já concedidos.

Nenhum motor de produção, balanceamento, save, catálogo ou economia foi alterado. A mudança aumenta cobertura dos contratos existentes, não adiciona mecânica visível ao jogador.

### Rationale
O GDD estabelece que progressão automática entrega o resultado escolhido pelo jogador, preparação deve influenciar resultado e módulos de domínio preservam regras/persistência explícitas. Cartas aplicam modificadores tanto a atividades ociosas quanto receitas. Os testes protegem determinismo, integridade de estado e recompensas por marcos contra regressões.

### Pesquisa pública
- Autocard — packs temáticos, builds e sinergias, página Steam consultada em 21/12/2026: https://store.steampowered.com/app/4187110/Autocard__Your_RPG_Adventure/ (pesquisa, sem código/arte incorporados).
- Infinite Cards — sinergias e progressão de recompensas: https://store.steampowered.com/app/3833300/Infinite_Cards/ (pesquisa, sem incorporação).
- Incremental Card Games and Idle Deckbuilders (guia consultado em 21/12/2026): https://incrementalgames.org/guides/incremental-deckbuilders (pesquisa, sem incorporação).

### Ferramentas e validação
GitHub Connector foi usado para ler arquivos, branch e PRs, criar branch e gravar arquivo. Pesquisa pública via web. Context7, Firecrawl, Figma, analytics e Notion não foram usados: não eram necessários para esta regressão de domínio e nenhum acesso foi confirmado nesta execução.

Testes foram adicionados, mas Vitest, lint, TypeScript, build e playtest local não foram executados neste runtime. Checks/CI devem ser consultados após PR. Não há medição confiável de 40 minutos de atividade técnica ativa; duração não alegada.

### Branch e status
Branch de trabalho: `features/cartas-regressao-progressao`
Base: `features/automacaoIA`
PR direcionado exclusivamente à branch central. Não fazer merge nesta execução; integração pertence à automação de arquitetura.
