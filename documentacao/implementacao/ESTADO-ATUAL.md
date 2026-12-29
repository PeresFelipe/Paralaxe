# Estado atual

Versão 0.35.0, de 29/12/2026. Descreve o que está no jogo. As mudanças de cada versão estão em [Notas de atualização](../../NOTAS-DE-ATUALIZACAO.md), e a comparação com o projeto, em [GDD e o jogo](../GDD-E-O-JOGO.md).

## Onde roda

| Forma | Situação |
| --- | --- |
| Navegador | https://paralaxe.felipe-peres.workers.dev, publicado a cada mudança em `features/automacaoIA`. Pode ser instalado e abre sem internet |
| Android | APK de teste gerado em `main` e `develop`. Ainda sem assinatura de loja e sem login com Google |

## Conta e save

- O save principal fica no navegador (IndexedDB, esquema 19). Partidas de todas as versões anteriores continuam abrindo.
- Convidado joga só no navegador. Com a conta Google, uma cópia vai para o servidor e o jogo continua em outro aparelho.
- Se os dois aparelhos avançaram, o jogador escolhe qual manter.
- Também dá para exportar e importar as partidas em arquivo.
- Uma aba joga por vez.
- O jogo conta visitas, tempo por tela, tutorial e retorno em somas anônimas, e o dono vê tudo em um painel. A pessoa pode desligar. Ver [Contagem de uso](CONTAGEM-DE-USO.md).

Detalhes: [Acesso e autenticação](ACESSO-LOCAL-E-AUTENTICACAO.md) e [Backup](BACKUP-PARTIDAS-LOCAIS.md).

## Conteúdo

| Assunto | O que há |
| --- | --- |
| Personagem | 6 classes, 7 presentes, 7 atributos, nível 1 a 99, 20 técnicas, com lições abertas a todas as classes, árvore de Prestígio com 32 nós |
| Ofícios | 7, do nível 1 ao 99, com Prestígio I a III, 116 coletas, 139 receitas, minigames e ferramentas |
| Equipamentos | 120 modelos, reforço até +2, raridades de Comum a Lendário e duas Relíquias |
| Aventura | 4 caminhos com 20 criaturas e escolha entre luta em tela cheia ou na página; Dún Liath e Cill Bháite, em 4 dificuldades cada; Incursão Automática |
| Cidade | 8 distritos com 35 obras, Mercado, Banco, Códice, Quadro de Pedidos, clima, amizade e histórias da Maeve e da Orla |
| Cartas | 27, de ofício e de luta, com 4 níveis |
| Metas | 105 conquistas |
| Fora do jogo | Trabalho com o jogo fechado, a partir de 8 horas, e atividades da Vida Real |

## Disponível só em um lugar

- **Grupo e Mira:** a parceira é encontrada em Cill Bháite, luta em dupla e pode ser recrutada na Taverna. Acompanha o herói só nessa masmorra. Ver [Grupo, Ameaça e Mira](GRUPO-AMEACA-MIRA.md).

## O que ainda não existe

Missão pessoal de Mira, finais da história, luta contra vários inimigos e comércio entre jogadores. A lista completa e a ordem sugerida estão em [GDD e o jogo](../GDD-E-O-JOGO.md#o-que-falta).

## Qualidade

- `pnpm verificar` confere arquitetura, estilos, tipos, testes e créditos. O GitHub repete tudo a cada PR, tira fotos das telas em sete tamanhos e joga uma partida completa em cada masmorra.
- Cobertura e o que cada teste protege: [Testes e segurança](../arquitetura/TESTES-E-SEGURANCA.md).

## Ao publicar uma versão

Atualize o número e a data no topo e as linhas da tabela que mudaram.
