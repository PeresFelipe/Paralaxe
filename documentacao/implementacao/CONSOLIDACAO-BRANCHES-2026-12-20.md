# Auditoria e consolidação de branches — 20/12/2026

## Objetivo

Comparar todas as branches existentes com `develop`, identificar commits que ainda não estavam incorporados e consolidar as alterações úteis em `develop`, sem descartar trabalho já existente.

## Referência da comparação

- Repositório: `PeresFelipe/Paralaxe`
- Branch de destino: `develop`
- Commit de `develop` no início da auditoria: `018e1733332126cbe702d2d580ca733479902247`
- `main` estava no mesmo commit de `develop`.

## Resultado da auditoria

| Branch | Relação com `develop` | Resultado |
|---|---:|---|
| `android/experiencia-mobile` | 0 à frente / 56 atrás | Sem commits exclusivos; histórico já contido em `develop`. |
| `codex/revisao-ui-2d-2026-11-09` | 0 à frente / 97 atrás | Sem commits exclusivos; histórico já contido em `develop`. |
| `correcoes/padroes-e-validacao` | 0 à frente / 57 atrás | Sem commits exclusivos; histórico já contido em `develop`. |
| `evolucao/stack-profissional-2026` | 23 à frente / 0 atrás | Única branch com commits exclusivos; precisa ser integrada. |
| `integracao/develop-na-main` | 0 à frente / 61 atrás | Sem commits exclusivos; histórico já contido em `develop`. |
| `main` | idêntica | Mesmo commit de `develop`. |
| `ux/evolucao-shell-2026` | 0 à frente / 16 atrás | Sem commits exclusivos; histórico já contido em `develop`. |

## Escopo exclusivo identificado

A branch `evolucao/stack-profissional-2026` contém 23 commits e 60 arquivos alterados (+1.791 / -195 no PR #8), cobrindo:

- Phaser 4.3.0 como camada de renderização 2D, integrado ao ciclo de vida React.
- Cartas complementares para as sete profissões, com efeitos na progressão real de XP e produção ociosa.
- Migração do esquema de partida 18 para 19, com concessão retroativa dos pacotes de cartas correspondentes aos marcos já atingidos.
- Exportação e restauração de backups JSON versionados, validação antes da gravação e operações em lote no IndexedDB.
- Atualizações da stack e dos workflows para Node.js 24 e pnpm 12.3.4.
- Testes, correções de aplicação e documentação de arquitetura, design, implementação e pesquisa.

A descrição arquitetural da proposta preserva React como shell, Phaser como apresentação e o domínio fora de dependências de navegador, React e persistência.

## Consolidação em andamento

O PR [#8 — Evoluir Phaser, progressão de profissões e stack da CI](https://github.com/PeresFelipe/Paralaxe/pull/8) existia como rascunho com destino `main`. Como `main` e `develop` estavam no mesmo commit, o PR foi redirecionado para `develop` para que o destino formal da integração seja a branch solicitada.

### Ajustes após a primeira execução dos workflows

- O workflow de validação parou no verificador de idioma porque um commit documental utilizou o prefixo convencional `docs:`. O verificador agora aceita esse alias documental e tem teste unitário correspondente.
- O workflow de capturas concluiu as 35 capturas responsivas em cinco viewports, mas o playthrough não reconheceu a região dinâmica de escolha de rota nem o botão `Confirmar escolha`. O roteiro foi ajustado para encontrar regiões com opções selecionáveis e reconhecer a confirmação genérica, sem mudar regras do jogo.
- O workflow de APK Android concluiu com sucesso na execução inicial.

## Estado ao registrar esta auditoria

As correções de validação e do roteiro foram enviadas para a branch da proposta. O PR ainda não foi mesclado; a integração só deve ser considerada concluída depois da nova CI, da revisão do resultado e da confirmação de que `develop` recebeu os commits. A homologação em WebView Android físico continua sendo uma etapa distinta e pendente.
