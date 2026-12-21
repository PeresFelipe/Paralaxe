# Arquitetura Paralaxe

## Estado observado em 21/12/2026

O workspace organiza o jogo em cinco pacotes: `@paralaxe/jogo` (React/Vite e composição), `@paralaxe/dominio` (regras e estado), `@paralaxe/conteudo` (catálogos), `@paralaxe/interface` (contratos compartilhados) e `@paralaxe/persistencia` (IndexedDB, migrações e compatibilidade). Phaser atua como renderizador de cenas; React mantém navegação, HUD e controles. IndexedDB conserva partidas locais, com esquema 19 e adaptador para saves históricos.

## Fronteiras verificadas

O verificador `ferramentas/verificarArquitetura.mjs` impõe dependências unidirecionais: domínio não depende de pacotes internos; conteúdo/interface dependem do domínio; persistência depende de domínio/interface; jogo compõe todos. Persistência é conectada apenas em `aplicativos/jogo/fonte/principal.tsx`. Núcleo não importa React nem APIs de navegador. O verificador também detecta `any`, ciclos de módulos/pacotes e violações de tokens CSS.

## CI

`.github/workflows/validar.yml` executa idioma, testes de ferramentas, análise arquitetural, TypeScript, testes de workspace, créditos e build. Antes desta evolução, seus filtros de push e pull_request cobriam somente `main` e `develop`, deixando PRs destinados a `features/automacaoIA` sem esse workflow. Esta mudança adiciona a branch central aos dois filtros.

## Limitações

Descrição baseada em README, manifesto, stack documentada, workflow e verificador recuperados via GitHub Connector na branch central em 21/12/2026. Não foi possível baixar o workspace nem executar comandos locais neste runtime; esta documentação não substitui validação de CI.
