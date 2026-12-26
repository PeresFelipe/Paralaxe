# Um ícone para cada item — 23/12/2026

Antes, dezenas de itens dividiam o mesmo desenho: toda madeira era a mesma tora, todo minério a mesma pedra e as 21 armas de Prestígio a mesma espada. Agora cada item e cada equipamento tem o seu.

## De onde vem cada desenho

| Pasta em `publico/arte/icones/` | Conteúdo | Licença |
| --- | --- | --- |
| `itens/` | 184 desenhos do projeto: madeiras, minérios, lingotes, peixes, ervas, comidas, preparos, arcos e peças sem equivalente livre | do projeto |
| `crawl/` | Armas de Prestígio, algumas armaduras e livros, de Dungeon Crawl Stone Soup | CC0 1.0 |
| `psy88620/` | Ferramentas de ofício, peças de aço, espólios e peças dos caminhos; o autor informa que foram geradas com IA | CC0 1.0 |
| `shikashi/`, `kenney/` | Peças que já existiam, agora usadas por um item só | CC BY 4.0 e CC0 1.0 |

O arquivo leva o ID da definição do item.

## Lógica dos desenhos

- **Materiais comuns** seguem o que o nome irlandês quer dizer: `beith` é bétula de casca branca, `copar` é cobre com pátina verde, `iarann` é hematita cor de ferrugem, `sairdin` vem em trio.
- **Materiais de Prestígio** seguem o sentido do nome ou a divindade: `gealach` é uma lua, `nuada` uma mão de prata, `goibniu` uma bigorna, `dagda` um caldeirão.
- **Produtos** lembram a matéria-prima: a liga leva o sinal do minério, o prato usa o peixe da receita e o arco a madeira da árvore.

## Como acrescentar um item

1. Desenhe em `ferramentas/arte/iconesDosItens/` no módulo do ofício, com o ID como chave, ou inclua a peça em `fontes.py`.
2. Rode `python3 ferramentas/arte/montarIconesDosItens.py` (precisa de Pillow). Para refazer as peças importadas, passe as pastas dos clones do Crawl Tiles e do psy88620.
3. Materiais, comidas e preparos entram sozinhos pelos catálogos; equipamentos precisam de uma linha em `iconesDosRecursos.ts`.

Os testes acusam item sem arquivo e desenho repetido, inclusive com os símbolos da interface.
