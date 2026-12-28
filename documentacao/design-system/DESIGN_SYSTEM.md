# Design System — Mundo Vivo

Vale para a versão 0.33.0. Os valores ficam em `aplicativos/jogo/fonte/compartilhado/estilos/tokens.css`, e o tema claro, em `mundo-vivo.css`, na mesma pasta. Quando este texto e os tokens discordarem, valem os tokens.

## Fundamentos

- Fantasia habitada, em pixel art: madeira, pedra, musgo e metal envelhecido.
- Fundo profundo, painéis um pouco mais claros. O âmbar fica para seleção, progresso e ação principal.
- Um botão dourado por tela.
- Estado nunca depende só de cor: sempre há palavra, ícone ou forma.

## Cores principais (tema escuro)

| Token | Valor | Função |
| --- | --- | --- |
| `--ui-color-background` | `#14241e` | fundo |
| `--ui-color-surface` | `#1b2d25` | superfície |
| `--ui-color-surface-raised` | `#263b30` | superfície elevada |
| `--ui-color-primary` | `#d9b477` | ação principal e seleção |
| `--ui-color-success` | `#a8c58d` | confirmação |
| `--ui-color-danger` | `#a65a4d` | risco |
| `--ui-color-text` | `#f1ecd9` | texto |
| `--ui-color-text-muted` | `#b7c0ad` | texto auxiliar |
| `--ui-color-border` | `#49614d` | separação |

As cores com sentido (perigo, ganho, raridade) estão em [Cores do texto](../implementacao/CORES-DO-TEXTO-2026-12-23.md).

## Letras e formas

- Nome do jogo em Antiquity Print, que não tem acentos. Títulos em Jersey 15. Texto em Inter ou na letra do sistema.
- Cantos de 2 px (`--ui-radius-*`) e superfícies lisas. Degradê só em cena ou para dar leitura a texto sobre arte.
- Relevo em degrau seco (`--ui-relevo-*`), só em painéis, botões e janelas. Sem sombra desfocada nem brilho.
- Painel dentro de painel perde a moldura e fica só com o fundo rebaixado.
- Sem rótulo acima do título, sem seta em botão de ação e sem filete na lateral. A seta serve para voltar e para mudança de valor (antes → depois).

## Peças

- Telas usam as peças de `compartilhado/componentes/interface`. Botão, campo e barra de progresso nunca são feitos à mão.
- No computador, trilho lateral, conteúdo e resumo. No celular, a barra inferior com cinco destinos substitui o trilho.
- O topo mostra só as moedas. Vida, Mana e Fôlego aparecem na luta.
- Capacidade da Bolsa: verde no uso normal, âmbar a partir de 85% e vermelho quando cheia, sempre com o número.
- Ao carregar a cena da masmorra, a tela avisa. Se falhar, oferece tentar de novo, e as ações continuam disponíveis em botões.
- Cartas usam só as raridades do catálogo: comum e incomum. Equipamentos vão de Comum a Lendário.

## Celular e acessibilidade

- Alvo de toque de pelo menos 44 px; barra inferior com 58 px.
- Barra inferior, avisos e fim da página respeitam a área segura do aparelho (`env(safe-area-inset-bottom)`).
- Texto longo quebra a linha; nada estoura a largura da tela.
- Foco do teclado sempre visível. O destino atual usa `aria-current`.
- Resultado de filtro é anunciado com `role="status"`; erro, com `role="alert"`.
- Com cores forçadas pelo sistema, as peças usam as cores dele. Isso ainda não foi conferido em um aparelho real.

## Movimento

- `prefers-reduced-motion` e a opção do jogo desligam os movimentos.
- Animação nunca calcula progresso nem altera a partida.
- Só o ofício aberto usa GIF; os outros ficam parados.

O que se move em cada tela: [Jogo vivo](../implementacao/JOGO-VIVO-2026-12-22.md).

## Tokens

- Medida, cor, sombra e duração entram nas telas só por token.
- Token novo tem nome de função, como `--ui-size-...`, e não o próprio valor.
- `pnpm analisar` recusa valor escrito direto na tela, token repetido e token sem uso.
