# ADR — Sorteio ponderado por raridade em pacotes de cartas

- **Status:** Proposta em PR
- **Data:** 21/12/2026
- **Contexto:** `DefinicaoDeCartaDaProfissao` já possui raridade comum/incomum, mas `abrirPacoteDeCartas` selecionava cartas com probabilidade uniforme por entrada. A raridade não afetava aquisição.
- **Decisão:** usar peso 4 para comum e 1 para incomum em sorteio determinístico sem reposição; manter três cartas por pacote. Rejeitar catálogo com IDs duplicados ou raridade inválida.
- **Alternativas:** uniformidade (rejeitada por tornar raridade puramente cosmética); garantia de raridade por slot (adiada, pois pode distorcer a composição com catálogo pequeno); pity timer (rejeitado nesta etapa por exigir estado persistido e migração).
- **Compatibilidade:** nenhum campo de save é adicionado; sementes continuam uint32, resultados continuam determinísticos e não há duplicata dentro do pacote. A taxa de concessão de pacotes, conversão de fragmentos e efeitos de cartas não mudam.
- **Balanceamento:** 4:1 é hipótese inicial explícita. Deve ser revisada com catálogo real, taxa de pacotes e cadência de descoberta; não é baseada em telemetria.
- **Validação planejada:** teste determinístico com 300 sementes, uniqueness, presença de incomuns e catálogo duplicado; Vitest/typecheck/build e CI no PR ainda pendentes.
- **Referências:** https://github.com/SCKOROT/game-design-document-creater/blob/master/references/genre-templates.md ; https://github.com/cloverwoodstudio/codex-game-dev-library/blob/main/guides/genres/idle-incremental.md .
