# Créditos de assets — UI Mundo Vivo

Revisão: 20/12/2026 · Branch `AQUI2`

## Asset autoral incluído

| Recurso | Autor | Licença/origem | Caminho | Modificações e atribuição |
|---|---|---|---|---|
| Vale da Cidade Livre — panorama vetorial | Projeto Paralaxe | Produção original do projeto; sem arte/código de terceiros | `aplicativos/jogo/publico/arte/ui/vale-paralaxe-viva.svg` | SVG desenhado para a UI Mundo Vivo; muralhas, casas, ponte, rio, vegetação, lanternas e habitantes estilizados. Crédito no catálogo e em `CREDITOS.md`. |

## Recursos locais preservados

| Recurso | Autor/origem | Licença registrada | Uso |
|---|---|---|---|
| Antiquity Print | SciGho | CC BY 4.0; © 2021 SciGho | Marca; arquivo e aviso preservados. |
| Shikashi's Fantasy Icons Pack | Matt Firth (shikashipx); aviso v2 também menciona game-icons.net | CC BY 4.0 no pack; CC BY 3.0 citado para desenhos-base no aviso v2 | Ícones existentes; nenhum recorte novo nesta branch. |
| Dark Ages UI | Hypnobius | Licença própria do autor, preservada no arquivo local | Molduras já distribuídas; nenhum recorte novo nesta branch. |
| Cenas, retratos e animações de atividades | Projeto Paralaxe | Produção visual do projeto, conforme aviso original | Reutilizados nas telas contextuais existentes. |

## Pesquisa de candidatos não incorporados

- Kenney — Tiny Dungeon: o autor identifica CC0 1.0 e uso comercial permitido. Foi avaliado, mas a linguagem pixel-art não se alinha à arte atual; nenhum arquivo foi copiado.
- Universal Indie UI Kit — Fantasy RPG: distribuição identificada como CC0; não incorporado por volume de arquivos e diferença de linguagem visual.
- Nenhum código externo ou dependência nova foi incorporado.

Cada arquivo mantém seus termos individuais; este documento não substitui os avisos e licenças originais.


## Pacotes pesquisados e não incorporados

- [Kenney — Tiny Dungeon](https://kenney-assets.itch.io/tiny-dungeon): página do autor declara CC0 1.0; [texto da licença CC0](https://creativecommons.org/publicdomain/zero/1.0/). Rejeitado para esta interface por linguagem pixel-art distinta; nenhum arquivo foi baixado/copied.
- [Universal Indie UI Kit — Fantasy RPG](https://immortalblizz.itch.io/fantasy-rpg-assets): a página do pacote informa CC0; não incorporado porque o conjunto visual e seu volume não acrescentavam valor suficiente à nova arte vetorial.

## Código aberto pesquisado e decisão de uso

| Projeto | Licença indicada na origem | Decisão |
|---|---|---|
| [crystal-menu-ui](https://github.com/zq52xy/crystal-menu-ui) | MIT | Sem cópia; API e linguagem visual focam HUD glass de JRPG. |
| [ciefa/idle-game-template](https://github.com/ciefa/idle-game-template) | MIT | Crédito de adaptação anterior já existente no repositório; nenhuma nova cópia. |
| [OpenIdle-Engine](https://github.com/simonfruehauf/OpenIdle-Engine) | MIT | Somente referência; não usar uma engine paralela sobre o domínio próprio do Paralaxe. |

A ausência de incorporação é intencional: a cena SVG nova foi criada para o Paralaxe e os componentes existentes foram reestilizados sem introduzir pacotes com licenças ou assets desnecessários.


## Pesquisa adicional — 21/12/2026

- [Kenney Game Assets All-in-1](https://kenney.itch.io/kenney-game-assets): pacote com mais de 60 mil recursos; página do autor informa CC0 1.0, uso comercial sem atribuição e formatos variados. Candidato para futuras necessidades de arte/props, mas não integrado nesta execução porque adicionar um bundle grande sem selecionar arquivos específicos aumentaria o peso e não resolveria a melhoria de acessibilidade aplicada. Confirmar o aviso/licença do arquivo individual antes de importar.
- [Lucide / lucide-react](https://github.com/lucide-icons/lucide): biblioteca de ícones SVG e pacote React; fonte oficial declara licença ISC, compatível com uso comercial conforme os termos e aviso de copyright. Avaliado como possível referência, sem integração: o projeto já mantém ícones e catálogo próprios, e nenhuma lacuna visual identificada exigiu uma dependência adicional.
- [W3C WAI — WCAG 2.2 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced): orientação de alvo mínimo de 44 × 44 CSS px (critério AAA). Aplicada como referência de usabilidade para dock touch, sem incorporação de código/asset externo.

Nenhum novo código de terceiros ou arquivo de arte foi integrado nesta execução; as referências foram documentadas e descartadas/retidas para oportunidades futuras.


## Pesquisa de UI/UX — 21/12/2026 (feedback de capacidade)

| Fonte | Autor/licença anunciada na origem | Pesquisa/decisão | Integração |
|---|---|---|---|
| [Block UI](https://github.com/malilion/BlockUI) | Projeto malilion; README anuncia MIT e arte original | Referência React/TS para inventário e feedback de estado; estilo pixel/crafting não combina integralmente com Paralaxe | Nenhum código/asset copiado |
| [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg) | Licença não assumida sem inspeção completa de LICENSE neste ciclo | Arquitetura overlay e HUD/inventory pesquisada; não é necessário adicionar Zustand/Motion ou bridge | Nenhuma integração; licença não tratada como autorização |
| [Fantasy Pixel UI - 500](https://riclmbr.itch.io/fantasy-pixel-ui-500-rpg-pixel-art-ui-elements) | Página anuncia CC0 | Pacote amplo de UI fantasy; descartado por pixel art e escopo gráfico sem necessidade | Não baixado/integrado |
| [Universal Indie UI Kit - Fantasy](https://immortalblizz.itch.io/fantasy-rpg-assets) | Página anuncia CC0 e uso comercial | Painéis parchment/hand-painted; descartado por mistura de linguagem visual | Não baixado/integrado |
| [Dark Fantasy RPG Free Starter](https://parkeusung.itch.io/dark-fantasy-rpg-free-starter) | Página anuncia CC0 1.0 comercial | Ícones, 9-slice, VFX e SFX; não atende à barra de capacidade e pode introduzir outro estilo | Não baixado/integrado |

A implementação usa HTML progress nativo, CSS local e estado derivado de funções do domínio já existentes. Sem asset/código externo novo. Páginas de pacote são declarações do distribuidor; antes de qualquer importação futura, revisar LICENSE.txt/termos incluídos no arquivo específico e registrar versão, atribuição, modificações e caminho.
