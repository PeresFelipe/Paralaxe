# Design System — Mundo Vivo

Revisão: 20/12/2026 · Implementação: `aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css`

## Fundamentos
- Fantasia habitada com madeira, pedra, musgo, metal envelhecido e pergaminho.
- Hierarquia: letra pixelada (Jersey 15) nos títulos, sans-serif no texto operacional e valores tabulares.
- Fundo profundo, painéis elevados e superfícies de foco; âmbar reservado a seleção, progresso e ação primária.
- Composição contextual; cada mecânica conserva sua geometria especializada.

## Tokens principais

| Token | Valor | Função |
|---|---|---|
| `--ui-color-background` | `#14241e` | fundo |
| `--ui-color-surface` | `#1b2d25` | superfície |
| `--ui-color-surface-raised` | `#263b30` | superfície elevada |
| `--ui-color-primary` | `#d9b477` | ênfase/ação |
| `--ui-color-success` | `#a8c58d` | confirmação |
| `--ui-color-danger` | `#a65a4d` | risco |
| `--ui-color-text` | `#f1ecd9` | texto principal |
| `--ui-color-text-muted` | `#b7c0ad` | texto auxiliar |
| `--ui-color-border` | `#49614d` | separação |

## Tipografia e forma
- Marca Antiquity Print local (não tem acentos: só para o nome do jogo); títulos Jersey 15 local, com `size-adjust` para igualar a altura do corpo; corpo Inter/system-ui.
- Superfícies lisas e cantos de 2px (`--ui-radius-*`). Degradê só em cena ou para dar leitura a texto sobre arte.
- Relevo em degrau seco: `--ui-relevo-do-botao`, `--ui-relevo-do-botao-secundario`, `--ui-relevo-apertado` e `--ui-relevo-do-painel`. Sem sombra desfocada, brilho ou luz que segue o ponteiro.
- Painel dentro de painel perde a moldura e fica só com o fundo rebaixado.
- Sem rótulo dourado acima do título, sem seta em botão de ação e sem filete lateral na aba atual. A seta fica para voltar e para mudança de valor (antes → depois).
- Contornos em verde mineral ou âmbar; cantos 5–18 px com assimetria pontual.
- Relevo só em painéis, botões e modais, nunca em cada linha de catálogo.
- Ações primárias e abas: altura mínima de 44 px no mobile; dock de 58 px.

## Componentes
- Shell com rail, HUD, conteúdo e resumo; dock substitui o rail em celulares.
- Navegação selecionada por `aria-current`, filete âmbar e superfície própria.
- HUD semântico: Vida, Mana, Fôlego e Moeda.
- Cards continuam usando `data-appearance` (default/soft/plain/framed).
- Botões primary âmbar, secondary musgo, tabs contextuais e ghost neutro.
- Estado de risco em ferrugem; bloqueio de navegação continua vindo da regra existente.
- Panorama original com bruma e luz ambiente.

## Movimento
A paisagem usa scale lento e bruma/luzes usam transform/opacity. `prefers-reduced-motion` desativa os movimentos. Nenhuma animação calcula progresso ou altera save.

## Inventário — contrato responsivo e touch (21/12/2026)

- Slots e itens acionáveis devem ter altura mínima de 44 CSS px, sem impor uma largura mínima que provoque overflow em contêineres estreitos.
- Textos de itens podem ter nomes compostos ou longos; conteúdo deve poder quebrar linhas e respeitar `min-inline-size: 0` nos grids.
- A grade compacta mantém quatro colunas, a grade ampla mantém seis e a lista nomeada colapsa para uma coluna em viewports menores.
- A inspeção selecionada e a ação assíncrona de equipar permanecem estados reais do componente; o refinamento CSS não substitui feedback de carregamento ou erro.
- Referência: WCAG 2.2 Target Size (Enhanced), 44 × 44 CSS px (AAA); a regra foi aplicada como altura mínima, não como garantia de conformidade total do fluxo.


## Feedback acessível de filtros do inventário
- Mensagens de resultado usam semântica `role="status"`, `aria-live="polite"` e `aria-atomic="true"`, sem roubar foco do jogador.
- O texto de quantidade usa tokens de tipografia, espaçamento e cor auxiliar; no modo compacto recebe escala reduzida, preservando legibilidade.
- Estado informativo deve comunicar quantidade e categoria, sem duplicar mensagens de erro (`role="alert"`) nem modificar o estado de gameplay.



## Indicador de capacidade da bolsa
- O inventário usa um elemento HTML `progress` nativo, alimentado por valores reais de ocupação/limite do domínio, com nome acessível.
- Estados de apresentação: verde (uso normal), âmbar (85%+; pouco espaço restante), vermelho (100%; mochila cheia). O texto explica o estado além da cor.
- Em resumo compacto, a barra respeita largura do contêiner; em forced-colors usa Canvas/CanvasText/Highlight.
- O indicador não modifica regras, limite, drop, fabricação ou persistência.


## Assistente de criação — etapa atual acessível
- Progresso em lista ordenada nativa com cinco etapas nomeadas; o item ativo usa `aria-current="step"`.
- Os círculos preservam o tema fantasy e usam outline de foco da paleta/token existente para indicar visualmente a etapa corrente.
- Sem nova dependência; sequência e estado continuam no React existente (`criacaoPasso`).


## Safe area e overlays mobile
- O dock fixo em `max-width:760px` respeita `env(safe-area-inset-bottom, 0px)` no padding interno, mantendo o token de espaçamento original e elevando a área útil quando o dispositivo exige inset inferior.
- O shell reserva o mesmo inset além do padding de conteúdo para impedir que o último conteúdo rolável termine sob o dock/área de gestos.
- Toast global mobile sobe pela reserva do dock e safe area, evitando sobreposição à navegação.
- Fallback zero atende browsers que não reportam safe area; testar em aparelho real continua necessário.


## Acessibilidade de escolhas interativas — 21/12/2026
- Controles em cartões de equipamento, preparação e escolhas recebem altura mínima touch de 44px, preservando tokens quando maiores.
- `:focus-visible` aplica contorno primário de 2px com offset e margem de scroll para evitar foco oculto; controles selecionados recebem contorno duplo quando focados.
- `touch-action: manipulation` reduz atraso/gesto ambíguo em controles relevantes.
- CSS respeita reduced motion; nenhuma lógica de jogo é animada ou modificada.
- Referência: WCAG 2.2 Target Size Enhanced. A implementação é reforço pragmático e não certifica conformidade WCAG completa.


## Acessibilidade em cores forçadas
- O tema deve manter controles reconhecíveis quando o sistema substitui a paleta por cores de alto contraste.
- Borda de sistema identifica componentes interativos; `Highlight` identifica foco e seleção atual; `GrayText` indica controles desabilitados.
- Estados não devem depender exclusivamente de cor. Preservar rótulos, atributos ARIA e foco visível existentes.
- CSS implementado em `mundo-vivo.css` sob `@media (forced-colors: active)`. Validar manualmente em Windows High Contrast/forced colors e teclado; teste de runtime ainda pendente.

## Inventário — tokens e barra de capacidade

- Barras semânticas usam o componente compartilhado `ProgressBar` de `compartilhado/componentes/interface`; não usar o elemento HTML `progress` diretamente nas telas.
- Alvos touch, altura do trilho, cantos e estilos de alto contraste usam tokens de dimensão e superfície do sistema.
- Em ajustes de HUD/dock, valores de contorno, tipografia, espaçamento e camadas devem referenciar tokens; valores brutos em regras visuais comuns falham na análise arquitetural.


## Recuperação de cena com motor externo
- Montagem assíncrona Phaser deve apresentar loading via status e falha via alert, informar continuidade das ações alternativas e oferecer retry se o ciclo de montagem for seguro.
- Retry recria apenas a camada visual, cancela/destrói instância anterior e mantém geometria, estado de expedição e callbacks intactos.
- Botão com foco visível, altura mínima 44px e largura fluida para telas estreitas; usar tokens do tema.


## Cartas colecionáveis — componentes de apresentação

- A experiência usa a seção independente Cartas, com catálogo, abertura guiada, filtro de coleção e painel de detalhes.
- Os estados cromáticos ficam restritos às raridades atuais do domínio (comum e incomum); a moldura não cria raridade nova.
- Ilustrações usam atlas SVG de 21 cenas com elementos vetoriais animados, com respeito a prefers-reduced-motion.
- O verso é SVG original; o flip usa CSS 3D. Nenhuma biblioteca de animação adicional foi adicionada.


## Tokens do sistema de cartas

O catálogo e a abertura usam tokens semânticos dedicados para largura de cartas, proporções do pacote, profundidade, sombras de raridade e durações de movimento. Esses valores ficam em `compartilhado/estilos/tokens.css`; os módulos CSS da área de cartas usam apenas referências a tokens, incluindo em sombras, foco e animações. A coleção mantém as duas raridades existentes sem introduzir categorias no domínio.


## Grade ilustrada para áreas de jogo (Atividades)

- O componente específico `SeletorDeOficios` agrupa profissões por intenção de jogo e expande o bloco selecionado no próprio fluxo.
- O botão da biblioteca oficial fornece interação por teclado, estado `aria-pressed` e foco visível. A barra de XP fornece `role=progressbar` e valores numéricos.
- A grade reduz o número de GIFs em movimento: PNG nas opções não selecionadas e GIF derivado `*-suave.gif` somente no item consultado. O Vite gera os derivados a partir dos originais; `<source media="(prefers-reduced-motion: reduce)">` mantém a versão estática.
- Tokens adicionados em `compartilhado/estilos/tokens.css` controlam dimensões do bloco, área da imagem, gap e transição. CSS Modules contém os estilos específicos.
- O catálogo de recursos/receitas usa blocos responsivos, sem esconder requisitos, quantidades ou comandos existentes.


## Extensão de composição por finalidade — 22/12/2026

- **Personagem:** visão geral do legado, abas móveis e itens equipados recebem classes de apresentação específicas; o domínio permanece fonte dos atributos e estado de equipamento.
- **Inventário:** slots nomeados recebem seleção visual, painel de inspeção persistente no contexto e destaque para o equipamento selecionado.
- **Cidade:** estabelecimentos são blocos de lugar com arte de ícone específica já creditada. A cena panorâmica permanece um componente próprio e é selecionada a partir do estágio real da cidade.
- **Aventura:** destinos de serviço, masmorra, grupo e desafios recebem acentos distintos em vez de quatro cartões intercambiáveis.
- **Combate:** a cena de encontro reaproveita arte ambiental existente; imagens são decorativas, com texto de localização separado e legível.
- **Desafios:** cartões deixam o progresso numérico e o estado de conclusão visíveis.
- **Cartas:** acabamento de coleção por profissão, sem criar um destino separado enquanto a rota de cartas permanece dentro de Atividades.

Todos os ajustes usam CSS Modules e tokens já existentes. Não foram criadas novas regras de domínio, dados de itens, estatísticas, destinos ou recompensas. As rotas Missões e Estatísticas não existem no mapa de navegação atual; Desafios é o destino funcional de marcos e a coleção de cartas permanece em Atividades.
