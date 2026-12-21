# Evolução de Gameplay — Paralaxe

## 21/12/2026 — Terceira opção de build para cada profissão

### Base auditada
- Branch central: `features/automacaoIA`; a branch de trabalho foi criada diretamente dessa referência.
- Arquivos consultados: `pacotes/dominio/fonte/cartas.ts`, `cartas.test.ts`, `ocioso.ts`, `fabricacao.ts`, `jornada.ts`, `personagem.ts`, `pacotes/conteudo/fonte/cartas.ts`, `pacotes/conteudo/fonte/cartas.test.ts`, `pacotes/conteudo/package.json`, `pacotes/dominio/package.json`, `pacotes/dominio/fonte/indice.ts`, `documentacao/GDD.md`, `documentacao/implementacao/GAMIFICACAO-0.2.md`, `M6-VALIDACAO.md`, `ESTADO-ATUAL.md` e `pnpm-workspace.yaml`.
- O estado persistente já guarda IDs obtidos, uma carta equipada por profissão, fragmentos e pacotes. A aplicação dos efeitos é determinística e compartilhada entre coleta e fabricação; não exige migração do save.
- O catálogo anterior tinha duas escolhas por profissão: +12% XP ou -8% duração.

### Mudança implementada
Adicionada uma carta híbrida incomum `Ritmo e Maestria` para cada uma das sete profissões: +5% XP e -3% duração do ciclo. O catálogo passa de 14 para 21 cartas.
- IDs seguem o padrão estável `carta.<profissao>.ritmo-e-maestria`.
- Efeito usa campos existentes; nenhuma alteração no esquema de partida, motor de cartas, coleta, fabricação, combate ou masmorra.
- Teste de catálogo ampliado para verificar total/IDs únicos, três cartas por profissão, valores da carta híbrida e limites de efeito.

### Rationale de design
A terceira opção permite uma build de compromisso entre a especialização em XP e a especialização em velocidade. Como o jogador equipa uma carta por profissão, essa escolha troca eficiência extrema por valor misto, em vez de acumular bônus universais. A carta funciona tanto em atividades ociosas quanto em receitas de fabricação através dos aplicadores existentes.

### Pesquisa externa consultada
- **Between Adventures IDLE**, Early Access publicado em 08/09/2026: atividades paralelas, equipamento, árvore de habilidades e progresso offline. https://steamdb.info/patchnotes/25196744/
- **Expedition Idle**, página Steam consultada em 21/12/2026: builds com atributos/cartas, equipamento criado a partir de materiais e automação assíncrona. A página apresenta datas de lançamento divergentes conforme atualização; não usei a data como fato de design. https://store.steampowered.com/app/4470890/Expedition_Idle/
- **Cardbound Expedition**, Google Play consultado em 21/12/2026: fusão de cartas e escolhas que alteram o resultado do encontro; referência para variedade de decisão, não copiamos suas regras de batalha. https://play.google.com/store/apps/details?id=com.binarytechkr.cardgame

### Plugins e ferramentas
- GitHub Connector: usado para consultar branch, arquivos, histórico/PRs e gravar commits na branch de trabalho.
- Web search: usado para pesquisa pública acima.
- Context7, Firecrawl, Superpowers, Figma, MagicPath, Magnific/fal/Canva, OpenAI Developers, PostHog/Mixpanel e Notion: não usados; não eram necessários para a mudança determinística de catálogo/domínio e não confirmei conexão/uso nesta execução.

### Validação e limites
- Alterações remotas e SHAs de commit confirmados pelo GitHub Connector.
- Testes de Vitest, lint, TypeScript, build, integração UI, balanceamento empírico e playtest local: não executados neste runtime. Os testes adicionados precisam rodar na CI/ambiente do projeto antes de integrar.
- Não há telemetria conectada; não inferimos retenção, uso de cartas ou impacto econômico real.
- A duração de trabalho ativo de 40 minutos não foi medida por mecanismo confiável; não alego cumprimento.

### Riscos e continuidade
- A distribuição de pacotes e duplicatas pode tornar a terceira opção mais fácil/difícil de descobrir; validar com playtest.
- Confirmar que a UI de coleção apresenta descrição e efeito composto sem truncamento.
- A mudança preserva saves por usar apenas novas definições de conteúdo e os campos de efeito já existentes.
