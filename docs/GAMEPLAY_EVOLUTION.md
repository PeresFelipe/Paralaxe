## Evolução de gameplay — 21/12/2026

### Extração transacional da masmorra

Base auditada: `features/automacaoIA` @ `81c50f73215df0f0a09fc45002d9c2edfa66277b`. Leitura remota via GitHub Connector de `pacotes/dominio/fonte/masmorra.ts`, `masmorra.test.ts`, `armazenamento.ts`, `documentacao/GDD.md`, `documentacao/implementacao/ESTADO-ATUAL.md` e `package.json`.

O fluxo de extração já valida capacidade antes de produzir a nova partida imutável. Acrescentamos regressão para bolsa com novo item e inventário cheio: a chamada deve falhar com mensagem de capacidade, manter bolsa/expedição ativa e deixar o inventário original intacto. O teste também libera um espaço e verifica que o jogador consegue repetir a extração e encerrar a viagem, recolhendo o saque. Não muda produção, economia, loot, save nem regras de recompensa.

Rationale: expedição idle com loot provisório deve manter risco legível, mas a falta de espaço não deve causar transferência parcial ou perda silenciosa; falha completa e retry mantêm a decisão do jogador. Pesquisa consultada: Machinations, *Idle Games and How to Design Them* (2021), https://machinations.io/articles/idle-games-and-how-to-design-them; D&D Beyond, *Everything’s a Dungeon* (aprox. 2024), https://www.dndbeyond.com/posts/1645-everythings-a-dungeon-a-different-approach-to?page=3; Idle Adventure Expeditions devlog 1.1.0, 27/10/2026, https://jmt3.itch.io/idle-adventure-expeditions/devlog/1733064/version-110-a-new-start-animated-heroes-and-smarter-expeditions.

GitHub Connector e web search usados. Context7, Firecrawl, Figma, analytics e assets não usados por não serem necessários a esta mudança de contrato de domínio. Teste adicionado, não executado neste runtime; análise, tipos, Vitest, build, playtest e CI ainda precisam confirmação. Tempo ativo de 40 minutos não mensurável e não alegado. Risco pendente: executar fixture e suíte completa no runner real.
