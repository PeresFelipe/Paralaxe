# Índice da documentação

O que está fora de [`historico/`](historico/README.md) vale hoje. O que está dentro registra como o jogo chegou até aqui e pode contradizer o jogo atual.

## Comece por aqui

| Quero saber | Leia |
| --- | --- |
| Onde o trabalho parou e como continuar | [Continuidade](CONTINUIDADE.md) |
| O que existe na versão atual | [Estado atual](implementacao/ESTADO-ATUAL.md) |
| Como o jogo funciona, em desenhos | [Fluxograma](arquitetura/FLUXOGRAMA-DO-JOGO.md) |
| Quanto do projeto já foi feito e o que falta | [GDD comparado com o jogo](GDD-E-O-JOGO.md) |
| O que mudou em cada versão | [Notas de atualização](../NOTAS-DE-ATUALIZACAO.md) |

## Projeto do jogo

- [GDD](GDD.md): regras, mundo e história.
- [Ciclo de jogo](CICLO-DE-JOGO.md): por que voltar todo dia, sem cobrança nem prêmio que some.
- [Experiência do jogador](implementacao/EXPERIENCIA-DO-JOGADOR.md): a pergunta que cada tela responde.
- [UX-GDD](UX-GDD.md): navegação e comportamento das telas, em detalhe.
- [Contagem de uso](implementacao/CONTAGEM-DE-USO.md): o que o jogo conta, o painel de observação e quem pode abri-lo.
- [Cartas](implementacao/SISTEMA-DE-CARTAS-PROFISSOES.md), [Incursão Automática](implementacao/INCURSAO-AUTOMATICA-DUN-LIATH.md), [Personagem](implementacao/ABA-PERSONAGEM-2026-12-23.md) e [Grupo e Mira](implementacao/GRUPO-AMEACA-MIRA.md).
- Cidade: [regras das obras](implementacao/INTERFACE-COM-LOGICA-2026-12-23.md#cidade) e [pedidos, amizade e clima](CICLO-DE-JOGO.md#2-quadro-de-pedidos).
- [Equilíbrio](implementacao/VALIDACAO-DE-EQUILIBRIO-2026-12-23.md): chances de vitória, preços e prêmio de cada obra.

## Código

- [Arquitetura](../ARCHITECTURE.md): onde cada coisa fica e as regras permanentes.
- [Guia do código](implementacao/GUIA-DO-CODIGO.md) e [mapa de arquivos](arquitetura/MAPA-DE-ARQUIVOS.md).
- [Tecnologias](arquitetura/STACK-TECNOLOGICO-2026.md) e [decisões](arquitetura/decisoes/).
- [Testes e segurança](arquitetura/TESTES-E-SEGURANCA.md) e [revisão de segurança](implementacao/REVISAO-DE-SEGURANCA-2026-12-23.md).
- [Conta e login com Google](implementacao/ACESSO-LOCAL-E-AUTENTICACAO.md), [cópia das partidas](implementacao/BACKUP-PARTIDAS-LOCAIS.md) e [modo de testes](implementacao/DEBUG-LOCAL.md).
- [Fotos automáticas das telas](implementacao/CAPTURAS-VISUAIS-PLAYWRIGHT.md), [cena da masmorra](implementacao/DUNGEON-2D-REUSO.md) e [nomes em português](implementacao/TRADUCAO-PTBR.md).

## Aparência

- [Design system](design-system/DESIGN_SYSTEM.md).
- [Regras de CSS](padroes-interface-css.md), [interface com lógica](implementacao/INTERFACE-COM-LOGICA-2026-12-23.md) e [aplicativo Android](../aplicativos/paralaxe-android/README.md).
- [Cores do texto](implementacao/CORES-DO-TEXTO-2026-12-23.md), [ícones dos itens](implementacao/ICONES-DOS-ITENS-2026-12-23.md) e [movimento](implementacao/JOGO-VIVO-2026-12-22.md).
- [Logo](identidade/LOGO.md), [pinturas antigas da cidade](arte-cidade/README.md) e [créditos](../CREDITOS.md).

`arte/`, `arte-cidade/`, `identidade/` e `terceiros/` guardam originais e licenças usados pelas ferramentas. `capturas/` tem as fotos do README.

## Como manter

- Atualize o documento que vale em vez de criar outro com data no nome.
- Quando um texto deixar de valer, mova para `historico/`. Não apague.
- Todo documento novo entra neste índice.
