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


## Pesquisa de UI/UX e assets — 21/12/2026 (dock/safe area)

| Referência | Autor/fonte | Licença/uso declarado na fonte | Decisão nesta execução |
|---|---|---|---|
| [W3C WCAG 2.2 Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced) | W3C | Padrão público de acessibilidade | Usado como referência de alvo touch; sem código/asset importado. |
| [MDN CSS env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env) | MDN / Mozilla | Documentação web pública | Referência técnica para `safe-area-inset-bottom` e fallback; CSS nativo. |
| [Block UI](https://github.com/malilion/BlockUI) | malilion | README declara MIT | Pesquisado; não copiado por linguagem pixel/block incompatível com a arte diorama do Paralaxe e por não tratar safe area/overlay desta UI. |
| [React + PixiJS RPG UI Kit](https://github.com/CesarAugustoAndrade/ui-pixi-rpg) | CesarAugustoAndrade | Licença não confirmada nesta leitura da página de apresentação | Apenas referência de arquitetura overlay; não incorporado nem redistribuído. |
| [Fantasy UI Kit Lite](https://willosuna.itch.io/fantasy-ui-kit-lite) | Willosuna | Página declara uso comercial gratuito | Não baixado nem integrado; pixel art diverge da direção visual atual. |
| [Classic Dark Fantasy RPG UI Kit](https://amompharetus.itch.io/classic-dark-fantasy-rpg-ui-kit) | Amompharetus | Página declara CC0 para gráficos/UI e SIL OFL 1.1 para fontes | Não integrado; nenhum arquivo baixado. Candidato para avaliação de estilo em outro ciclo. |

Nenhum asset, fonte ou código externo foi integrado nesta execução. As páginas de candidatos foram pesquisadas; antes de qualquer uso futuro, verificar licença dentro do pacote baixado, aviso de autor, redistribuição e atribuição. A implementação atual usa apenas CSS nativo e os tokens/arte já presentes no projeto.
