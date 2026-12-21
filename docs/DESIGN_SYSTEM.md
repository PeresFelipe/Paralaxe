# Design System — Mundo Vivo

Revisão: 20/12/2026 · Implementação: `aplicativos/jogo/fonte/mundo-vivo.css`

## Fundamentos
- Fantasia habitada com madeira, pedra, musgo, metal envelhecido e pergaminho.
- Hierarquia editorial: serifas nos títulos, sans-serif no texto operacional e valores tabulares.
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
- Marca Antiquity Print local; títulos Georgia/serif; corpo Inter/system-ui.
- Contornos em verde mineral ou âmbar; cantos 5–18 px com assimetria pontual.
- Sombras concentradas no HUD, hero e modais, sem aplicar sombra a cada linha de catálogo.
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
