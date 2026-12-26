# ADR — Linha temporal autoritativa da Incursão Automática

- **Status:** Proposta em PR
- **Data:** 21/12/2026
- **Contexto:** A consulta de resultado da Incursão Automática usava apenas o instante de término. Saves/planos inconsistentes poderiam carregar término anterior ao início, ou a consulta poderia ocorrer antes do início com término adulterado.
- **Decisão:** Parsear início, término e instante de consulta uma vez; rejeitar término anterior ao início; não concluir antes do início nem antes do término.
- **Alternativas consideradas:** confiar apenas no término persistido (rejeitada por aceitar timeline inválida); recalcular duração de todos os planos a partir do preset (deixada para validação geral do plano, evitando misturar esse contrato nesta correção).
- **Consequências:** protege a ordem temporal sem mudar chances, duração dos presets, recompensa, economia ou formato de save. Planos com timeline impossível falham explicitamente e exigem diagnóstico/recuperação pelo fluxo de save.
- **Validação:** testes de domínio escritos para antes do início, início exato, término exato e término anterior ao início. Execução Vitest/build/CI ainda pendente.
- **Referências:** Machinations, https://machinations.io/articles/idle-games-and-how-to-design-them ; Microsoft PlayFab, https://learn.microsoft.com/uk-ua/gaming/playfab/pricing/consumption-best-practices ; Idle/Incremental Playbook, https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md .
