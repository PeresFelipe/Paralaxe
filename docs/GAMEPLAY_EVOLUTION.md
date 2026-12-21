# Evolução de Gameplay — 21/12/2026

## Execução: continuidade de múltiplos trabalhos durante risco

### Base auditada
- Repositório: `PeresFelipe/Paralaxe`
- Branch central: `features/automacaoIA`
- SHA-base: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (confirmado pelo PR #33 como base da central)
- Arquivos lidos pelo GitHub Connector: `incursaoAutomatica.ts`, `incursaoAutomatica.test.ts`, `continuidade.ts`, `continuidade.test.ts`, `masmorra.ts`, `armazenamento.ts`, `package.json` e `documentacao/implementacao/ESTADO-ATUAL.md`.
- A central não contém `docs/GAMEPLAY_EVOLUTION.md` nesta base (consulta de conteúdo retornou 404); este documento é criado na branch de trabalho.
- Últimos commits observados na pesquisa do repositório incluem correção do seletor de rotas do playthrough e ajustes de navegação mobile. A listagem de commits é do repositório e não prova por si só que todos pertencem à central.

### Problema / hipótese testada
O módulo `continuidade.ts` atualiza o marco `processadoPorUltimoEm` de atividade principal, secundária e terciária ao pausar/retomar risco, preservando suas definições e `segundosRestantes`. A suíte anterior cobria principalmente a atividade principal. A regressão nova torna explícita a garantia para os três slots, evitando que alterações futuras descartem progresso parcial ou deixem um slot com relógio divergente.

### Alteração
- Adicionados testes de domínio para congelar e retomar os três slots de coleta.
- Confirma preservação de IDs selecionados, relógio alinhado e progresso fracionário parcial.
- Confirma que a pausa não muta o objeto de partida original (imutabilidade do estado).
- Nenhum código de produção, balanceamento, economia, persistência ou esquema de save foi alterado.

### Rationale de design
Idle/RPG com múltiplas linhas de produção precisa manter um contrato consistente de tempo: atividades pausadas em combate/masmorra não devem acumular offline/risco, mas também não devem perder a fração de ciclo que o jogador já investiu. O teste foca nesse contrato e protege a progressão multi-slot sem acelerar recompensas.

### Pesquisa pública — 21/12/2026
- PWR Build, “How to Make an Idle Game”, publicado 14/12/2026: aconselha modelar progresso offline e playtestar curvas/cadência, em vez de confiar apenas em timers de tela. https://pwr.build/guides/how-to-make-an-idle-game
- Codex Game Dev Library, Idle/Incremental Playbook, revisão 29/08/2026: trata tempo autoritativo, bounded offline, persistência e simulação de balanceamento como contratos de alto risco. https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md
- GameDesign.gg, “Idle and Incremental Game Design”: enfatiza progresso offline legível e retorno conectado a uma próxima decisão significativa. https://gamedesign.gg/articles/idle-and-incremental-game-design/
- PlayKovo, “Idle Game Math”, consultado nesta execução: cap offline, clock policy e simulação da cadência de compras. https://developer.playkovo.com/developers/blog/idle-game-math-cost-curves-offline-progress-prestige
- Fontes consultadas para rationale; nenhum código, asset ou balanceamento externo foi copiado.

### Integrações e ferramentas
- GitHub Connector: usado para pesquisar branch, commits, PRs, ler código/documentação, criar branch e atualizar teste.
- Pesquisa web: usada para referências atuais.
- Context7/Firecrawl/Figma/analytics/assets: dispensados; a mudança é regressão de domínio e não depende de API, protótipo, tracking ou conteúdo visual.

### Validação
- Alteração de teste gravada remotamente; commit retornado: `caef50f353336e4ef9cb4751c5760bd9fee15133`.
- Teste foi escrito, não executado neste runtime. Vitest, `pnpm verificar`, TypeScript, lint, build e playtest não executados.
- CI deve ser consultada no PR; nenhum check verde é alegado.
- Duração técnica ativa de 40 minutos não é mensurável por ferramenta disponível; não alegada.

### Próximo risco
Executar o teste e suíte completa em runner, e avaliar com dados reais de Prestígio II/slots desbloqueados se o pipeline de processamento também mantém ordem e atomicidade entre slots quando o inventário fica sem capacidade.
