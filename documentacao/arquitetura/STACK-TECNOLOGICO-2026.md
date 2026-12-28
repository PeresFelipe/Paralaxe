# Stack tecnológico do Paralaxe — auditoria e decisões (2026)

Decisões de 20/12/2026, com a tabela atualizada em 27/12/2026.

## Objetivo

Consolidar uma stack coerente para o RPG ocioso, com cenas 2D, interface responsiva, execução offline e distribuição Android. A regra desta evolução é aproveitar tecnologias já presentes e atualizá-las onde há benefício real; não adicionar dependências só para aumentar a lista de ferramentas.

## Stack adotada

| Tecnologia | Responsabilidade | Situação |
|---|---|---|
| React 19.3 | Shell, telas, acessibilidade, navegação e controles | Mantida; a UI continua fora do canvas |
| TypeScript 7 | Tipos e contratos entre interface, aplicação e domínio | Verificação estrita; `verificarArquitetura.mjs` lê o código pelo Vite, porque o TypeScript 7 não expõe mais o leitor |
| Vite 8 | Desenvolvimento, divisão de chunks e build | Mantido |
| Phaser 4.3.0 | Renderização 2D da masmorra | Atualizado de 3.90.0; importação sob demanda |
| Node.js 24 | Runtime de desenvolvimento e CI | Versão recomendada; compatível com o intervalo de engines do workspace |
| pnpm 12.30.1 | Workspace e instalação reproduzível | Fixado pelo `packageManager`; instalado por `pnpm/setup` com cache e sem Corepack |
| Vitest 5 | Testes e medição de cobertura | `happy-dom` só no pacote do jogo, para os testes que abrem a partida e a conta |
| Playwright 1.66 | Capturas responsivas e jornada jogável em navegador | Executado no workflow visual; versão fixada no workflow, sem dependência de produção |
| fast-check 5 | Testes que inventam centenas de situações ao acaso | Só em `dominio` e `persistencia`: entrega, banco, venda e salvamento. `fc.assert` devolve uma promessa: sem `await`, a falha não reprova o teste |
| axe-core 4 | Auditoria de acessibilidade (WCAG 2.2 A e AA) nas telas abertas pelo Playwright | Só no roteiro de capturas; problema grave ou crítico reprova o PR |
| Oxlint 1.x | Análise rápida de TypeScript | Manifesto mantém a faixa `^1.99.0`; lockfile fixa a versão efetivamente instalada |
| vite-plugin-pwa 2 / Workbox 7 | Instalação e cache offline da aplicação web | Mesma política de cache; o `glob` do Workbox é forçado para a versão 14 em `pnpm-workspace.yaml`, por segurança |
| Capacitor 9 / Android SDK 37 / Java 21 | Empacotamento Android e WebView | Mantidos; geração e verificação de APK adicionadas à validação do PR |
| Capacitor Haptics 9 | Vibração do celular, no aplicativo e no navegador | Baixado só no aparelho que vibra; o pacote também está no projeto Android, para o plugin nativo entrar no APK |
| AutoAnimate 0.11 | Itens de lista que deslizam ao entrar, sair ou mudar de lugar | Usado só por `useListaAnimada`, que respeita Reduzir movimento e deixa de fora listas com mais de 60 itens |
| IndexedDB | Persistência local das partidas | Mantida; esquema 19 e adaptador existente |
| CSS Modules + tokens | Estilo encapsulado e sistema visual | Mantidos; novas regras obedecem aos tokens do projeto |

## Auditoria de dependências

Os manifestos do workspace foram revisados por responsabilidade e consumidor: React/React DOM e Radix Select para a interface; Phaser para a sala 2D; Vite, plugin React e plugin PWA para build/instalação; Workbox Window para atualização da PWA; Oxlint, TypeScript e Vitest para análise/compilação/testes; fake-indexeddb para testes do adaptador; fast-check e axe-core para testes ao acaso e de acessibilidade; AutoAnimate e Capacitor Haptics para o retorno ao toque; Capacitor Android/Core/CLI para empacotamento Android. As dependências internas refletem as fronteiras do monorepo.

Não foi encontrada dependência de produção órfã nesta revisão, portanto nenhuma foi removida apenas para reduzir a lista. Também não foi adicionado um segundo estado global, armazenamento, motor de cena ou cliente de dados. O conjunto de ferramentas permanece pequeno e com consumidores explícitos.

## Limites de arquitetura

- Phaser é exclusivamente uma camada de renderização. Regras de combate, recompensas, aleatoriedade, estado e saves permanecem em TypeScript/domínio e nos adaptadores existentes.
- React continua responsável por navegação, HUD, estados acessíveis e comandos. O canvas não recebe controles de jogo nem passa a ser fonte canônica de estado.
- O carregamento do Phaser é dinâmico e o cleanup do React destrói a instância ao desmontar ou trocar de sala.
- `AUTO` escolhe WebGL com fallback Canvas do próprio Phaser; `FIT` e `CENTER_BOTH` respeitam o container sem acoplar a resolução lógica ao tamanho físico da tela.
- Workbox, IndexedDB e Capacitor já resolvem offline, armazenamento local e empacotamento. Não introduzir uma segunda solução para as mesmas responsabilidades.

## Dependências deliberadamente não adicionadas

Não foram adicionados Redux, Zustand, React Query, PixiJS, Three.js, Babylon.js ou um segundo motor 2D/3D. O projeto já tem estado e casos de uso centralizados no domínio/serviços, cache offline, persistência local e motor 2D. Não há, nesta entrega, consumidor concreto que justifique duplicar essas camadas. Uma tecnologia nova só deve entrar junto de um caso de uso, critério de aceitação, teste e responsável arquitetural.

## Validação automatizada

Os workflows do PR executam:

1. convenções de idioma, arquitetura, CSS Modules e lockfile;
2. TypeScript, testes Vitest, créditos/licenças e build de produção;
3. capturas Playwright em desktop, tablet e celular e uma jornada jogável de Dún Liath em modo Debug, que falham se o console do navegador tiver erro ou aviso;
4. compilação do APK Android, verificação de assinatura e publicação do artefato de debug.

A execução de Chromium/Android CI é evidência automatizada; não substitui a homologação em aparelho físico (WebView, rotação, retomada após background, contexto gráfico, bateria e toque).

## Pipeline CI e runtime

- Os três workflows usam Node.js 24; `pnpm/setup@v3.1.2` é fixado por SHA e lê `packageManager` do manifesto para instalar exatamente pnpm 12.30.1, com cache habilitado.
- A instalação depende de `pnpm install --frozen-lockfile`; mudanças nas dependências exigem atualização explícita e versionada do lockfile.
- As ações oficiais foram atualizadas para `actions/checkout@v7`, `actions/setup-java@v6` e `actions/upload-artifact@v7`, removendo o runtime Node 20 das ações.
- A validação de idioma é executada depois da preparação do toolchain, e os testes passam a permitir imports dos nomes públicos do kit de UI sem abrir exceção para variáveis ou tipos próprios em inglês.

## Estabilidade dos testes e build Android

- Os testes de tempo de ciclo usam centésimos de segundo: a prioridade pode reduzir 4 s para 3,20 s, e o ganho aparece no tempo real e na quantidade produzida.
- O playthrough seleciona ações de sala pelo texto visível e registra os botões disponíveis quando uma tela não oferece ação identificável, diferenciando bloqueio real de incompatibilidade do seletor.
- O build Android usa cache Gradle por `actions/setup-java` e repete até três vezes falhas de dependências, com espera progressiva, para reduzir o impacto de respostas HTTP 429 transitórias dos repositórios Maven.

## Critério para próximas tecnologias

Antes de incluir uma biblioteca, registrar: problema real, alternativa já existente, custo no bundle, impacto em offline/Android, risco de persistência e teste de aceitação. O objetivo é evoluir a experiência e a confiabilidade do jogo, não aumentar a complexidade operacional.
