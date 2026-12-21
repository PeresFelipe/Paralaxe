# Evolução de Gameplay — capacidade de extração de equipamento

## Execução: 2026-12-21

### Auditoria e base
- Repositório: `PeresFelipe/Paralaxe`.
- Branch central consultada: `features/automacaoIA`.
- HEAD-base: `81c50f73215df0f0a09fc45002d9c2edfa66277b` (confirmado no metadado do PR #26 e usada como SHA de criação da branch).
- Commit recente listado pelo conector GitHub: `018e1733332126cbe702d2d580ca733479902247` — teste de seletor de rotas do playthrough.
- Código lido: `pacotes/dominio/fonte/masmorra.ts`, `masmorra.test.ts`, `armazenamento.ts`, `personagem.ts`; scripts em `package.json`.
- `armazenamento.ts` define 24 slots de mochila, equipamentos como instâncias e validação integral antes de transferência. `extrairExpedicaoDaMasmorra` materializa equipamento somente após validar capacidade, em cópia do estado; teste específico para retry no limite não estava no arquivo de testes consultado.

### Mudança
- Novo caso de regressão em `pacotes/dominio/fonte/masmorra.test.ts`: mochila cheia, saque de equipamento pendente e falha por capacidade.
- Verifica estado original, bolsa/equipamento pendentes e sequência de IDs sem alteração após falha.
- Libera um espaço e repete a extração; verifica expedição encerrada, equipamento transferido e sequência avançada uma única vez.
- Não muda código de produção, regras de loot, raridade, balanceamento, persistência ou formato de save.

### Rationale de design
Falha de capacidade deve ser uma decisão recuperável de gerenciamento, não uma perda silenciosa ou entrega parcial. A operação all-or-nothing e retry mantêm agência do jogador, clareza do risco e integridade de inventário. O teste foca no caso de equipamento (instâncias individuais ocupam slots), complementar aos casos de pilhas.

### Pesquisa pública consultada em 2026-12-21
- Dungeoneers Idle Steam, atualização 1.5.0 de 17/12/2026: escolhas de rota risco/prêmio para expedições automáticas e decisões pontuais do jogador. https://store.steampowered.com/app/5135740/Dungeoneers_Idle/
- Adventurers, Idle Dungeon update 1.2.0, 22/10/2026: overflow de materiais em armazenamento pendente quando mochila cheia. https://steamdb.info/patchnotes/26124605/
- Extraction RPG (itch.io, página consultada em 21/12/2026): extração assegura loot carregado e decisões de avançar ou sair em dungeons de nós. https://wewineitor.itch.io/extraction-rpg
Esses exemplos sustentam clareza de estado, saída recuperável e risco explícito; não foram copiados sistemas, assets ou código.

### Ferramentas
- GitHub Connector: branch, commits recentes, PRs abertos, arquivos e gravação em branch usados explicitamente.
- Web search: fontes acima consultadas.
- Context7/Firecrawl/Figma/analytics: dispensados; esta alteração é um teste de domínio, sem necessidade de API, protótipo ou telemetria.

### Validação / evidências
- Branch criada pelo conector a partir do SHA acima: `features/masmorra-capacidade-equipamento`.
- Commit de teste confirmado pelo GitHub Contents API: `2b46210204ae5ec8dfcc2ff7cf5473700af2c8ea`.
- Teste escrito, mas ainda não executado: runtime desta execução não disponibiliza checkout local do repositório nem execução de pnpm/Vitest via conector.
- Pendente: Vitest do pacote domínio, `pnpm verificar`, build, lint/typecheck, CI e playtest.
- Duração ativa de 40 minutos não pode ser medida por ferramenta confiável; não alegada.
- Não houve merge nem alteração da branch central. PR deve ter base exclusiva em `features/automacaoIA`.
