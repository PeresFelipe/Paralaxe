# Evolução arquitetural — Paralaxe

## 21/12/2026 — Limite de profundidade na validação de saves

- **Branch central lida:** `features/automacaoIA`
- **Commit inicial:** `81c50f73215df0f0a09fc45002d9c2edfa66277b`
- **Problema:** a verificação recursiva de números finitos/ciclos atravessava toda a estrutura de saves sem limite de profundidade. Um JSON profundamente aninhado (inclusive em extensões opcionais aceitas) podia causar `RangeError` de stack overflow em vez de uma rejeição controlada.
- **Solução:** limitar a travessia a 256 níveis e emitir o erro padronizado de save inválido com o caminho da estrutura.
- **Justificativa:** defesa em profundidade para validação local de dados externos/importados; mantém o contrato atual, sem mudar formato, domínio ou comportamento de saves normais.
- **Arquivos:** `pacotes/persistencia/fonte/validarIntegridadeDaPartida.ts`, teste correspondente, `ARCHITECTURE.md`, `docs/TESTING_AND_SECURITY.md`.
- **Impacto:** saves com profundidade extraordinária passam a ser rejeitados de forma previsível antes de atingir a profundidade máxima da pilha. Dados rasos válidos permanecem aceitos.
- **Pesquisa:** JSON é formato de dados não confiável ao importar; limites explícitos e validação de entradas são recomendados pela OWASP. Referência: [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html). A validação permanece local e não executa testes ofensivos externos.
- **Testes:** adiciona caso determinístico com estrutura de 300 níveis; execução local não disponível neste fluxo remoto. CI/runner ainda precisa confirmar build, tipos, lint e suite.
- **Limitações:** limite 256 é uma proteção genérica; não foi medida performance em navegador nem executado benchmark.
- **Próxima oportunidade:** ampliar testes de fronteira do importador de backup e executar matriz completa de CI com dados de migração legado.
