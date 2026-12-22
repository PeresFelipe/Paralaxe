# Refatoração de Atividades — áreas ilustradas

**Branch:** \`features/redesign-areas-ilustradas\`  
**Destino do PR:** \`features/automacaoIA\`  
**Data:** 22/12/2026

## Escopo implementado

- Substituído o dropdown Radix do seletor de ofícios por uma grade ilustrada acessível, agrupada em Coleta e Produção.
- Sete blocos apresentam arte, rótulo, nível, XP, progresso e estado de trabalho ativo.
- O bloco consultado expande dentro da própria grade, com arte animada e informações de contexto.
- A arte dos blocos usa PNG nas opções não selecionadas e GIF somente na opção selecionada.
- O catálogo de recursos e receitas recebeu uma composição em blocos responsivos, mantendo textos, requisitos, ingredientes, quantidades, comparações e ações.
- A cena usa os GIFs derivados `*-suave.gif`, gerados pelo script de preparação a partir dos GIFs originais e incluídos na cobertura de créditos; os PNGs estáticos permanecem como alternativa para movimento reduzido.
- Design system, UX-GDD, estado atual, créditos e documentação de pesquisa atualizados.

## Lógica de jogo preservada

A prop \`selecionado\` é a profissão consultada. A prop \`emCurso\` é o ofício com trabalho principal em execução. O componente só chama \`aoSelecionar\`; não chama comandos de iniciar/parar, não altera o estado da partida e não persiste trabalho. Os callbacks existentes em \`TelaDeAtividades\` permanecem responsáveis por trabalho principal/secundário/terciário, fabricação, prioridade, prestígio, minigames e Jornada.

## Decisões técnicas

- CSS Grid e transições CSS com tokens: suficientes para sete áreas e um estado expandido.
- Motion não foi adicionado: layout animation avançada não justifica o bundle adicional neste caso.
- PixiJS não foi adicionado: não há partículas, câmera ou volume de sprites que justifiquem canvas.
- Phaser continua reservado à apresentação da masmorra já existente.
- Nenhum asset externo foi incorporado; foram reutilizadas as cenas já creditadas do projeto.
- Acessibilidade: Button oficial, \`aria-pressed\`, foco visível, barra XP com \`role=progressbar\`, imagens decorativas com alt vazio e alternativa de movimento reduzido.

## Referências e limitações

O Shorts fornecido não abriu nesta sessão e as três imagens anteriores não estavam disponíveis no armazenamento acessível. A documentação de pesquisa registra essas limitações e compara Firestone Idle RPG, Umbranomicon, Evil Hunter Tycoon como referência não confirmada para Evil Hunter Town, Stardew Valley, Cozy Grove, Spiritfarer, Melvor Idle e Forager, sem copiar arte ou marca.

## Validação

Revisão estática via GitHub da implementação e dos nomes reais dos assets: concluída. Não foi possível executar \`pnpm verificar\`, \`pnpm compilar\`, Playwright, Android WebView ou produzir capturas reais porque não havia checkout/runtime local do repositório nesta sessão. Essas verificações ficam explicitamente pendentes; a compilação não é presumida. O workflow `Validar versão 0.1` foi iniciado automaticamente pelo GitHub após a abertura/atualização do PR (`pull_request`); não foi acionado manualmente e nenhum arquivo de GitHub Actions foi alterado.


## Expansão da refatoração às demais telas existentes

A mesma direção foi aplicada sem uniformizar todos os sistemas:
- **Personagem:** efigie e legado na visão geral; trilho de abas; equipamento como peças individuais com estado equipado; técnicas em painéis curtos; Inventário como grade inspecionável.
- **Inventário:** slots e itens mantêm a semântica existente, enquanto seleção, inspeção e ação de equipar recebem uma hierarquia visual própria.
- **Cidade:** panorama de estágio continua vindo de `ResumoDaCidade`/`CenaDaCidade`, que usa a definição real do domínio e alterna para arte vertical em telas estreitas. Os seis estabelecimentos/serviços agora usam os ícones ilustrados específicos já existentes no projeto.
- **Aventura:** panorama da aventura e quatro destinos com acentos visuais distintos. A navegação e as ações atuais permanecem em seus callbacks.
- **Combate:** preparação e encontro contextualizados pela paisagem de Aventura existente, no lugar de um marcador de texto sem imagem.
- **Desafios:** resumo e cartões de progresso com estado de conclusão separado visualmente.
- **Cartas:** identidade de códice na coleção por profissão, permanecendo dentro de Atividades, sem criar nova rota nem duplicar o estado de cartas.

Não há rotas/telas independentes para Missões ou Estatísticas na navegação atual. Não foram adicionadas rotas sem mecanismo funcional no domínio.

## Verificações

Checagem estática via GitHub: as referências de classe dos CSS Modules novos correspondem às classes definidas e as variáveis CSS usadas pelos módulos novos estão presentes em `styles/tokens.css`. As cenas da Cidade e os ícones dos estabelecimentos já existiam e estão registrados no catálogo de créditos. O CI automático [#51094659028](https://github.com/PeresFelipe/Paralaxe/actions/runs/51094659028) passou por idioma, testes de scripts, análise de arquitetura, tipos, 127 testes, créditos/licenças e compilação de produção. O script agregado `pnpm verificar` não foi invocado diretamente; seus quatro comandos constituintes foram executados individualmente com sucesso. `pnpm validar:visual`, `pnpm validar:visual:jornadas`, Playwright em navegador real, Android WebView e capturas reais não foram executados. O clone local falhou por indisponibilidade de resolução de `github.com`.

## Integração com Cartas — 22/12/2026

A integração com a base `features/automacaoIA` preserva a seção independente Cartas introduzida pelo PR #57 e incorpora a refatoração visual desta entrega. A resolução combinou os tokens CSS dos dois trabalhos sem nomes duplicados, manteve os registros de assets de Cartas no catálogo de créditos e reuniu as seções acrescentadas aos documentos de UX, Android, Design System, redesign, estado atual e evidências Playwright. O commit original desta refatoração permanece na ancestralidade do commit de integração.

A execução automática pós-atualização [#51099900272](https://github.com/PeresFelipe/Paralaxe/actions/runs/51099900272) falhou na verificação de idioma porque o assunto do commit de integração usa o prefixo não permitido `mesclagem:`. As etapas seguintes — análise, tipagem, testes, créditos e compilação — foram ignoradas; não interpreto essa falha de metadados como aprovação nem como defeito de código. A compilação da árvore combinada ainda não está comprovada. A validação visual Playwright e a compatibilidade real com Android WebView continuam pendentes. Nenhum workflow foi iniciado manualmente.
