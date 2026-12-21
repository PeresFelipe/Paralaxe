# Evolução contínua de gameplay — Paralaxe

## Execução 21/12/2026 — Integridade temporal da Incursão Automática

### Auditoria e base
- Repositório: `PeresFelipe/Paralaxe`.
- Branch central lida: `features/automacaoIA`.
- Arquivo de domínio consultado: `pacotes/dominio/fonte/incursaoAutomatica.ts`, blob `481a70a0fcb3fd967fc02884e38b4fea11ab6cd2`.
- Teste consultado: `pacotes/dominio/fonte/incursaoAutomatica.test.ts`, blob `81c0e2969cd9bb83abf78dd8cbe094ddca50386e`.
- `package.json` confirma `pnpm verificar` como agregador de análise, tipos, testes e créditos.
- Documentação de estado consultada: `documentacao/implementacao/ESTADO-ATUAL.md`, que descreve esquema de partida 19 e regressão de save como preocupação de compatibilidade.
- PRs abertos relacionados foram listados via GitHub Connector. PR #30 já aborda validação geral de plano serializado; esta mudança é complementar e isolada: ordem cronológica entre início, término e instante de consulta. Nenhum PR existente foi editado.
- A branch foi criada a partir de `features/automacaoIA`; nenhuma gravação foi feita na branch central.

### Problema
A consulta do resultado comparava somente `agora` com `terminaEm`. Um plano corrompido cujo término fosse anterior ao início podia ser considerado concluído, apesar de violar a linha temporal. Também não havia uma guarda explícita contra consulta antes de `iniciadaEm` quando o término persistido estava adulterado.

### Implementação
- `consultarResultadoDaIncursaoAutomatica` parseia início, término e instante atual uma única vez.
- Rejeita plano com término anterior ao início usando erro de linha temporal inválida.
- Retorna estado ainda em andamento se a consulta ocorrer antes do início ou antes do término.
- Sorteio determinístico e conteúdo de recompensas permanecem inalterados.

### Testes adicionados
- Consulta antes do início de um plano futuro: não concluída, sem sucesso e sem recompensa.
- Plano com término anterior ao início: rejeitado.
- Consulta exatamente no início: ainda não concluída.
- Consulta exatamente no término planejado: concluída.

Os testes foram escritos e relidos via GitHub Connector; não foram executados por Vitest neste runtime.

### Design e compatibilidade
O tempo é parte do estado autoritativo de uma atividade idle. Validar a ordem dos instantes evita que dados inconsistentes acelerem ou antecipem uma recompensa. A mudança é defensiva: não altera preset, duração, chance, recompensa, catálogo, economia, progressão ou esquema de save. Não adiciona relógio global nem telemetria.

### Pesquisa pública
- Machinations, *How to design idle games*, atualizado em 03/07/2024: progressão offline e recompensa temporal devem continuar coerentes com o loop ativo: https://machinations.io/articles/idle-games-and-how-to-design-them
- PlayFab / Microsoft Learn, *Consumption best practices*, consultado em 21/12/2026: economia/inventário exigem transações confiáveis quando recursos de valor são concedidos: https://learn.microsoft.com/uk-ua/gaming/playfab/pricing/consumption-best-practices
- Codex Game Dev Library, *Idle and incremental game playbook*, revisão 29/08/2026: tempo autoritativo, recompensas idempotentes, save versioning e limites offline são contratos de alto risco: https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md

### Ferramentas
- GitHub Connector: branch, PRs, commits, arquivos e gravação usados explicitamente.
- Web search: fontes públicas acima consultadas nesta execução.
- Context7/Firecrawl: dispensados; não há mudança dependente de framework ou API.
- Analytics, Figma e ferramentas de assets: dispensados; não há tracking ou recurso visual novo.

### Evidências e validação
- Commit de domínio: `db03485fc143c1e03298ce2db05c94a178eeab35`.
- Commit de teste: `c79ef046aabd6f2480da82adc803b99888f58402`.
- Compare e leitura final dos blobs serão registrados no relatório da execução.
- Vitest, `pnpm verificar`, typecheck, lint, build e playtest não executados neste runtime remoto.
- CI/checks devem ser consultados após abertura do PR; não se considera validação pendente como aprovada.
- Duração ativa de 40 minutos não pode ser medida de forma confiável neste runtime e não é alegada.

### Riscos e continuidade
A validação geral de plano persistido e campos numéricos continua coberta pelo PR #30 em separado; esta branch não altera esse PR. Após integração, executar suíte de domínio e testar migração/carregamento de save com incursão ativa. Não fazer merge nesta execução; a integração cabe à automação arquitetural.
