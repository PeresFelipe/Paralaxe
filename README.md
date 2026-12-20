# Paralaxe

RPG ocioso de fantasia sombria, com coleta, fabricação, combate automático e expedições. O projeto agora se chama Paralaxe.

## Estado atual

A versão 0.1 funciona localmente e integra criação de personagem, sete profissões, inventário, banco, equipamentos, mercado, combate e Dún Liath. A Jornada permite acompanhar uma receita e registrar a primeira fabricação.

O código próprio, os caminhos, os comandos e a documentação estão em português brasileiro. Os identificadores de código usam português sem acentos; os textos exibidos usam acentuação normal.

## Legado da Cidade Livre — Cidade Viva

O sistema de reconstrução evolui com conquistas, recursos e projetos do RPG, sem sessões de foco ou cronômetro. A cidade possui oito distritos, 32 projetos e cinco estágios visuais com imagens adaptadas a telas menores. Consulte `documentacao/implementacao/LEGADO-CIDADE-VIVA.md` e `documentacao/implementacao/REFATORACAO-RESPONSIVA-CIDADE-VIVA.md`.

Os saves anteriores são migrados para o novo esquema na leitura; antes de testar atualizações com personagens importantes, mantenha uma cópia de segurança.

## Executar

Requisitos recomendados: Node.js 24 e pnpm 12.3.4 (versão fixada no `package.json`).

```bash
pnpm install
pnpm desenvolver
```

```bash
pnpm verificar
pnpm compilar
```

**Windows:** para iniciar por duplo clique, execute `iniciar-paralaxe-local.bat` a partir da raiz do repositório. O script verifica o Node.js, instala dependências se necessário e abre o Vite apenas em `http://127.0.0.1:5173/`. Feche com Ctrl+C. Também é possível usar `pnpm desenvolver`. O servidor de desenvolvimento e o preview aceitam somente conexões locais por padrão.

`pnpm verificar` executa análise estática, verificação de tipos e testes. A compilação gera a aplicação em `aplicativos/jogo/dist`. A automação do GitHub usa Node.js 24 e a ação oficial `pnpm/setup` para instalar a versão exata do pnpm declarada no manifesto, com instalação congelada pelo lockfile.

**Compatibilidade:** o nome interno do banco IndexedDB permanece `greywake` para que as partidas existentes sejam carregadas normalmente. Esse identificador legado não altera o nome exibido do jogo.

## Acesso ao jogo

A tela inicial oferece **Entrar localmente**, com usuário ou e-mail apenas como identificação de entrada e opção de lembrar o usuário. Cadastro, recuperação de senha e Google estão preparados visualmente, mas desabilitados. Não há conta online nem coleta de senha nesta etapa. As partidas existentes continuam neste navegador. Consulte [Acesso local e autenticação](documentacao/implementacao/ACESSO-LOCAL-E-AUTENTICACAO.md).

## Debug para testes

No menu de opções, junto ao tema, use **Debug: tudo no máximo** para abrir uma cópia de teste do personagem. O original é preservado. Dentro do debug, **Repor tudo no máximo** restaura o preset. Consulte [Debug local](documentacao/implementacao/DEBUG-LOCAL.md).

## Organização

| Caminho | Responsabilidade |
| --- | --- |
| `aplicativos/jogo/fonte` | Telas, componentes React e estilos |
| `aplicativos/jogo/publico` | Imagens, animações, fontes e avisos de licença |
| `pacotes/dominio/fonte` | Regras e estado do jogo |
| `pacotes/conteudo/fonte` | Catálogos de classes, itens, receitas e masmorras |
| `pacotes/persistencia/fonte` | IndexedDB, migrações e compatibilidade das partidas |
| `pacotes/interface/fonte` | Contratos compartilhados de interface |
| `documentacao` | GDD, experiência do usuário, pesquisas e validação |

Os nomes dos pacotes são `@paralaxe/jogo`, `@paralaxe/dominio`, `@paralaxe/conteudo`, `@paralaxe/persistencia` e `@paralaxe/interface`. As fronteiras e dependências permitidas estão em `ARCHITECTURE.md`; as regras de idioma e commits são verificadas em propostas de alteração.

## Documentação

- [Guia do código](documentacao/implementacao/GUIA-DO-CODIGO.md): leitura por arquivo, fluxos, comentários e configurações JSON.
- [Stack tecnológico e decisões de arquitetura](documentacao/arquitetura/STACK-TECNOLOGICO-2026.md): responsabilidades, versões, limites e validação.
- [GDD](documentacao/GDD.md): regras canônicas do jogo.
- [GDD de experiência do usuário](documentacao/UX-GDD.md): navegação e interação.
- [Plano de validação da versão 0.1](documentacao/versoes/0.1-plano-de-validacao.md).
- [Estado atual](documentacao/implementacao/ESTADO-ATUAL.md).
- [Capturas visuais com Playwright](documentacao/implementacao/CAPTURAS-VISUAIS-PLAYWRIGHT.md): evidências automatizadas das jornadas reais em celular, tablet e desktop.
- [Tradução para PT-BR](documentacao/implementacao/TRADUCAO-PTBR.md): caminhos, comandos e compatibilidade.

## Partidas existentes

As partidas anteriores continuam no mesmo banco IndexedDB histórico `greywake` e são migradas do esquema anterior para o esquema 19 na leitura. O adaptador de persistência converte nomes de campos e identificadores entre o formato antigo e o domínio em português. Nomes escolhidos pelo jogador e identificadores de instâncias são preservados.

A interface envia intenções ao domínio, que concentra as regras. O conteúdo permanece separado do estado do jogador. Recursos conectados, conta, armazenamento na nuvem e mercado entre jogadores dependem de um novo marco de desenvolvimento.

## Créditos e licenças

Os créditos do jogo estão organizados por personagens, interface, tipografia, produção visual e tecnologia. Incluem Mattz Art, LuizMelo, Hypnobius, Matt Firth (shikashipx), game-icons.net e SciGho, com fontes, licenças e adaptações registradas.

Consulte [CREDITOS.md](CREDITOS.md) para ver as atribuições completas, os avisos preservados e a pendência de autoria individual dos desenhos-base do game-icons.net. O botão **Créditos e licenças** abre os mesmos registros dentro do jogo.

Para acrescentar recursos, edite `aplicativos/jogo/fonte/catalogoDeCreditos.json`. Execute `pnpm verificar:creditos` para conferir a cobertura das imagens e fontes e a existência dos avisos. Essa verificação também faz parte de `pnpm verificar` e da automação do GitHub.


## Redesign UI/UX — 20/12/2026

A camada de acabamento visual responsivo do redesign está em `aplicativos/jogo/fonte/redesign-visual-2026.css`, importada após as folhas atuais. Mantém shell, telas, mecânicas e IndexedDB; acrescenta refinamento de superfícies, foco, hierarquia, navegação, microfeedback e respeito a movimento reduzido. O registro da auditoria, direção visual e limitações está em [REDESIGN-UI-UX-2026-12-20.md](documentacao/implementacao/REDESIGN-UI-UX-2026-12-20.md). A procedência e situação das licenças de assets/código externos está em [THIRD_PARTY_ASSETS.md](docs/THIRD_PARTY_ASSETS.md). Build e testes precisam ser executados em checkout local; esta alteração remota não declara validação de runtime.
