# Capturas visuais das jornadas com Playwright

## Objetivo

O workflow **Jogar no navegador** (`capturas-visuais.yml`) renderiza a aplicação compilada e registra evidências das telas reais do jogo. Ele complementa a ferramenta antiga de captura do `/ui-kit`; não substitui testes de interação completos nem inspeção em aparelhos físicos.

## O que é capturado

Em cada viewport, o fluxo cria uma partida fictícia isolada e registra sete estados:

1. Acesso local.
2. Personagem.
3. Atividades.
4. Aventura.
5. Cidade.
6. Jornada, no painel rápido.
7. Inventário — painel rápido em celular/tablet e aba completa no desktop.

A matriz atual usa sete viewports: celular compacto 320 × 568 e 360 × 640; celular 390 × 844 e 430 × 932; tablet 768 × 1024 e 1024 × 768; desktop 1440 × 900. São 49 imagens PNG por execução completa. Os dois tamanhos adicionais ajudam a detectar cortes, sobreposição com o dock e conteúdo inacessível em altura/largura reduzidas.

## Isolamento dos dados

Cada viewport abre um novo `BrowserContext` do Playwright. Cookies, `localStorage` e IndexedDB são descartáveis e não são compartilhados entre viewports. O personagem `Explorador Visual` é fictício e criado apenas no navegador automatizado. Nenhum save do usuário ou serviço externo é utilizado.

## Executar no GitHub

O workflow roda em pull requests para `main`, `develop` e `features/automacaoIA` que mexam no jogo, em pushes para `main` e `develop`, e pode ser iniciado em **Actions → Jogar no navegador → Run workflow**.

São duas jornadas em paralelo: as telas em sete tamanhos e uma partida completa em Dún Liath. As duas falham se houver exceção, erro ou aviso no console, ou resposta 400 ou maior (`ferramentas/navegador/observarConsole.mjs`). As evidências são guardadas mesmo quando falham.

Ao final, baixe o artefato `paralaxe-evidencias-jornadas` ou `paralaxe-evidencias-masmorra`. Ele contém:

- `index.html`: galeria navegável com as imagens.
- `manifesto.json`: matriz, dimensões, telas capturadas, diagnóstico de rolagem horizontal e erros de console/página.
- Arquivos `.png`: capturas individuais em tamanho integral.

O artefato fica disponível por 14 dias.

## Executar localmente

Pré-requisitos: Node.js 24, pnpm, dependências do projeto e Playwright com Chromium.

Instale o Playwright fora das dependências versionadas do jogo:

```bash
npm install --prefix .cache/paralaxe-playwright --no-save --no-package-lock playwright@1.66.1
.cache/paralaxe-playwright/node_modules/.bin/playwright install chromium
```

Em um terminal, compile e inicie o preview:

```bash
pnpm install
pnpm compilar
pnpm --filter @paralaxe/jogo run visualizar --port 4173 --strictPort
```

Em outro terminal, execute as capturas:

```bash
PLAYWRIGHT_MODULE="$PWD/.cache/paralaxe-playwright/node_modules/playwright/index.mjs" \
PARALAXE_URL="http://127.0.0.1:4173" \
pnpm validar:visual:jornadas
```

A saída padrão é `artefatos/validacao-visual/jornadas`. É possível sobrescrevê-la com `PARALAXE_EVIDENCIAS`.

## Limites

As capturas verificam a renderização das jornadas e registram possíveis indícios de rolagem horizontal. Elas não atestam sozinhas acessibilidade, comportamento de todos os controles, desempenho, nem compatibilidade com todas as versões de Android. Para validar o APK, ainda é necessária uma rodada complementar em emulador e/ou aparelho físico.


## Tela Cartas — matriz Playwright

A matriz foi estendida com sete estados reais de Cartas em cada viewport: catálogo de pacotes, pacote aberto com três versos, primeira revelação, segunda revelação, terceira revelação, resumo e coleção com uma carta descoberta selecionada. Quando o sorteio do pacote real revelar uma das três cartas com animação SVG interna, o script gera também uma captura adicional da ilustração em movimento.

As capturas de Cartas permitem animações CSS durante a evidência; as outras jornadas continuam com animações desativadas para estabilidade. Os contextos usam `prefers-reduced-motion: no-preference` para registrar o movimento e alternam para `reduce` ao final para confirmar que a preferência do navegador é reconhecida. A navegação agora espera cinco destinos principais, incluindo Cartas.

**Execução real pendente:** o script requer o Vite disponível em `PARALAXE_URL` (padrão `http://127.0.0.1:4173`) e Playwright instalado. A matriz está preparada, mas não há capturas anexadas até a execução de `pnpm validar:visual:jornadas` e a inspeção das imagens resultantes. Não reutilizar mockups ou estudos gerados como evidência do jogo executável.


## Evidências de áreas ilustradas — 22/12/2026

A branch `features/redesign-areas-ilustradas` implementa a grade ilustrada de Atividades, a expansão do ofício consultado e a reorganização visual de recursos/receitas. **As capturas reais desta versão ainda não foram produzidas.** Não foram anexadas imagens fictícias nem capturas de referência como se fossem evidência da aplicação. Depois de obter checkout executável, capturar: visão geral dos dois grupos; cada estado selecionado; troca entre profissões sem interromper o trabalho; catálogo de recursos e receitas; viewport Android vertical; desktop largo; e execução com movimento reduzido. Executar `pnpm validar:visual` e `pnpm validar:visual:jornadas`, além de inspeção do Playwright, antes de declarar a qualidade visual validada.


## Atualização de escopo visual — 22/12/2026

O conjunto ampliado de telas implementado nesta branch inclui:
- Personagem: abas, visão geral do legado, equipamentos, técnicas e inventário.
- Inventário: grade de itens com estados de foco/seleção, painel de inspeção e ação de equipar preservada.
- Cidade: cena evolutiva existente com variantes mobile, estabelecimentos ilustrados e serviços existentes.
- Aventura: destinos de Serviço, Masmorra, Grupo e Desafios com hierarquia própria.
- Combate: cena contextual real de Aventura no encontro da Estrada Baixa.
- Desafios: resumo de conclusão, cartões de progressão e estados concluídos/em andamento.
- Cartas: coleção por profissão, ainda integrada a Atividades porque essa é a rota e o fluxo existentes.

**Capturas reais desta rodada ainda não disponíveis.** Não foram fabricadas imagens de evidência. Após ambiente executável, capturar em Playwright e dispositivo/viewport Android: Personagem (visão geral, equipamento e inventário), Cidade (estágio e distritos em 390 px e desktop), Aventura (visão geral e destinos), Combate (prévia e execução/resultado), Desafios (mistura de estados), Inventário (seleção/inspeção) e Cartas (grade por profissão), com movimento normal e reduzido.


## Resultado das verificações automatizadas — PR #58

A execução [Validar versão 0.1 #51094659028](https://github.com/PeresFelipe/Paralaxe/actions/runs/51094659028) concluiu com sucesso: idioma, teste do verificador de idioma, teste de cadência dos GIFs, análise de arquitetura/CSS/dependências, verificação de tipos, testes automatizados (27 arquivos / 127 testes), créditos/licenças e build de produção.

As evidências visuais desta refatoração continuam pendentes: não foram geradas capturas reais da aplicação. \`pnpm validar:visual\`, \`pnpm validar:visual:jornadas\`, Playwright em browser real, viewport desktop/mobile e teste Android WebView precisam de ambiente executável com servidor e dispositivo/emulador. A aprovação do build não é usada como substituto da inspeção visual.
