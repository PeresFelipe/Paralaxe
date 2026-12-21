# Evolução de Gameplay — Paralaxe

## 2026-12-21 — Contrato de extração segura versus conclusão

- Base auditada: `features/automacaoIA` @ `81c50f73215df0f0a09fc45002d9c2edfa66277b`.
- Branch de trabalho: `features/masmorra-recompensas-extracao`.
- Sistemas consultados: `pacotes/dominio/fonte/masmorra.ts`, `masmorra.test.ts`, `cartas.ts`, `documentacao/implementacao/ESTADO-ATUAL.md`, `README.md`, `package.json`.
- Achado: extração segura em ponto de recuperação permite resgatar a bolsa sem necessariamente concluir a dificuldade; bônus de primeira conclusão e recompensa do contrato dependem de `execucao.concluido`. Isso sustenta o loop risco/recompensa.
- Alteração: teste de regressão para extração segura não-final, preservando saque sem conceder ouro/XP/habilidade de primeira conclusão nem marcar contrato como concluído.
- Compatibilidade: somente teste e documentação; nenhuma mudança de regras, catálogo, save ou balanceamento.
- Pesquisa consultada em 21/12/2026:
  - Card Corner, comunicado de 16/02/2026: progresso passivo com ajustes ativos de build e recompensas de longo prazo — https://www.gamespress.com/it/Its-Not-A-Gamble-If-You-Win---Welcome-To-Card-Corner
  - SquigglyFrog Studios, 18/10/2026: bônus delimitados por estágio de dungeon — https://squigglyfrog.com/blog/dungeons-cards-and-the-ever-dreaded-monetization-question
  - AESCENDRA: Card Chronicle, devlog consultado em 21/12/2026: coleção, idle, batalhas e campanha — https://kage-studio.itch.io/aescendra-card-chronicle/devlog/1817245/aescendra-card-chronicle
- Plugins: GitHub Connector para auditoria/escrita e pesquisa web. Context7, Firecrawl, analytics, Figma e geradores de assets dispensados: mudança de teste de domínio sem dependência técnica, protótipo ou asset.
- Validação: alteração remota e diff serão confirmados. Vitest, TypeScript, lint e build locais não executados; não registrar como aprovados.
- Risco: CI deve executar a suíte antes de integrar.
