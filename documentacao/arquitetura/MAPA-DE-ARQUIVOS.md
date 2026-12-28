# Mapa de arquivos

O que cada arquivo faz. Para ver como eles trabalham juntos, comece pelo [fluxograma do jogo](FLUXOGRAMA-DO-JOGO.md).

> Gerado por `pnpm mapa` a partir do cabeçalho `@file` de cada arquivo. Não edite aqui: mude o cabeçalho e rode o comando.

Não estão na lista: `Nome.module.css`, que é o visual do arquivo ao lado; `*.test.ts`, que testa o arquivo ao lado; e `index.ts`, que só reúne os componentes de uma pasta.

## O jogo

`aplicativos/jogo/fonte/`

| Arquivo | O que faz |
| --- | --- |
| [`principal.tsx`](../../aplicativos/jogo/fonte/principal.tsx) | Porta de entrada: carrega os estilos, abre o armazenamento e monta o jogo na página. |

### aplicativo

| Arquivo | O que faz |
| --- | --- |
| [`Aplicativo.tsx`](../../aplicativos/jogo/fonte/aplicativo/Aplicativo.tsx) | Coordenação principal da aplicação: carregar, criar, selecionar e salvar partidas. |
| [`EntradaDoJogo.tsx`](../../aplicativos/jogo/fonte/aplicativo/EntradaDoJogo.tsx) | Decide quem joga e onde o progresso fica: convidado, só no navegador, ou conta Google. |
| [`EstruturaDoJogo.tsx`](../../aplicativos/jogo/fonte/aplicativo/EstruturaDoJogo.tsx) | Estrutura visual da partida e navegação entre Personagem, Atividades, Aventura e Cidade. |

### aplicativo/abas

| Arquivo | O que faz |
| --- | --- |
| [`UmaAbaPorVez.tsx`](../../aplicativos/jogo/fonte/aplicativo/abas/UmaAbaPorVez.tsx) | Tela de quem abre o jogo numa segunda aba. O jogo só é montado na aba que tem a vez. |
| [`disputaDoJogo.ts`](../../aplicativos/jogo/fonte/aplicativo/abas/disputaDoJogo.ts) | Garante que só uma aba tenha o jogo aberto: duas gravariam o mesmo personagem e a última apagaria o progresso da outra. |

### aplicativo/atualizacao

| Arquivo | O que faz |
| --- | --- |
| [`EstadoDoJogoWeb.tsx`](../../aplicativos/jogo/fonte/aplicativo/atualizacao/EstadoDoJogoWeb.tsx) | Avisos de disponibilidade sem conexão, atualização e instalação do aplicativo web. |
| [`atualizacaoDoJogo.ts`](../../aplicativos/jogo/fonte/aplicativo/atualizacao/atualizacaoDoJogo.ts) | Descobre se o site publicou outra versão e recupera abas que pedem arquivos já substituídos. |

### aplicativo/estrutura

| Arquivo | O que faz |
| --- | --- |
| [`AvisoDoJogo.tsx`](../../aplicativos/jogo/fonte/aplicativo/estrutura/AvisoDoJogo.tsx) | Aviso flutuante da partida: rotina, conquista ou erro. |
| [`BarraLateral.tsx`](../../aplicativos/jogo/fonte/aplicativo/estrutura/BarraLateral.tsx) | Menu do jogo: trilho lateral no computador e abas no rodapé do celular. |
| [`BarraSuperior.tsx`](../../aplicativos/jogo/fonte/aplicativo/estrutura/BarraSuperior.tsx) | Cabeçalho da partida: quem joga, moedas, trabalhos em curso e a entrada das Configurações no celular. |
| [`PaineisRapidos.tsx`](../../aplicativos/jogo/fonte/aplicativo/estrutura/PaineisRapidos.tsx) | Consultas rápidas sobre a tela atual: trabalhos, bolsa e meta. |
| [`trabalhosEmCurso.ts`](../../aplicativos/jogo/fonte/aplicativo/estrutura/trabalhosEmCurso.ts) | Quais trabalhos estão em andamento, para o cabeçalho, o menu e a consulta rápida. |

### aplicativo/kit-de-interface

| Arquivo | O que faz |
| --- | --- |
| [`KitDeInterface.tsx`](../../aplicativos/jogo/fonte/aplicativo/kit-de-interface/KitDeInterface.tsx) | Vitrine dos componentes do kit em /ui-kit. Só existe no desenvolvimento. |

### aplicativo/partida

| Arquivo | O que faz |
| --- | --- |
| [`acoesDaCidade.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/acoesDaCidade.ts) | Comandos da cidade: concluir obra, comprar, vender, ampliar espaço e travar item. |
| [`acoesDeOficios.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/acoesDeOficios.ts) | Casos de uso dos ofícios. Cada comando opera sobre a partida corrente recebida pela fila. |
| [`acoesDoBanco.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/acoesDoBanco.ts) | Adaptadores de comandos do banco. Estoque e capacidade continuam sendo regras do domínio. |
| [`acoesDoPersonagem.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/acoesDoPersonagem.ts) | Comandos do personagem; pré-condições são avaliadas dentro da mesma fila que salva a alteração. |
| [`partida.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/partida.ts) | Processa o trabalho que se acumulou, com o jogo aberto ou fechado, e escreve o resumo do que rendeu. |
| [`partidaDeDebug.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/partidaDeDebug.ts) | Cria uma cópia explícita de testes. Não altera o personagem nem os catálogos de origem. |
| [`portasDasAcoes.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/portasDasAcoes.ts) | O que os comandos da partida recebem de fora: a fila que salva, o horário e se há risco em curso. |
| [`useAplicativoDaPartida.ts`](../../aplicativos/jogo/fonte/aplicativo/partida/useAplicativoDaPartida.ts) | Coração do aplicativo: abre, cria e troca partidas, processa o trabalho a cada cinco segundos, passa todo comando pela fila que salva e avisa o que mudou. |

### aplicativo/som

| Arquivo | O que faz |
| --- | --- |
| [`CamadaDeSom.tsx`](../../aplicativos/jogo/fonte/aplicativo/som/CamadaDeSom.tsx) | Liga o som ao primeiro toque e dá voz a todos os botões, sem que cada tela precise saber disso. |
| [`useSonsDaPartida.ts`](../../aplicativos/jogo/fonte/aplicativo/som/useSonsDaPartida.ts) | Sons do que muda na partida e música do momento. |

### compartilhado/animacao

| Arquivo | O que faz |
| --- | --- |
| [`CamadaDeVida.tsx`](../../aplicativos/jogo/fonte/compartilhado/animacao/CamadaDeVida.tsx) | Camada decorativa única do aplicativo: partículas e profundidade das cenas. |
| [`CenaEmPixel.tsx`](../../aplicativos/jogo/fonte/compartilhado/animacao/CenaEmPixel.tsx) | Cena animada em pixel art, 1920 × 1080, que preenche o elemento pai. |
| [`RetratoVivo.tsx`](../../aplicativos/jogo/fonte/compartilhado/animacao/RetratoVivo.tsx) | Herói animado da ficha e do combate, com a mesma arte escolhida na criação do personagem. |
| [`ValorVivo.tsx`](../../aplicativos/jogo/fonte/compartilhado/animacao/ValorVivo.tsx) | Número do cabeçalho que reage a ganhos e perdas. A variação flutuante é decorativa; o valor é o texto real. |
| [`artesDasClasses.ts`](../../aplicativos/jogo/fonte/compartilhado/animacao/artesDasClasses.ts) | Liga cada classe ao seu GIF e à sua folha de animação. |
| [`eventosDeVida.ts`](../../aplicativos/jogo/fonte/compartilhado/animacao/eventosDeVida.ts) | Pedidos de efeito visual. São decorativos: ninguém depende deles para concluir uma ação. |
| [`motorDeParticulas.ts`](../../aplicativos/jogo/fonte/compartilhado/animacao/motorDeParticulas.ts) | Partículas do Paralaxe em um único canvas sobre a página. Só respondem a uma ação: nada flutua sobre os textos, e o laço para quando não há o que desenhar. |
| [`useListaAnimada.ts`](../../aplicativos/jogo/fonte/compartilhado/animacao/useListaAnimada.ts) | Faz os itens de uma lista deslizarem ao entrar, sair ou mudar de lugar. |
| [`useMovimentoReduzido.ts`](../../aplicativos/jogo/fonte/compartilhado/animacao/useMovimentoReduzido.ts) | Diz às telas se o jogador ou o sistema pediu menos movimento, assim que isso muda. |
| [`vida.css`](../../aplicativos/jogo/fonte/compartilhado/animacao/vida.css) | Paralaxe vivo: movimento global da interface. Durações, cores e medidas ficam em estilos/tokens.css. |

### compartilhado/aparelho

| Arquivo | O que faz |
| --- | --- |
| [`aplicativoAndroid.ts`](../../aplicativos/jogo/fonte/compartilhado/aparelho/aplicativoAndroid.ts) | Diz se o jogo roda dentro do aplicativo Android ou em um navegador. |

### compartilhado/apresentacao

| Arquivo | O que faz |
| --- | --- |
| [`acontecimentos.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/acontecimentos.ts) | Traduz cada linha do registro da luta no que a cena deve mostrar. |
| [`efeitosDosIcones.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/efeitosDosIcones.ts) | Personalidade de movimento de cada ícone do jogo. O tipo exige uma entrada por símbolo da interface; o desenho de um item herda o gesto do ofício ou do tipo de peça. |
| [`estatisticas.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/estatisticas.ts) | Texto e tom das mudanças de estatística, iguais na ficha, na bolsa e na fabricação. |
| [`formatarAusencia.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/formatarAusencia.ts) | Converte o tempo ausente em um resumo legível. |
| [`formatarDuracao.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/formatarDuracao.ts) | Escreve uma duração em segundos como texto curto, por exemplo 2m 30s. |
| [`iconesDosRecursos.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/iconesDosRecursos.ts) | Mapeamento entre identificadores do jogo e os ícones dos pacotes de arte. |
| [`magias.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/magias.ts) | Magias animadas das lutas: qual desenho cada golpe pede. Desenhos de Ansimuz (CC0). |
| [`rotulosDaInterface.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/rotulosDaInterface.ts) | Textos curtos e repetidos da interface; nomes e descrições do jogo permanecem nos catálogos de conteúdo. |
| [`rotulosDoJogo.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/rotulosDoJogo.ts) | Rótulos e agrupamentos usados na apresentação de profissões e itens. |
| [`textoDeBusca.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/textoDeBusca.ts) | Compara nomes sem exigir acentos nem maiúsculas: "scadan" encontra "Scadán". |
| [`tons.css`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/tons.css) | Cores de sentido do texto. O :root e o atributo repetido dão prioridade sobre a cor padrão do cartão sem usar !important. |
| [`tons.ts`](../../aplicativos/jogo/fonte/compartilhado/apresentacao/tons.ts) | Sentido das cores de texto do jogo. A cor reforça uma informação que já está escrita; nunca a substitui. perigo (vermelho): perda, dano, falta ou erro. atencao (amarelo): requisito, risco próximo ou crítico. ganho (verde): cura, conquista ou pronto. raro (azul), epico (roxo) e lendario (laranja): raridade. |

### compartilhado/componentes/JanelaDeLeitura

| Arquivo | O que faz |
| --- | --- |
| [`JanelaDeLeitura.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/JanelaDeLeitura/JanelaDeLeitura.tsx) | Janela para textos longos: título e Fechar parados no topo, conteúdo rolando. |

### compartilhado/componentes/ListaEmPartes

| Arquivo | O que faz |
| --- | --- |
| [`ListaEmPartes.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/ListaEmPartes/ListaEmPartes.tsx) | Mostra uma lista longa aos poucos, para a página não virar uma rolagem sem fim. |

### compartilhado/componentes/PainelRapido

| Arquivo | O que faz |
| --- | --- |
| [`PainelRapido.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/PainelRapido/PainelRapido.tsx) | Folha de consulta rápida compartilhada por Jornada e Inventário. |

### compartilhado/componentes/interface/Button

| Arquivo | O que faz |
| --- | --- |
| [`Button.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/Button/Button.tsx) | Botão do jogo, com todas as aparências permitidas e o estado de espera. |

### compartilhado/componentes/interface/Card

| Arquivo | O que faz |
| --- | --- |
| [`Card.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/Card/Card.tsx) | Cartão que agrupa conteúdo, com ou sem moldura. |

### compartilhado/componentes/interface/Checkbox

| Arquivo | O que faz |
| --- | --- |
| [`Checkbox.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/Checkbox/Checkbox.tsx) | Caixa de marcar com rótulo. |

### compartilhado/componentes/interface/MenuDeOpcoes

| Arquivo | O que faz |
| --- | --- |
| [`MenuDeOpcoes.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/MenuDeOpcoes/MenuDeOpcoes.tsx) | Menu que abre uma lista de opções junto do botão, para cima ou para baixo conforme o espaço. |

### compartilhado/componentes/interface/Modal

| Arquivo | O que faz |
| --- | --- |
| [`Modal.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/Modal/Modal.tsx) | Janela sobre a página, com foco, tecla Escape e fechamento iguais em todo o jogo. |

### compartilhado/componentes/interface/ProgressBar

| Arquivo | O que faz |
| --- | --- |
| [`ProgressBar.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/ProgressBar/ProgressBar.tsx) | Barra de progresso com rótulo acessível. |

### compartilhado/componentes/interface/Recolhivel

| Arquivo | O que faz |
| --- | --- |
| [`Recolhivel.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/Recolhivel/Recolhivel.tsx) | Detalhe que começa fechado: quem procura abre, quem está começando não precisa ler. |

### compartilhado/componentes/interface/SelectField

| Arquivo | O que faz |
| --- | --- |
| [`SelectField.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/SelectField/SelectField.tsx) | Campo de escolha em lista, com rótulo, ajuda e erro. |

### compartilhado/componentes/interface/SeloDeNavegacao

| Arquivo | O que faz |
| --- | --- |
| [`SeloDeNavegacao.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/SeloDeNavegacao/SeloDeNavegacao.tsx) | Número pequeno sobre um ícone do menu, que avisa quantas coisas esperam a pessoa. |

### compartilhado/componentes/interface/TextField

| Arquivo | O que faz |
| --- | --- |
| [`TextField.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/interface/TextField/TextField.tsx) | Campo de texto com rótulo, ajuda e erro. |

### compartilhado/componentes/jogo

| Arquivo | O que faz |
| --- | --- |
| [`BotaoVoltar.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/jogo/BotaoVoltar.tsx) | Botão Voltar no topo das telas internas, igual em todo o jogo. |

### compartilhado/componentes/jogo/ComparacaoDeEquipamento

| Arquivo | O que faz |
| --- | --- |
| [`ComparacaoDeEquipamento.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/jogo/ComparacaoDeEquipamento/ComparacaoDeEquipamento.tsx) | Compara os atributos de uma peça fabricada com o equipamento atual. |

### compartilhado/componentes/jogo/IconeDoJogo

| Arquivo | O que faz |
| --- | --- |
| [`IconeDoJogo.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/jogo/IconeDoJogo/IconeDoJogo.tsx) | Imagem padronizada do catálogo de ícones: endereço, tamanho e acessibilidade. |

### compartilhado/componentes/jogo/LimiteDeErroDaTela

| Arquivo | O que faz |
| --- | --- |
| [`LimiteDeErroDaTela.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/jogo/LimiteDeErroDaTela/LimiteDeErroDaTela.tsx) | Segura a falha de uma tela para o resto do jogo continuar, e oferece tentar de novo. |

### compartilhado/componentes/marca

| Arquivo | O que faz |
| --- | --- |
| [`BrasaoDoParalaxe.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/marca/BrasaoDoParalaxe.tsx) | Símbolo do Paralaxe: um portal gótico partido, com cada metade vista de um lado. |
| [`LogoDoParalaxe.tsx`](../../aplicativos/jogo/fonte/compartilhado/componentes/marca/LogoDoParalaxe.tsx) | Nome do jogo em arte. A altura acompanha a fonte de quem o contém, como se fosse texto. |
| [`logo.css`](../../aplicativos/jogo/fonte/compartilhado/componentes/marca/logo.css) | Tamanho e proporção do logotipo. A proporção reproduz a largura que o nome ocupava em texto. |

### compartilhado/estilos

| Arquivo | O que faz |
| --- | --- |
| [`mundo-vivo.css`](../../aplicativos/jogo/fonte/compartilhado/estilos/mundo-vivo.css) | Aparência geral do jogo: temas, tamanho do texto, barras de rolagem, estrutura da página e regras de celular. |
| [`tokens.css`](../../aplicativos/jogo/fonte/compartilhado/estilos/tokens.css) | Fonte única para os valores visuais compartilhados da interface. |

### compartilhado/ganchos

| Arquivo | O que faz |
| --- | --- |
| [`executarAcaoDaInterface.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/executarAcaoDaInterface.ts) | Deixa correr uma ação de cada vez e transforma a falha em mensagem para a tela. |
| [`relogioDaInterface.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/relogioDaInterface.ts) | Relógio que as telas assinam. Lê a hora de novo quando a aba volta de uma pausa. |
| [`useAcaoAssincrona.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/useAcaoAssincrona.ts) | Estado de um botão que espera: ocupado, erro visível e sucesso só depois de concluir. |
| [`usePreferenciaDeTela.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/usePreferenciaDeTela.ts) | Lembra no navegador a última escolha de uma tela, como a aba ou o filtro aberto. |
| [`useRelogioDaInterface.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/useRelogioDaInterface.ts) | Entrega a hora atual a uma tela que mostra tempo passando. |
| [`useTelaCheia.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/useTelaCheia.ts) | Esconde o topo, o menu e o guia enquanto uma cena ocupa a tela inteira. |
| [`useTemaDaInterface.ts`](../../aplicativos/jogo/fonte/compartilhado/ganchos/useTemaDaInterface.ts) | Tema claro ou escuro, guardado no navegador e aplicado à página. |

### compartilhado/navegacao

| Arquivo | O que faz |
| --- | --- |
| [`modosDeLargura.ts`](../../aplicativos/jogo/fonte/compartilhado/navegacao/modosDeLargura.ts) | As larguras de conteúdo que a pessoa pode escolher: compacta, normal e ampla. |
| [`tiposDeNavegacao.ts`](../../aplicativos/jogo/fonte/compartilhado/navegacao/tiposDeNavegacao.ts) | Nomes de todos os destinos, abas e telas internas para onde o jogo pode navegar. |

### compartilhado/partida

| Arquivo | O que faz |
| --- | --- |
| [`alteracoesDaPartida.ts`](../../aplicativos/jogo/fonte/compartilhado/partida/alteracoesDaPartida.ts) | Fila que salva a partida: uma mudança por vez, sempre sobre a última versão gravada, e a tela só muda depois de salvar. |

### compartilhado/preferencias

| Arquivo | O que faz |
| --- | --- |
| [`preferenciaMovimentoReduzido.ts`](../../aplicativos/jogo/fonte/compartilhado/preferencias/preferenciaMovimentoReduzido.ts) | Lê e guarda a escolha de movimento reduzido. No primeiro uso, segue o sistema. |
| [`preferenciasDeLeitura.ts`](../../aplicativos/jogo/fonte/compartilhado/preferencias/preferenciasDeLeitura.ts) | Preferências de leitura. São do navegador, nunca do save, e valem para todos os personagens. |

### compartilhado/som

| Arquivo | O que faz |
| --- | --- |
| [`preferenciasDeSom.ts`](../../aplicativos/jogo/fonte/compartilhado/som/preferenciasDeSom.ts) | Volume dos efeitos e da música. São do navegador, como as outras preferências de tela. |
| [`sons.ts`](../../aplicativos/jogo/fonte/compartilhado/som/sons.ts) | O que toca em cada acontecimento. Funções puras: quem emite o som é tocador.ts. |
| [`tocador.ts`](../../aplicativos/jogo/fonte/compartilhado/som/tocador.ts) | Toca efeitos e música. O navegador só libera som depois do primeiro toque; antes dele nada é baixado. |
| [`useMusicaDoLugar.ts`](../../aplicativos/jogo/fonte/compartilhado/som/useMusicaDoLugar.ts) | Troca a música enquanto uma tela pede; nulo devolve a música normal do momento. |

### compartilhado/vibracao

| Arquivo | O que faz |
| --- | --- |
| [`toques.ts`](../../aplicativos/jogo/fonte/compartilhado/vibracao/toques.ts) | O que o celular vibra em cada acontecimento. Função pura: quem vibra é vibrador.ts. |
| [`vibrador.ts`](../../aplicativos/jogo/fonte/compartilhado/vibracao/vibrador.ts) | Faz o celular vibrar, no aplicativo e no navegador, com a escolha de ligar ou desligar. |

### funcionalidades/acesso

| Arquivo | O que faz |
| --- | --- |
| [`CenaDoAcesso.tsx`](../../aplicativos/jogo/fonte/funcionalidades/acesso/CenaDoAcesso.tsx) | Cidade Livre atrás do acesso: o mesmo mapa vivo do jogo, inteiro e sem obras pendentes. |
| [`TelaDeAcesso.tsx`](../../aplicativos/jogo/fonte/funcionalidades/acesso/TelaDeAcesso.tsx) | Primeira tela: entrar como convidado ou com o Google, e a situação da conexão. |

### funcionalidades/animo

| Arquivo | O que faz |
| --- | --- |
| [`FaixaDoAnimo.tsx`](../../aplicativos/jogo/fonte/funcionalidades/animo/FaixaDoAnimo.tsx) | Quanto Ânimo há e o que ele faz. Com zero, ensina como juntar; nunca fala em perda. |
| [`animo.ts`](../../aplicativos/jogo/fonte/funcionalidades/animo/animo.ts) | Frases do Ânimo, iguais em todas as telas. |

### funcionalidades/atividades

| Arquivo | O que faz |
| --- | --- |
| [`ArteDoOficio.tsx`](../../aplicativos/jogo/fonte/funcionalidades/atividades/ArteDoOficio.tsx) | Arte animada de um ofício, com versão imóvel para movimento reduzido. |
| [`CenaDoOficio.tsx`](../../aplicativos/jogo/fonte/funcionalidades/atividades/CenaDoOficio.tsx) | Cena compartilhada dos ofícios: quadro uniforme e versão imóvel para movimento reduzido. |
| [`IndicadorDeProgressoOcioso.tsx`](../../aplicativos/jogo/fonte/funcionalidades/atividades/IndicadorDeProgressoOcioso.tsx) | Indicador visual do ciclo atual de coleta ou fabricação. Interpola o tempo a partir da última referência salva para desenhar a barra e a contagem. |
| [`SeletorDeOficios.tsx`](../../aplicativos/jogo/fonte/funcionalidades/atividades/SeletorDeOficios.tsx) | Quadrados dos sete ofícios: ícone e nome. Um clique expande o painel do ofício; outro recolhe. |
| [`TelaDeAtividades.tsx`](../../aplicativos/jogo/fonte/funcionalidades/atividades/TelaDeAtividades.tsx) | Consulta de profissões e comandos de coleta, produção e acompanhamento de receitas. |
| [`sugestaoDePrioridade.ts`](../../aplicativos/jogo/fonte/funcionalidades/atividades/sugestaoDePrioridade.ts) | Planejamento explicável: estima quanto tempo cada distribuição de eficiência levaria para fornecer os ingredientes em falta da meta da Jornada. |
| [`useSomDoOficio.ts`](../../aplicativos/jogo/fonte/funcionalidades/atividades/useSomDoOficio.ts) | Som do trabalho: toca quando um item fica pronto, só com a tela daquele ofício aberta. |
| [`visualizacaoDoTrabalho.ts`](../../aplicativos/jogo/fonte/funcionalidades/atividades/visualizacaoDoTrabalho.ts) | Quanto falta, quanto rende e que XP dá o trabalho em curso, só para mostrar na tela. |

### funcionalidades/atividades/vida-real

| Arquivo | O que faz |
| --- | --- |
| [`TelaDaVidaReal.tsx`](../../aplicativos/jogo/fonte/funcionalidades/atividades/vida-real/TelaDaVidaReal.tsx) | Vida Real: a pessoa conta o que fez hoje e recebe XP. Limites e valores ficam no domínio. |
| [`nivelDoDestino.ts`](../../aplicativos/jogo/fonte/funcionalidades/atividades/vida-real/nivelDoDestino.ts) | Leituras da Vida Real para a tela. Funções puras; as regras ficam no domínio. |

### funcionalidades/aventura

| Arquivo | O que faz |
| --- | --- |
| [`PainelDeGrupo.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/PainelDeGrupo.tsx) | Grupo: quem já cruzou o caminho do herói, o que cada parceiro faz na luta e a formação. |
| [`TelaDeAventura.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/TelaDeAventura.tsx) | Navegação e composição das telas de Aventura. |

### funcionalidades/aventura/caminhos

| Arquivo | O que faz |
| --- | --- |
| [`CenaDoLugar.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/CenaDoLugar.tsx) | Canvas do lugar. Os botões abaixo da cena oferecem as mesmas criaturas a quem não usa o toque. |
| [`ListaDeItens.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/ListaDeItens.tsx) | Itens ganhos, com desenho, quantidade e nome. |
| [`MapaDosCaminhos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/MapaDosCaminhos.tsx) | Caminhos em sequência, cada um com a sua cena. Tocar na faixa leva direto ao lugar; não há viagem. |
| [`MiniaturaDaCriatura.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/MiniaturaDaCriatura.tsx) | Retrato pequeno e animado de uma criatura, para botões e para o mapa. |
| [`TelaDoCaminho.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/TelaDoCaminho.tsx) | Um lugar da Aventura: criaturas soltas na cena, a escolhida em destaque e o duelo no mesmo palco. |
| [`criaturas.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/criaturas.ts) | Desenho de cada criatura dos caminhos. As folhas saem de ferramentas/arte/montarCaminhos.py; a do lobo, de montarDueloDaEstrada.py. |
| [`escolhas.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/escolhas.ts) | O que mostrar primeiro em cada lugar e como descrever o saque. |
| [`lugares.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/lugares.ts) | Cenário de cada caminho: fundo e objetos que reagem ao toque. |
| [`motorDoLugar.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/motorDoLugar.ts) | Cena de um caminho em um canvas: criaturas soltas, objetos que reagem e o herói que anda até onde se toca. |
| [`sessao.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/sessao.ts) | Soma do que a sequência de lutas rendeu e ritmo entre uma luta e outra. |
| [`useLutaNoCaminho.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/caminhos/useLutaNoCaminho.ts) | Coordena as lutas de um caminho: preparo, decisões, gravação única, reprise sem prêmio e lutas em sequência. |

### funcionalidades/aventura/derrota

| Arquivo | O que faz |
| --- | --- |
| [`ResumoDaDerrota.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/derrota/ResumoDaDerrota.tsx) | Mostra, depois de uma luta perdida, o que pesou e o que tentar na próxima. |
| [`diarioDaDerrota.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/derrota/diarioDaDerrota.ts) | Lê o registro de uma luta perdida e conta o que mais feriu o herói, quanto faltou e o que ajudaria. |

### funcionalidades/aventura/duelo

| Arquivo | O que faz |
| --- | --- |
| [`PalcoDoDuelo.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/duelo/PalcoDoDuelo.tsx) | Canvas do duelo nos caminhos. A luta é contada também pelas barras e pelo relato em texto. |
| [`combateDaEstrada.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/duelo/combateDaEstrada.ts) | Casos de uso da luta nos caminhos; relógio e gravação são fornecidos pela aplicação. |
| [`lutadores.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/duelo/lutadores.ts) | Desenhos do duelo: folhas de quadros de cada classe. Todas olham para a direita, salvo aviso. |
| [`motorDoDuelo.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/duelo/motorDoDuelo.ts) | Cena do duelo em um canvas: herói e criatura frente a frente, golpes, clarões e números. |

### funcionalidades/aventura/masmorra

| Arquivo | O que faz |
| --- | --- |
| [`BancadaDaMasmorra.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/BancadaDaMasmorra.tsx) | Fluxo das masmorras: contrato, preparação segura, expedição por salas e retorno. |
| [`BolsaDaExpedicao.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/BolsaDaExpedicao.tsx) | O que foi achado na expedição e ainda se perde numa derrota. |
| [`CartaoDaVolta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/CartaoDaVolta.tsx) | Cartão com tudo o que veio da última expedição. Fica na tela até ser fechado ou a pessoa sair da Aventura. |
| [`acoesDaMasmorra.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/acoesDaMasmorra.ts) | Casos de uso das masmorras: cada comando deriva a transição da partida recebida pela fila. |
| [`textosDasSalas.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/textosDasSalas.ts) | Texto de ambientação por ID; rotas, inimigos e efeitos das salas vêm dos catálogos e do domínio. |
| [`useMasmorra.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/useMasmorra.ts) | Controle da tela da masmorra: pausa o trabalho, envia cada comando para salvar e guarda mensagem, luta e estado de espera. |
| [`visualizacaoDaMasmorra.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/visualizacaoDaMasmorra.ts) | Posição das salas no mapa pequeno e quais já podem aparecer. |
| [`vitoriaExigida.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/vitoriaExigida.ts) | A vitória que uma receita pede, em palavras: "Cill Bháite no Normal". |
| [`voltaDaExpedicao.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/voltaDaExpedicao.ts) | O que mudou na bolsa e no Banco ao sair de uma masmorra ou receber uma incursão. |

### funcionalidades/aventura/masmorra/entrada

| Arquivo | O que faz |
| --- | --- |
| [`EntradaDaMasmorra.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/entrada/EntradaDaMasmorra.tsx) | Entrada de Dún Liath: contrato, dificuldade e incursão automática. |
| [`EscolhaDaForma.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/entrada/EscolhaDaForma.tsx) | Pergunta feita antes do treino: jogar tocando na cena ou pelos botões. |
| [`IncursaoEmAndamento.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/entrada/IncursaoEmAndamento.tsx) | A incursão automática em curso: tempo, chance e resgate do resultado. |
| [`PremiosDaDificuldade.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/entrada/PremiosDaDificuldade.tsx) | O que cada dificuldade paga: chance de peças melhores e o prêmio único da primeira vitória. |
| [`PreparacaoDaExpedicao.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/entrada/PreparacaoDaExpedicao.tsx) | Conferência antes de entrar numa masmorra: herói, suprimentos e o que fica em risco. |
| [`formaDeJogar.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/entrada/formaDeJogar.ts) | As duas formas de jogar a masmorra. A escolha é da tela, por personagem neste navegador; não entra no save. |

### funcionalidades/aventura/masmorra/luta

| Arquivo | O que faz |
| --- | --- |
| [`PainelDaLuta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/luta/PainelDaLuta.tsx) | Barras e comandos exibidos durante a luta. Defender é opcional: sem tocar em nada, a luta segue sozinha. |
| [`reproducaoDaLuta.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/luta/reproducaoDaLuta.ts) | Leitura do registro já simulado: o que a tela mostra em cada instante da luta. |
| [`useLuta.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/luta/useLuta.ts) | Relógio da luta em exibição. A simulação já está pronta; cada decisão a refaz a partir do instante atual, sem mudar o que passou. |

### funcionalidades/aventura/masmorra/palco

| Arquivo | O que faz |
| --- | --- |
| [`CenaDaMasmorra.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/palco/CenaDaMasmorra.tsx) | Junta a sala desenhada, as barras e comandos da luta e o mapa já explorado. |
| [`PalcoDaMasmorra.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/palco/PalcoDaMasmorra.tsx) | Liga a cena em Phaser ao React: carrega, troca de sala, repassa toques e permite tentar de novo se falhar. |
| [`configurarPalcoDaMasmorra.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/palco/configurarPalcoDaMasmorra.ts) | Opções da cena em Phaser: tamanho, escala e pixels nítidos. |
| [`disposicaoDaSala.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/palco/disposicaoDaSala.ts) | Onde ficam portas, objetos e obstáculos de cada sala. É só apresentação: rotas e efeitos são do domínio. |
| [`palcoVivo.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/palco/palcoVivo.ts) | Sala jogável em Phaser. Mostra o que o domínio já decidiu e avisa quais alvos o jogador tocou; não calcula dano, saque nem rotas. |

### funcionalidades/aventura/masmorra/sala

| Arquivo | O que faz |
| --- | --- |
| [`EscolhasDaMasmorra.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/sala/EscolhasDaMasmorra.tsx) | Botões dos caminhos seguintes, com a mesma escolha feita nas portas da cena. |
| [`PistaDaPorta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/sala/PistaDaPorta.tsx) | No modo de toque, o que se sabe da porta tocada. A confirmação é o segundo toque na própria porta. |
| [`PreparoNaCapela.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/sala/PreparoNaCapela.tsx) | Preparo antes do portão: equipamento, técnicas e suprimentos, com os mesmos painéis da cidade. |
| [`TravessiaDaArmadilha.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/sala/TravessiaDaArmadilha.tsx) | Travessia da armadilha: pare o marcador na faixa segura ou aceite passar devagar pela metade do dano. |
| [`achados.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/sala/achados.ts) | Nomes e frases dos itens e achados da expedição. |
| [`trocaNaCapela.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/sala/trocaNaCapela.ts) | Trocas permitidas na Capela Silenciosa: o ponto seguro da expedição (GDD §22). |

### funcionalidades/aventura/masmorra/treino

| Arquivo | O que faz |
| --- | --- |
| [`Dedo.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/treino/Dedo.tsx) | Mão em pixel art que aponta onde tocar. Desenho próprio; a ponta do dedo fica no canto superior esquerdo. |
| [`ExpedicaoComTreino.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/treino/ExpedicaoComTreino.tsx) | Porta de entrada das masmorras: na expedição, pergunta a forma de jogar, ensina e só então mostra a sala. |
| [`TreinoDaMasmorra.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/treino/TreinoDaMasmorra.tsx) | Tutorial jogável de cada forma de jogar. Usa a própria bancada da masmorra sobre uma cópia descartável da partida. |
| [`treino.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/masmorra/treino/treino.ts) | Treino da masmorra: três salas inventadas, jogadas com as regras de verdade sobre uma cópia da partida. |

### funcionalidades/aventura/mira

| Arquivo | O que faz |
| --- | --- |
| [`ConversaComMira.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/mira/ConversaComMira.tsx) | Janela das conversas com Mira: o que acontece, a resposta da pessoa, a reação dela e, uma vez, a lição da luta em dupla. |
| [`MiraNaTaverna.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/mira/MiraNaTaverna.tsx) | Mira sentada na Taverna depois do primeiro chefe em dupla: a conversa e o convite para o grupo. |

### funcionalidades/aventura/suprimentos

| Arquivo | O que faz |
| --- | --- |
| [`PreparoDeSuprimentos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/aventura/suprimentos/PreparoDeSuprimentos.tsx) | Escolha das comidas e poções levadas para a luta. Serve à Estrada Baixa e à expedição. |
| [`suprimentos.ts`](../../aplicativos/jogo/fonte/funcionalidades/aventura/suprimentos/suprimentos.ts) | Comidas e poções levadas para a luta: o que há na bolsa, o que está pronto para uso e como preparar. |

### funcionalidades/avisos

| Arquivo | O que faz |
| --- | --- |
| [`AvisosRecentes.tsx`](../../aplicativos/jogo/fonte/funcionalidades/avisos/AvisosRecentes.tsx) | Lista do que o jogo avisou nesta visita, para quem não leu a tempo. |
| [`historicoDeAvisos.ts`](../../aplicativos/jogo/fonte/funcionalidades/avisos/historicoDeAvisos.ts) | Avisos já mostrados nesta visita. Não entram no save: ao trocar de personagem ou recarregar, a lista recomeça. |

### funcionalidades/cartas

| Arquivo | O que faz |
| --- | --- |
| [`AberturaDePacote.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/AberturaDePacote.tsx) | Revelação das cartas de um pacote já gravado: virar, ver o que mudou, equipar e abrir o próximo. |
| [`CartaEmUso.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/CartaEmUso.tsx) | Linha que lembra, fora da tela de Cartas, qual carta está valendo e leva até a escolha. |
| [`ColecaoDeCartas.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/ColecaoDeCartas.tsx) | Coleção separada pelo lugar em que a carta é usada: a escolha é sempre entre as cartas do mesmo grupo. |
| [`DetalheDaCarta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/DetalheDaCarta.tsx) | Janela de uma carta: efeito agora, o que muda em cada nível e o botão de equipar sempre à vista. |
| [`IlustracaoDaCarta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/IlustracaoDaCarta.tsx) | Imagem de uma carta. É decorativa: o nome está sempre escrito ao lado. |
| [`PacotesDisponiveis.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/PacotesDisponiveis.tsx) | Aba de pacotes: abrir, trocar o que sobra e como conseguir mais. |
| [`TelaDeCartas.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cartas/TelaDeCartas.tsx) | Pacotes e coleção. O sorteio e a gravação ficam no domínio; aqui só se escolhe e se mostra. |
| [`descreverCarta.ts`](../../aplicativos/jogo/fonte/funcionalidades/cartas/descreverCarta.ts) | Textos das cartas. O efeito é sempre lido do catálogo e do nível; nenhum número é repetido aqui. |
| [`obterIlustracaoDaCarta.ts`](../../aplicativos/jogo/fonte/funcionalidades/cartas/obterIlustracaoDaCarta.ts) | Caminho da ilustração em pixel art. Os arquivos levam o id da carta e saem de ferramentas/arte/montarIlustracoesDasCartas.py. |
| [`pacotes.ts`](../../aplicativos/jogo/fonte/funcionalidades/cartas/pacotes.ts) | O que a aplicação precisa saber sobre pacotes fora da tela de Cartas. |

### funcionalidades/cidade

| Arquivo | O que faz |
| --- | --- |
| [`TelaDaCidade.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/TelaDaCidade.tsx) | Navegação e composição dos serviços da Cidade Livre. |

### funcionalidades/cidade/amizades

| Arquivo | O que faz |
| --- | --- |
| [`AmizadesDosMoradores.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/amizades/AmizadesDosMoradores.tsx) | Os sete moradores, o quanto cada um conhece o herói e o próximo presente. |
| [`amizades.ts`](../../aplicativos/jogo/fonte/funcionalidades/cidade/amizades/amizades.ts) | O que as telas contam sobre a amizade: o próximo presente e o aviso de nível novo. |

### funcionalidades/cidade/banco

| Arquivo | O que faz |
| --- | --- |
| [`PainelDoBanco.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/banco/PainelDoBanco.tsx) | Consulta e transferência entre mochila e banco da Cidade Livre. |

### funcionalidades/cidade/codice

| Arquivo | O que faz |
| --- | --- |
| [`PainelDoCodice.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/codice/PainelDoCodice.tsx) | Códice: tudo o que a partida já descobriu, separado por categoria. |

### funcionalidades/cidade/mapa

| Arquivo | O que faz |
| --- | --- |
| [`CenarioDoMapa.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/mapa/CenarioDoMapa.tsx) | Cidade Livre em pixel art: terreno pronto e figuras soltas que se movem sobre ele. |
| [`MapaVivo.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/mapa/MapaVivo.tsx) | Mapa interativo da Cidade Livre: escolher um lugar leva a câmera até ele e abre seu cartão. |
| [`lugaresDoMapa.ts`](../../aplicativos/jogo/fonte/funcionalidades/cidade/mapa/lugaresDoMapa.ts) | Lugares do mapa da Cidade Livre: posição no desenho, câmera e dados mostrados no cartão. |

### funcionalidades/cidade/mercado

| Arquivo | O que faz |
| --- | --- |
| [`BancadaDoMercado.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/mercado/BancadaDoMercado.tsx) | Interface das compras e vendas no mercado PNJ. Exibe as ofertas do catálogo e o saldo atual; a regra de compra no domínio calcula a nova partida com débito e entrega, que é enviada ao callback de persistência. |
| [`VendaNoMercado.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/mercado/VendaNoMercado.tsx) | Venda do que está na bolsa. Peças em uso, itens travados e itens de história ficam de fora. |

### funcionalidades/cidade/missoes

| Arquivo | O que faz |
| --- | --- |
| [`HistoriasDosMoradores.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/missoes/HistoriasDosMoradores.tsx) | Histórias dos moradores dentro do Quadro de Pedidos: um cartão por morador e a janela da conversa. |
| [`missoes.ts`](../../aplicativos/jogo/fonte/funcionalidades/cidade/missoes/missoes.ts) | O que as telas precisam saber sobre as histórias dos moradores: quem espera, o que avisar e o próximo passo. |

### funcionalidades/cidade/obras

| Arquivo | O que faz |
| --- | --- |
| [`LegadoDaCidade.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/obras/LegadoDaCidade.tsx) | Obras da cidade: a vista do lugar, o resumo e a lista de projetos com o que falta para cada um. |

### funcionalidades/cidade/pedidos

| Arquivo | O que faz |
| --- | --- |
| [`QuadroDePedidos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/pedidos/QuadroDePedidos.tsx) | Quadro de Pedidos: cinco pedidos, três fecham o quadro. As regras e os pagamentos ficam no domínio. |
| [`pedidos.ts`](../../aplicativos/jogo/fonte/funcionalidades/cidade/pedidos/pedidos.ts) | O que as telas precisam saber sobre o Quadro de Pedidos: para onde ir, o que avisar e quantos pedidos esperam a pessoa. |

### funcionalidades/cidade/retratos

| Arquivo | O que faz |
| --- | --- |
| [`RetratoDoMorador.tsx`](../../aplicativos/jogo/fonte/funcionalidades/cidade/retratos/RetratoDoMorador.tsx) | Rosto de um morador da cidade, igual nas histórias, nos pedidos e nas amizades. |

### funcionalidades/clima

| Arquivo | O que faz |
| --- | --- |
| [`CamadaDoClima.tsx`](../../aplicativos/jogo/fonte/funcionalidades/clima/CamadaDoClima.tsx) | Chuva, neblina, vento ou sol por cima de uma cena. É decorativa: o texto do clima fica fora dela. |
| [`FaixaDoClima.tsx`](../../aplicativos/jogo/fonte/funcionalidades/clima/FaixaDoClima.tsx) | Uma linha com o clima de agora e o que ele ajuda. |
| [`textosDoClima.ts`](../../aplicativos/jogo/fonte/funcionalidades/clima/textosDoClima.ts) | Nome, ícone e efeito de cada clima, como a pessoa lê. |
| [`useClima.ts`](../../aplicativos/jogo/fonte/funcionalidades/clima/useClima.ts) | O clima de agora, atualizado na hora em que muda e quando a aba volta. |

### funcionalidades/configuracoes

| Arquivo | O que faz |
| --- | --- |
| [`EscolhaDeVolume.tsx`](../../aplicativos/jogo/fonte/funcionalidades/configuracoes/EscolhaDeVolume.tsx) | Volume dos efeitos e da música em Configurações. |
| [`TelaDeConfiguracoes.tsx`](../../aplicativos/jogo/fonte/funcionalidades/configuracoes/TelaDeConfiguracoes.tsx) | Página de configurações aberta pelo trilho lateral (ou pelo cabeçalho no celular). |

### funcionalidades/conquistas

| Arquivo | O que faz |
| --- | --- |
| [`AvisoDeConquista.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conquistas/AvisoDeConquista.tsx) | Aviso no alto da tela quando algo é liberado. Várias de uma vez, como num personagem antigo, cabem no mesmo aviso. |
| [`DesenhoDaConquista.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conquistas/DesenhoDaConquista.tsx) | Moldura com o desenho de uma conquista; `feita` acende o que antes estava apagado. |
| [`PainelDeConquistas.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conquistas/PainelDeConquistas.tsx) | Todas as conquistas: o total, as mais próximas e a lista por assunto. |
| [`conquistasLiberadas.ts`](../../aplicativos/jogo/fonte/funcionalidades/conquistas/conquistasLiberadas.ts) | Compara dois momentos da mesma partida e resume o que foi liberado entre eles. |
| [`iconesDasConquistas.ts`](../../aplicativos/jogo/fonte/funcionalidades/conquistas/iconesDasConquistas.ts) | O desenho de cada conquista. Nenhum se repete; um teste acusa conquista sem desenho ou desenho repetido. |
| [`useConquistas.ts`](../../aplicativos/jogo/fonte/funcionalidades/conquistas/useConquistas.ts) | Conquistas liberadas nesta visita: as que o aviso ainda mostra e as que a pessoa ainda não foi ver. |

### funcionalidades/conta

| Arquivo | O que faz |
| --- | --- |
| [`AvisoDaConta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conta/AvisoDaConta.tsx) | Faixa da lista de personagens: convida quem só tem save no navegador e avisa quando a conta precisa de atenção. |
| [`CartaoDaConta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conta/CartaoDaConta.tsx) | Grupo "Conta" das Configurações: mostra quem está jogando e permite conectar, desconectar ou sair. |
| [`PecasDaConta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conta/PecasDaConta.tsx) | Peças da conta Google usadas na entrada e nas configurações: o botão oficial e o retrato de quem joga. |
| [`PreparoDaConta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/conta/PreparoDaConta.tsx) | Passo entre o login e o jogo: busca os personagens da conta e pergunta só o que o jogo não pode decidir sozinho. |
| [`acessoDoJogador.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/acessoDoJogador.ts) | O que as telas precisam saber sobre quem está jogando e onde o progresso está guardado. |
| [`configuracaoDoGoogle.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/configuracaoDoGoogle.ts) | ID do cliente do login com Google. É público por natureza: aparece no endereço do Google. |
| [`contaGoogle.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/contaGoogle.ts) | Entrada com Google por OpenID Connect, só com redirecionamento: nenhum script de fora roda no jogo. |
| [`idDoCliente.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/idDoCliente.ts) | ID do cliente no Google. É público; o servidor usa o mesmo valor para conferir a quem o comprovante se destina. |
| [`saidaDaConta.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/saidaDaConta.ts) | Sair da conta mesmo sem internet: a saída fica anotada e é concluída no servidor quando a conexão volta. |
| [`servidorDaConta.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/servidorDaConta.ts) | Conversa com o servidor da conta (/api). Toda falha vira um motivo que a tela sabe explicar. |
| [`sincronizacao.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/sincronizacao.ts) | Mantém os personagens deste navegador iguais aos da conta. O navegador continua sendo o save principal: sem internet o jogo segue, e o envio acontece depois. |
| [`useConexao.ts`](../../aplicativos/jogo/fonte/funcionalidades/conta/useConexao.ts) | Diz, na entrada, se dá para usar a conta agora. Internet ligada não basta: o servidor da conta precisa responder. |

### funcionalidades/creditos

| Arquivo | O que faz |
| --- | --- |
| [`CreditosDosRecursos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/creditos/CreditosDosRecursos.tsx) | Botão dos créditos. A janela e o catálogo só são baixados por quem os abre. |
| [`JanelaDeCreditos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/creditos/JanelaDeCreditos.tsx) | Créditos apresentados a partir do catálogo único de recursos. |

### funcionalidades/criacao

| Arquivo | O que faz |
| --- | --- |
| [`ArteDaClasse.tsx`](../../aplicativos/jogo/fonte/funcionalidades/criacao/ArteDaClasse.tsx) | O herói de cada classe, animado. A ampliação é sempre inteira: fora dela, os pixels saem desiguais ou somem. |
| [`CartaoDaClasse.tsx`](../../aplicativos/jogo/fonte/funcionalidades/criacao/CartaoDaClasse.tsx) | Botão de uma classe na criação do personagem, com o herói animado. |
| [`CartaoDoPresente.tsx`](../../aplicativos/jogo/fonte/funcionalidades/criacao/CartaoDoPresente.tsx) | Um presente inicial, com o desenho do que entra na bolsa. |
| [`PerguntasDoViajante.tsx`](../../aplicativos/jogo/fonte/funcionalidades/criacao/PerguntasDoViajante.tsx) | As quatro perguntas e o personagem sugerido. Tocar em uma resposta já avança; voltar mantém o que foi respondido. |
| [`sugestaoDePersonagem.ts`](../../aplicativos/jogo/fonte/funcionalidades/criacao/sugestaoDePersonagem.ts) | O viajante na estrada: quatro perguntas que sugerem classe e presente. |

### funcionalidades/glossario

| Arquivo | O que faz |
| --- | --- |
| [`Glossario.tsx`](../../aplicativos/jogo/fonte/funcionalidades/glossario/Glossario.tsx) | Significado das palavras do jogo: a lista completa nas Configurações e só as da tela onde elas aparecem. |
| [`termos.ts`](../../aplicativos/jogo/fonte/funcionalidades/glossario/termos.ts) | Palavras do jogo em linguagem simples. Os números repetem as regras de combate; o teste confere os que podem mudar. |

### funcionalidades/guia

| Arquivo | O que faz |
| --- | --- |
| [`BoasVindas.tsx`](../../aplicativos/jogo/fonte/funcionalidades/guia/BoasVindas.tsx) | Primeira tela da primeira partida: uma ideia só e um botão. O resto o guia conta quando chegar a vez. |
| [`CenaDoGuia.tsx`](../../aplicativos/jogo/fonte/funcionalidades/guia/CenaDoGuia.tsx) | A imagem de cada assunto do tutorial, feita com as mesmas artes que a pessoa vai encontrar na tela indicada. |
| [`ComoJogar.tsx`](../../aplicativos/jogo/fonte/funcionalidades/guia/ComoJogar.tsx) | O jogo em seis cenas: revisto a qualquer momento em Configurações. |
| [`GuiaDoJogador.tsx`](../../aplicativos/jogo/fonte/funcionalidades/guia/GuiaDoJogador.tsx) | Cartão que diz o que fazer agora: a cena do passo, uma frase, um botão e o caminho até o fim do tutorial. |
| [`proximoPasso.ts`](../../aplicativos/jogo/fonte/funcionalidades/guia/proximoPasso.ts) | Regra única do "próximo passo": o tutorial de quatro passos, a preparação para Dún Liath e as metas seguintes. |

### funcionalidades/inventario

| Arquivo | O que faz |
| --- | --- |
| [`Cadeado.tsx`](../../aplicativos/jogo/fonte/funcionalidades/inventario/Cadeado.tsx) | Cadeado em pixel de 8×8 que marca o item protegido contra venda. |
| [`EscolhaDeQuantidade.tsx`](../../aplicativos/jogo/fonte/funcionalidades/inventario/EscolhaDeQuantidade.tsx) | Janela para mover ou vender uma quantidade exata de um item empilhado. |
| [`GradeDoInventario.tsx`](../../aplicativos/jogo/fonte/funcionalidades/inventario/GradeDoInventario.tsx) | Grade reutilizada pela bolsa completa e pelos resumos compactos. |
| [`InformacoesDoItem.tsx`](../../aplicativos/jogo/fonte/funcionalidades/inventario/InformacoesDoItem.tsx) | Efeito, origem e uso de um item empilhado. Linhas sem resposta não aparecem. |
| [`Organizar.tsx`](../../aplicativos/jogo/fonte/funcionalidades/inventario/Organizar.tsx) | Botão Organizar da bolsa, do Banco e da venda. A escolha vale para os três e para o que chegar depois. |
| [`informacoesDosItens.ts`](../../aplicativos/jogo/fonte/funcionalidades/inventario/informacoesDosItens.ts) | O que um item faz, onde se consegue e para que serve. Tudo sai do catálogo e das regras; nada é estimado aqui. |
| [`obterPercentualDeOcupacao.ts`](../../aplicativos/jogo/fonte/funcionalidades/inventario/obterPercentualDeOcupacao.ts) | Percentual de ocupação da bolsa para feedback visual; não participa das regras do domínio. |
| [`ordemDaBolsa.ts`](../../aplicativos/jogo/fonte/funcionalidades/inventario/ordemDaBolsa.ts) | Ordem em que a bolsa, o Banco e a venda aparecem. É só visual e fica no navegador: o save não muda. |

### funcionalidades/jornada

| Arquivo | O que faz |
| --- | --- |
| [`MetaDaJornada.tsx`](../../aplicativos/jogo/fonte/funcionalidades/jornada/MetaDaJornada.tsx) | Objetivos de fabricação apresentados como diário compacto de Jornada. |

### funcionalidades/medicao

| Arquivo | O que faz |
| --- | --- |
| [`PainelDeObservacao.tsx`](../../aplicativos/jogo/fonte/funcionalidades/medicao/PainelDeObservacao.tsx) | Painel de uso do jogo: quem está online, tempo por tela, tutorial e retorno. |
| [`contratoDaMedicao.ts`](../../aplicativos/jogo/fonte/funcionalidades/medicao/contratoDaMedicao.ts) | O que o jogo conta e o que o painel recebe. O jogo e o servidor leem daqui, para nunca discordarem. |
| [`medidor.ts`](../../aplicativos/jogo/fonte/funcionalidades/medicao/medidor.ts) | Conta visitas e tempo de cada tela e envia só somas, sem dizer quem é a pessoa. |
| [`resumoDoPainel.ts`](../../aplicativos/jogo/fonte/funcionalidades/medicao/resumoDoPainel.ts) | Transforma os totais por dia nos números que o painel mostra. |

### funcionalidades/notas

| Arquivo | O que faz |
| --- | --- |
| [`NotasDeAtualizacao.tsx`](../../aplicativos/jogo/fonte/funcionalidades/notas/NotasDeAtualizacao.tsx) | O que mudou em cada versão, separado entre novidades e correções. |
| [`notasDeAtualizacao.ts`](../../aplicativos/jogo/fonte/funcionalidades/notas/notasDeAtualizacao.ts) | Lê NOTAS-DE-ATUALIZACAO.md, a única fonte das notas. O formato é garantido por ferramentas/verificacoes/verificarNotas.mjs. |
| [`versaoDoJogo.ts`](../../aplicativos/jogo/fonte/funcionalidades/notas/versaoDoJogo.ts) | Versão do jogo lida do package.json, como aparece em Configurações. |

### funcionalidades/personagem

| Arquivo | O que faz |
| --- | --- |
| [`TelaDoPersonagem.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/TelaDoPersonagem.tsx) | Abas do personagem: ficha com equipamento, atributos, técnicas, bolsa, prestígio e conquistas. |

### funcionalidades/personagem/atributos

| Arquivo | O que faz |
| --- | --- |
| [`PainelDeAtributos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/atributos/PainelDeAtributos.tsx) | Distribuição de pontos com rascunho e prévia das consequências. |
| [`RefazerAtributos.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/atributos/RefazerAtributos.tsx) | Devolve os pontos de atributo já usados, em troca de moedas. |
| [`sugestaoDeAtributos.ts`](../../aplicativos/jogo/fonte/funcionalidades/personagem/atributos/sugestaoDeAtributos.ts) | Sugere como repartir os pontos, na mesma proporção em que a classe começa o jogo. |
| [`useDistribuicaoDeAtributos.ts`](../../aplicativos/jogo/fonte/funcionalidades/personagem/atributos/useDistribuicaoDeAtributos.ts) | Rascunho dos pontos antes de confirmar, com a prévia calculada pelas fórmulas do domínio. |

### funcionalidades/personagem/ficha

| Arquivo | O que faz |
| --- | --- |
| [`FichaDoHeroi.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/ficha/FichaDoHeroi.tsx) | Ficha do herói: o equipamento em volta do personagem, o nível e os ofícios em uma tela só. |
| [`MudancasDaPeca.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/ficha/MudancasDaPeca.tsx) | O que muda ao trocar de peça: o nome do valor, quanto era e quanto fica. |
| [`PainelDaPeca.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/ficha/PainelDaPeca.tsx) | Peça em uso num espaço e as trocas possíveis, com o resultado de cada uma antes de equipar. |
| [`pecas.ts`](../../aplicativos/jogo/fonte/funcionalidades/personagem/ficha/pecas.ts) | Leitura do equipamento para a ficha: espaços que existem, peças de cada um e quais superam a atual. |

### funcionalidades/personagem/prestigio

| Arquivo | O que faz |
| --- | --- |
| [`ArvoreDePrestigio.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/prestigio/ArvoreDePrestigio.tsx) | Árvore de Prestígio como um desenho: pontos ligados por linhas e, ao lado, o que o ponto escolhido faz. |
| [`PainelDePrestigio.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/prestigio/PainelDePrestigio.tsx) | Resumo do Prestígio, confirmação do reinício e a árvore. As regras vêm do domínio; o desenho da árvore fica nesta pasta. |
| [`desenhoDaArvore.ts`](../../aplicativos/jogo/fonte/funcionalidades/personagem/prestigio/desenhoDaArvore.ts) | Onde cada nó aparece no desenho da árvore, em porcentagem da largura e da altura. |

### funcionalidades/personagem/tecnicas

| Arquivo | O que faz |
| --- | --- |
| [`CondicaoDaDefesa.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/tecnicas/CondicaoDaDefesa.tsx) | Quando uma técnica defensiva entra na luta: a barra vigiada e o limite. |
| [`EstiloDeLuta.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/tecnicas/EstiloDeLuta.tsx) | O que o herói tenta primeiro e quando ele passa a se defender. |
| [`LicoesDeTecnica.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/tecnicas/LicoesDeTecnica.tsx) | Técnicas que ainda dá para aprender: o que cada uma faz, o que falta e quanto custa. |
| [`PainelDeTecnicas.tsx`](../../aplicativos/jogo/fonte/funcionalidades/personagem/tecnicas/PainelDeTecnicas.tsx) | Técnicas do combate: o que cada uma faz, em que ordem o herói tenta usá-las e quais estão guardadas. |
| [`tecnicas.ts`](../../aplicativos/jogo/fonte/funcionalidades/personagem/tecnicas/tecnicas.ts) | Explicação curta das técnicas, montada a partir dos números usados no combate. |

### funcionalidades/retorno

| Arquivo | O que faz |
| --- | --- |
| [`TelaDeRetorno.tsx`](../../aplicativos/jogo/fonte/funcionalidades/retorno/TelaDeRetorno.tsx) | Resumo mostrado na volta do jogador. Os ganhos já foram gravados: o botão só fecha a apresentação. |
| [`resumoDoRetorno.ts`](../../aplicativos/jogo/fonte/funcionalidades/retorno/resumoDoRetorno.ts) | Relato puro do período reconciliado pelo domínio, sem alterar recompensas nem saves. |

### funcionalidades/selecao

| Arquivo | O que faz |
| --- | --- |
| [`OpcoesDoPersonagem.tsx`](../../aplicativos/jogo/fonte/funcionalidades/selecao/OpcoesDoPersonagem.tsx) | Renomear e excluir um personagem, sempre fora do botão que abre o jogo. |
| [`TelaDeSelecaoDePersonagens.tsx`](../../aplicativos/jogo/fonte/funcionalidades/selecao/TelaDeSelecaoDePersonagens.tsx) | Lista de personagens: continuar, criar, renomear, excluir e guardar ou restaurar uma cópia. |

### terceiros/dungeon-crawler-now

| Arquivo | O que faz |
| --- | --- |
| [`DungeonGenerator.ts`](../../aplicativos/jogo/fonte/terceiros/dungeon-crawler-now/DungeonGenerator.ts) | Espalha salas de tamanhos variados num espaço. Usado para posicionar o mapa pequeno da masmorra. |
| [`RoomState.ts`](../../aplicativos/jogo/fonte/terceiros/dungeon-crawler-now/RoomState.ts) | Diz se uma sala do mapa é a atual, já foi resolvida ou ainda espera. |

### terceiros/hexa-battle

| Arquivo | O que faz |
| --- | --- |
| [`selecaoDeAlvos.ts`](../../aplicativos/jogo/fonte/terceiros/hexa-battle/selecaoDeAlvos.ts) | Aceita só alvos válidos para uma ação. Usado na escolha do caminho seguinte. |

### terceiros/rot-js

| Arquivo | O que faz |
| --- | --- |
| [`buscaDeCaminho.ts`](../../aplicativos/jogo/fonte/terceiros/rot-js/buscaDeCaminho.ts) | Acha o caminho mais curto entre dois pontos da sala, para o herói andar. |

## Regras do jogo

`pacotes/dominio/fonte/`

| Arquivo | O que faz |
| --- | --- |
| [`indice.ts`](../../pacotes/dominio/fonte/indice.ts) | Entrada pública do pacote de domínio. Exporta regras e tipos usados pela aplicação, pelo conteúdo e pela persistência. |

### cartas

| Arquivo | O que faz |
| --- | --- |
| [`cartas.ts`](../../pacotes/dominio/fonte/cartas/cartas.ts) | Cartas dos ofícios e da luta: pacotes, coleção, níveis e efeitos. |
| [`marcosDePacote.ts`](../../pacotes/dominio/fonte/cartas/marcosDePacote.ts) | De onde vêm os pacotes de cartas: níveis dos ofícios, chefes dos caminhos e dificuldades das masmorras. |
| [`sobrasDasCartas.ts`](../../pacotes/dominio/fonte/cartas/sobrasDasCartas.ts) | Percentuais exatos das cartas. A parte que não fecha um inteiro fica guardada por espaço e entra na ação seguinte, então 12% rende 12% tanto numa ação de 4 XP quanto numa de 90, com o jogo aberto ou fechado. |

### cidade

| Arquivo | O que faz |
| --- | --- |
| [`amizades.ts`](../../pacotes/dominio/fonte/cidade/amizades.ts) | Amizade com os moradores: cresce com pedidos feitos e nunca diminui. |
| [`armazenamento.ts`](../../pacotes/dominio/fonte/cidade/armazenamento.ts) | Capacidade e transferências entre inventário e banco. Pilhas ocupam um espaço por definição; equipamentos são instâncias individuais. |
| [`economia.ts`](../../pacotes/dominio/fonte/cidade/economia.ts) | Compras e vendas no mercado de personagens não jogáveis. A oferta vem do catálogo; saldo e capacidade vêm da partida. |
| [`entregaDeItens.ts`](../../pacotes/dominio/fonte/cidade/entregaDeItens.ts) | Entrega de saque e prêmios: primeiro a bolsa, depois o banco. |
| [`legadoDaCidade.ts`](../../pacotes/dominio/fonte/cidade/legadoDaCidade.ts) | Regras das obras da cidade: o que cada projeto exige, quando pode ser feito, em que estágio a cidade está e o bônus permanente. |
| [`missoes.ts`](../../pacotes/dominio/fonte/cidade/missoes.ts) | Missões dos moradores (GDD §39 e §67): capítulos de conversa, tarefa e desfecho. |
| [`quadroDePedidos.ts`](../../pacotes/dominio/fonte/cidade/quadroDePedidos.ts) | Quadro de Pedidos: cinco pedidos de moradores, dos quais três fecham o quadro e pagam um pacote de cartas. |
| [`vigiliaDaCidade.ts`](../../pacotes/dominio/fonte/cidade/vigiliaDaCidade.ts) | Dados da antiga Vigília da Cidade, que saiu do jogo. As partidas antigas ainda os guardam: aqui ficam só o formato e a validação. |

### combate

| Arquivo | O que faz |
| --- | --- |
| [`ameaca.ts`](../../pacotes/dominio/fonte/combate/ameaca.ts) | Foco de alvo e geração de Ameaça para combate em Grupo (GDD §21). |
| [`aprenderTecnica.ts`](../../pacotes/dominio/fonte/combate/aprenderTecnica.ts) | Lições de técnica: nível, atributos e moedas decidem o que se aprende, nunca a classe (GDD §§3, 4 e 18). |
| [`calculosDeCombate.ts`](../../pacotes/dominio/fonte/combate/calculosDeCombate.ts) | Contas puras do combate: escalonamento, defesa, acerto e dano. |
| [`caminhos.ts`](../../pacotes/dominio/fonte/combate/caminhos.ts) | Caminhos da Aventura: lugares com criaturas, saque próprio e um chefe que abre o lugar seguinte. |
| [`combate.ts`](../../pacotes/dominio/fonte/combate/combate.ts) | Simulação determinística de combate automático e aplicação de seus resultados. |
| [`consumoNoCombate.ts`](../../pacotes/dominio/fonte/combate/consumoNoCombate.ts) | Estoque disponível na luta e débito do que foi consumido. Uso interno do domínio. |
| [`escolhaDeTecnica.ts`](../../pacotes/dominio/fonte/combate/escolhaDeTecnica.ts) | Qual técnica o herói usa em cada ação. Uso interno do domínio. |
| [`estatisticasDeCombate.ts`](../../pacotes/dominio/fonte/combate/estatisticasDeCombate.ts) | Números do herói em combate, derivados de atributos, equipamento, prestígio, obras e cartas. |
| [`grupo.ts`](../../pacotes/dominio/fonte/combate/grupo.ts) | Formação e jornada de Mira, seguindo GDD §§21–22. |
| [`preferenciasDeCombate.ts`](../../pacotes/dominio/fonte/combate/preferenciasDeCombate.ts) | O que o jogador decide antes da luta: consumíveis, estilo e técnicas ativas. |
| [`tiposDeCombate.ts`](../../pacotes/dominio/fonte/combate/tiposDeCombate.ts) | Contratos do combate: técnicas, inimigos, preferências, registro e resultado. |

### masmorra

| Arquivo | O que faz |
| --- | --- |
| [`classificacaoDeDecisoes.ts`](../../pacotes/dominio/fonte/masmorra/classificacaoDeDecisoes.ts) | Dá nota a cada decisão possível e as ordena da melhor para a pior. |
| [`destinoDoProtetor.ts`](../../pacotes/dominio/fonte/masmorra/destinoDoProtetor.ts) | O que a fortaleza mostra nas visitas seguintes a Matar ou Poupar o Protetor (GDD §26). |
| [`encontrosDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/encontrosDaMasmorra.ts) | Lutas dentro da masmorra, incluindo as duas fases de cada chefe. |
| [`eventosDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/eventosDaMasmorra.ts) | Encontros sem luta de Dún Liath (GDD §32), cada um com duas escolhas. |
| [`eventosDoMosteiro.ts`](../../pacotes/dominio/fonte/masmorra/eventosDoMosteiro.ts) | Encontros sem luta de Cill Bháite: as comportas, que decidem o caminho, e três cenas de quem viveu ali. |
| [`geracaoDeDunLiath.ts`](../../pacotes/dominio/fonte/masmorra/geracaoDeDunLiath.ts) | Geração reproduzível da Fortaleza Cinzenta após a primeira conclusão. |
| [`geracaoDoMosteiro.ts`](../../pacotes/dominio/fonte/masmorra/geracaoDoMosteiro.ts) | Variação reproduzível de Cill Bháite depois da primeira vitória. |
| [`incursaoAutomatica.ts`](../../pacotes/dominio/fonte/masmorra/incursaoAutomatica.ts) | Núcleo puro da Incursão Automática de Dún Liath (GDD §23). Não executa expedições manuais. |
| [`interacoesDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/interacoesDaMasmorra.ts) | Decisões ativas do jogador nas salas: travessia de armadilhas e busca em salas de evento. |
| [`jornadaDeMira.ts`](../../pacotes/dominio/fonte/masmorra/jornadaDeMira.ts) | Encontro com Mira em Cill Bháite (GDD §22): em que sala cada cena espera, quando ela luta ao lado do herói e o reencontro na Taverna. |
| [`lugaresDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/lugaresDaMasmorra.ts) | O que muda de uma masmorra para outra: chefe, espólios, peças de cada inimigo e prêmio da primeira vitória. |
| [`masmorra.ts`](../../pacotes/dominio/fonte/masmorra/masmorra.ts) | Percurso da expedição nas masmorras: contrato, entrada, caminhos, salas e decisões. |
| [`memoriasDaPedra.ts`](../../pacotes/dominio/fonte/masmorra/memoriasDaPedra.ts) | Pedra Sem Nome (GDD §8): memórias de Dún Liath, ouvidas com a pedra na bolsa. |
| [`perfisDeDunLiath.ts`](../../pacotes/dominio/fonte/masmorra/perfisDeDunLiath.ts) | Kits incrementais de combate de Dún Liath conforme GDD §33 e a escala por dificuldade das duas masmorras. |
| [`perfisDoMosteiro.ts`](../../pacotes/dominio/fonte/masmorra/perfisDoMosteiro.ts) | Técnicas que os inimigos de Cill Bháite ganham a cada dificuldade. |
| [`retornoDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/retornoDaMasmorra.ts) | Fim da expedição: extrair o saque em segurança ou perdê-lo na derrota. |
| [`saquesDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/saquesDaMasmorra.ts) | Sorteio de peças, raridades e afixos e a bolsa provisória. Uso interno do domínio. |
| [`tiposDaMasmorra.ts`](../../pacotes/dominio/fonte/masmorra/tiposDaMasmorra.ts) | Contratos e números públicos da masmorra: salas, expedição, saque e dificuldades. |

### mundo

| Arquivo | O que faz |
| --- | --- |
| [`clima.ts`](../../pacotes/dominio/fonte/mundo/clima.ts) | Clima da Cidade Livre. Sai só do relógio, então vale igual com o jogo aberto ou fechado e não ocupa espaço na partida. |
| [`sorteio.ts`](../../pacotes/dominio/fonte/mundo/sorteio.ts) | Sorteios reproduzíveis de combate, salas e saques. |

### oficios

| Arquivo | O que faz |
| --- | --- |
| [`animo.ts`](../../pacotes/dominio/fonte/oficios/animo.ts) | Ânimo: o tempo de trabalho vira vontade de lutar. Trabalhar junta Ânimo, com o jogo aberto ou fechado. |
| [`continuidade.ts`](../../pacotes/dominio/fonte/oficios/continuidade.ts) | Coordena a continuidade do trabalho seguro ao entrar e sair de situações de risco. |
| [`fabricacao.ts`](../../pacotes/dominio/fonte/oficios/fabricacao.ts) | Motor de fabricação e reforço de equipamentos. Consome ingredientes apenas para ciclos completos cujo resultado cabe no inventário. |
| [`jornada.ts`](../../pacotes/dominio/fonte/oficios/jornada.ts) | Metas voluntárias e memória das primeiras fabricações. O acompanhamento observa as regras de produção, mas escolher uma meta não executa trabalho. |
| [`minigamesDeOficio.ts`](../../pacotes/dominio/fonte/oficios/minigamesDeOficio.ts) | Sete oportunidades opcionais de profissão: o Ocioso gera a janela, o usuário interage. |
| [`ocioso.ts`](../../pacotes/dominio/fonte/oficios/ocioso.ts) | Motor de coleta e experiência das profissões. O progresso é calculado pela diferença entre horários, permitindo o mesmo processamento com a página aberta ou após uma ausência. |
| [`prioridadesDeOficio.ts`](../../pacotes/dominio/fonte/oficios/prioridadesDeOficio.ts) | Como dividir a velocidade entre dois trabalhos ao mesmo tempo, liberado no Prestígio II. |
| [`vidaReal.ts`](../../pacotes/dominio/fonte/oficios/vidaReal.ts) | Vida Real: o que a pessoa fez fora do jogo vira XP, medido em tempo de trabalho. |

### personagem

| Arquivo | O que faz |
| --- | --- |
| [`efeitosDePrestigio.ts`](../../pacotes/dominio/fonte/personagem/efeitosDePrestigio.ts) | O que os nós da árvore mudam durante a luta, além dos atributos somados na ficha. |
| [`equipamento.ts`](../../pacotes/dominio/fonte/personagem/equipamento.ts) | Definições e instâncias de equipamento. Uma definição descreve o modelo do item; uma instância identifica a cópia do jogador, com reforço, raridade e afixos próprios. |
| [`introducao.ts`](../../pacotes/dominio/fonte/personagem/introducao.ts) | Aplica a recompensa do combate introdutório contra o lobo da estrada. |
| [`personagem.ts`](../../pacotes/dominio/fonte/personagem/personagem.ts) | Modelo da partida local e criação do personagem. Reúne o estado persistível dos sistemas; recebe horário, identificadores e conteúdo do chamador, sem acessar React, relógio global ou armazenamento do navegador. |
| [`prestigio.ts`](../../pacotes/dominio/fonte/personagem/prestigio.ts) | Catálogo da árvore de prestígio e regras de desbloqueio do personagem. |
| [`progressao.ts`](../../pacotes/dominio/fonte/personagem/progressao.ts) | Progressão geral e distribuição confirmada de atributos. A experiência geral é acumulada ao longo da partida; cada nível ganho concede um ponto. |

## Conteúdo do jogo

`pacotes/conteudo/fonte/`

| Arquivo | O que faz |
| --- | --- |
| [`indice.ts`](../../pacotes/conteudo/fonte/indice.ts) | Entrada pública dos catálogos de Paralaxe. A versão do conteúdo identifica as definições usadas ao criar a partida, enquanto a versão do esquema no domínio descreve a estrutura dos dados salvos. |

### cartas

| Arquivo | O que faz |
| --- | --- |
| [`cartas.ts`](../../pacotes/conteudo/fonte/cartas/cartas.ts) | Catálogo de cartas: três por ofício, com efeitos que não se sobrepõem, e seis para a luta. |

### cidade

| Arquivo | O que faz |
| --- | --- |
| [`amizades.ts`](../../pacotes/conteudo/fonte/cidade/amizades.ts) | O que muda em cada morador conforme a amizade cresce: a fala no quadro e os presentes. |
| [`cidadeEvolutiva.ts`](../../pacotes/conteudo/fonte/cidade/cidadeEvolutiva.ts) | Distritos e estágios da reconstrução da cidade e o prêmio de cada obra. |
| [`mercado.ts`](../../pacotes/conteudo/fonte/cidade/mercado.ts) | Ofertas fixas do mercado PNJ da versão inicial. Cada preço é por compra da oferta inteira. |
| [`missoes.ts`](../../pacotes/conteudo/fonte/cidade/missoes.ts) | Histórias da Maeve e da Orla. As duas se cruzam no acordo entre os povos. |
| [`projetosDaCidade.ts`](../../pacotes/conteudo/fonte/cidade/projetosDaCidade.ts) | Conteúdo da Cidade Viva: 35 projetos que juntam ofícios, caminhos e as masmorras. |
| [`quadroDePedidos.ts`](../../pacotes/conteudo/fonte/cidade/quadroDePedidos.ts) | O que os moradores pedem: escolhe modos já abertos, alvo e quantidade para o nível da pessoa. |

### combate

| Arquivo | O que faz |
| --- | --- |
| [`caminhos.ts`](../../pacotes/conteudo/fonte/combate/caminhos.ts) | Lugares da Aventura, suas criaturas e o saque de cada uma. Cada lugar usa peças e materiais próximos do nível sugerido. |
| [`combate.ts`](../../pacotes/conteudo/fonte/combate/combate.ts) | Dados de habilidades, consumíveis, conjuntos de preparação e inimigos. |
| [`inimigosDoMosteiro.ts`](../../pacotes/conteudo/fonte/combate/inimigosDoMosteiro.ts) | Inimigos de Cill Bháite na dificuldade Fácil: afogados, geada e enguia, o guarda das comportas e o Sineiro. |
| [`licoesDeTecnica.ts`](../../pacotes/conteudo/fonte/combate/licoesDeTecnica.ts) | Técnicas ensinadas na cidade: oito que nenhuma classe recebe e as lições de todas (GDD §§3, 4, 18 e 19). |
| [`parceiros.ts`](../../pacotes/conteudo/fonte/combate/parceiros.ts) | Mira, a primeira parceira. Os números acompanham o herói; provisórios até o balanceamento final (GDD §22). |

### masmorra

| Arquivo | O que faz |
| --- | --- |
| [`cenasDeMira.ts`](../../pacotes/conteudo/fonte/masmorra/cenasDeMira.ts) | Conversas com Mira em Cill Bháite e na Taverna (GDD §22). Ela sobrevive por conta própria e ninguém a resgata. |
| [`conhecimentoDeDunLiath.ts`](../../pacotes/conteudo/fonte/masmorra/conhecimentoDeDunLiath.ts) | O que o herói sabe sobre Dún Liath: a descrição da fortaleza muda com as descobertas (GDD §32). |
| [`conhecimentoDoMosteiro.ts`](../../pacotes/conteudo/fonte/masmorra/conhecimentoDoMosteiro.ts) | O que o herói sabe sobre Cill Bháite: a descrição muda com as descobertas e nunca diz quem fechou as comportas. |
| [`masmorra.ts`](../../pacotes/conteudo/fonte/masmorra/masmorra.ts) | Mapa declarativo de Dún Liath na dificuldade fácil. As saídas por ID formam o grafo de avanço; os efeitos dos eventos, saques e decisões são executados em dominio/masmorra.ts quando a sala é resolvida. |
| [`mosteiro.ts`](../../pacotes/conteudo/fonte/masmorra/mosteiro.ts) | Mapa declarativo de Cill Bháite, o Mosteiro Alagado. Duas comportas dividem a rota: `agua` diz com que nível cada desvio pode ser alcançado, e os dois sempre se reencontram. |
| [`tiposDeSala.ts`](../../pacotes/conteudo/fonte/masmorra/tiposDeSala.ts) | Nomes dos tipos de sala como aparecem no jogo. |

### oficios

| Arquivo | O que faz |
| --- | --- |
| [`atividadesOciosas.ts`](../../pacotes/conteudo/fonte/oficios/atividadesOciosas.ts) | Catálogo de coleta: os quatro recursos iniciais e os marcos de progressão adicionados. |
| [`jornada.ts`](../../pacotes/conteudo/fonte/oficios/jornada.ts) | Apresentação contextual das metas e da história a partir do estado da partida. |
| [`oficios.ts`](../../pacotes/conteudo/fonte/oficios/oficios.ts) | Nomes dos sete ofícios como aparecem no jogo. Os identificadores ficam no save e não mudam. |
| [`receitasDeEspolios.ts`](../../pacotes/conteudo/fonte/oficios/receitasDeEspolios.ts) | O que os ofícios fazem com o que as criaturas dos caminhos deixam. |
| [`receitasDeFabricacao.ts`](../../pacotes/conteudo/fonte/oficios/receitasDeFabricacao.ts) | Catálogo de receitas de Metalurgia, Forja e Culinária, com desbloqueios por nível. |
| [`vidaReal.ts`](../../pacotes/conteudo/fonte/oficios/vidaReal.ts) | O que se pode contar na Vida Real e para onde vai o XP de cada atividade. |

### personagem

| Arquivo | O que faz |
| --- | --- |
| [`codiceEConquistas.ts`](../../pacotes/conteudo/fonte/personagem/codiceEConquistas.ts) | O que a partida já descobriu e conquistou. Descobertas vêm de fatos do save; cada conquista paga algumas moedas uma única vez. |
| [`conquistas.ts`](../../pacotes/conteudo/fonte/personagem/conquistas.ts) | Catálogo das conquistas. Cada uma é calculada do que a partida já guarda, então vale também para quem jogou antes. |
| [`conteudoDePrestigios.ts`](../../pacotes/conteudo/fonte/personagem/conteudoDePrestigios.ts) | Recursos, ligas, peças e preparações exclusivos dos Prestígios I–III. |
| [`criacaoDePersonagem.ts`](../../pacotes/conteudo/fonte/personagem/criacaoDePersonagem.ts) | Opções iniciais de classes e presentes, separadas do estado de cada partida. |
| [`equipamento.ts`](../../pacotes/conteudo/fonte/personagem/equipamento.ts) | Definições dos equipamentos iniciais, fabricáveis, compráveis e obtidos na masmorra. |
| [`equipamentosDoMosteiro.ts`](../../pacotes/conteudo/fonte/personagem/equipamentosDoMosteiro.ts) | Peças de Cill Bháite: o traje dos copistas, as armas da maré e as recompensas únicas. |

## Gravação no navegador

`pacotes/persistencia/fonte/`

| Arquivo | O que faz |
| --- | --- |
| [`backupDePartidas.ts`](../../pacotes/persistencia/fonte/backupDePartidas.ts) | Envelope versionado de backup local de partidas. A validação completa ocorre antes de qualquer gravação no repositório. |
| [`formatoLegado.ts`](../../pacotes/persistencia/fonte/formatoLegado.ts) | Conversão entre o vocabulário PT-BR em memória e o formato publicado das partidas. |
| [`indice.ts`](../../pacotes/persistencia/fonte/indice.ts) | Entrada pública da persistência local. Exporta o contrato e a fábrica IndexedDB; o adaptador de vocabulário legado permanece interno ao pacote. |
| [`repositorioDePartidas.ts`](../../pacotes/persistencia/fonte/repositorioDePartidas.ts) | Repassa o contrato de armazenamento, que hoje mora em pacotes/interface. |
| [`repositorioDePartidasIndexedDb.ts`](../../pacotes/persistencia/fonte/repositorioDePartidasIndexedDb.ts) | Persistência IndexedDB, leitura do formato legado e migração de esquemas de partida. |
| [`validarIntegridadeDaPartida.ts`](../../pacotes/persistencia/fonte/validarIntegridadeDaPartida.ts) | Validação de integridade depois da migração, sem consultar catálogos nem alterar o formato salvo. |

### amostras

| Arquivo | O que faz |
| --- | --- |
| [`partidaLegadaV10.ts`](../../pacotes/persistencia/fonte/amostras/partidaLegadaV10.ts) | Amostra fixa do formato publicado antes da tradução do código. |

## Contratos

`pacotes/interface/fonte/`

| Arquivo | O que faz |
| --- | --- |
| [`indice.ts`](../../pacotes/interface/fonte/indice.ts) | Contratos que ficam entre a aplicação e seus adaptadores. |

## Servidor da conta

`aplicativos/jogo/servidor/`

| Arquivo | O que faz |
| --- | --- |
| [`contaDoJogador.ts`](../../aplicativos/jogo/servidor/contaDoJogador.ts) | Armazenamento de uma conta: sessões abertas e personagens. Cada conta Google tem o seu, isolado dos demais. |
| [`contratos.ts`](../../aplicativos/jogo/servidor/contratos.ts) | O mínimo do Cloudflare que o servidor usa, sem trazer a biblioteca de tipos inteira. |
| [`indice.ts`](../../aplicativos/jogo/servidor/indice.ts) | Servidor da conta. O Cloudflare entrega os arquivos do jogo sozinho; só /api/ chega aqui. |
| [`medicoes.ts`](../../aplicativos/jogo/servidor/medicoes.ts) | Contagem de uso do jogo: soma os envios em totais por dia e sabe quem está online agora. |

## Compilação do jogo

`aplicativos/jogo/`

| Arquivo | O que faz |
| --- | --- |
| [`vite.config.ts`](../../aplicativos/jogo/vite.config.ts) | Configuração de desenvolvimento, compilação e aplicativo web instalável. |
| [`vitest.cobertura.config.ts`](../../aplicativos/jogo/vitest.cobertura.config.ts) | Mede, de uma vez, o que os testes de todos os pacotes exercitam. |

## Ferramentas

`ferramentas/`

### arte

| Arquivo | O que faz |
| --- | --- |
| [`importarArtesDaCidade.py`](../../ferramentas/arte/importarArtesDaCidade.py) | Importa o ZIP de artes da Vigília produzido no ChatGPT. |
| [`montarCaminhos.py`](../../ferramentas/arte/montarCaminhos.py) | Monta criaturas, objetos e fundos dos caminhos da Aventura. |
| [`montarCenasEmPixel.py`](../../ferramentas/arte/montarCenasEmPixel.py) | Monta as cenas animadas, o retrato do Brann e os ícones da Cidade em pixel art. |
| [`montarClima.py`](../../ferramentas/arte/montarClima.py) | Desenha o clima: quatro ladrilhos que se repetem sem emenda e quatro ícones de 32 x 32. |
| [`montarDueloDaEstrada.py`](../../ferramentas/arte/montarDueloDaEstrada.py) | Monta o fundo e o lobo animado do duelo na Estrada Baixa. |
| [`montarIconeDoAnimo.py`](../../ferramentas/arte/montarIconeDoAnimo.py) | Desenha o ícone do Ânimo: um coração aceso, com uma chama por cima. |
| [`montarIconeDoQuadro.py`](../../ferramentas/arte/montarIconeDoQuadro.py) | Desenha o ícone do Quadro de Pedidos: um mural de madeira com três papéis presos. |
| [`montarIconesDaVidaReal.py`](../../ferramentas/arte/montarIconesDaVidaReal.py) | Desenha os ícones da Vida Real: relógio, bota, halter, bicicleta, frigideira, livro, vassoura e lua. |
| [`montarIconesDosItens.py`](../../ferramentas/arte/montarIconesDosItens.py) | Gera um ícone de 32x32 para cada item do jogo, sem repetir desenho. |
| [`montarIlustracoesDasCartas.py`](../../ferramentas/arte/montarIlustracoesDasCartas.py) | Monta as 27 ilustrações animadas das cartas em pixel art. |
| [`montarMapaDaCidade.py`](../../ferramentas/arte/montarMapaDaCidade.py) | Monta o mapa em pixel art da Cidade Livre com as peças 16 x 16 da linha Tiny, de Kenney (CC0). |
| [`montarSpritesDaMasmorra.py`](../../ferramentas/arte/montarSpritesDaMasmorra.py) | Monta os sprites, cenários e encontros animados de Dún Liath. |
| [`montarSpritesDoMosteiro.py`](../../ferramentas/arte/montarSpritesDoMosteiro.py) | Monta os inimigos, as salas e os encontros animados de Cill Bháite, o Mosteiro Alagado. |
| [`prepararAnimacoesDeOficios.mjs`](../../ferramentas/arte/prepararAnimacoesDeOficios.mjs) | Gera versões de cadência confortável sem substituir os GIFs originais. |
| [`prepararSons.py`](../../ferramentas/arte/prepararSons.py) | Prepara os sons do jogo a partir dos pacotes CC0 baixados. |

### arte/iconesDosItens

| Arquivo | O que faz |
| --- | --- |
| [`equipamentos.py`](../../ferramentas/arte/iconesDosItens/equipamentos.py) | Equipamentos sem peça pronta nos pacotes livres. Cada arco usa a cor e a textura da madeira que o nomeia. |
| [`ervas.py`](../../ferramentas/arte/iconesDosItens/ervas.py) | Ervas. As comuns seguem a planta real de cada nome irlandês; as de Prestígio, o sentido do nome. |
| [`espolios.py`](../../ferramentas/arte/iconesDosItens/espolios.py) | Peças, ferramentas e preparos feitos com os espólios dos caminhos. |
| [`fontes.py`](../../ferramentas/arte/iconesDosItens/fontes.py) | Peças prontas aproveitadas de pacotes CC0: identificador no jogo -> arquivo na fonte. |
| [`lingotes.py`](../../ferramentas/arte/iconesDosItens/lingotes.py) | Lingotes e ligas: formato muda com o metal; ligas de Prestígio levam gravado o sinal do minério de origem. |
| [`madeiras.py`](../../ferramentas/arte/iconesDosItens/madeiras.py) | Madeiras. As comuns seguem a árvore real de cada nome irlandês; as de Prestígio, o sentido do nome. |
| [`minerios.py`](../../ferramentas/arte/iconesDosItens/minerios.py) | Minérios. Os comuns seguem o metal de cada nome irlandês; os de Prestígio, o sentido do nome ou a divindade. |
| [`mosteiro.py`](../../ferramentas/arte/iconesDosItens/mosteiro.py) | Itens e peças de Cill Bháite sem desenho pronto nos pacotes livres. |
| [`peixes.py`](../../ferramentas/arte/iconesDosItens/peixes.py) | Pescados. Os comuns têm a silhueta da espécie; os de Prestígio, a criatura ou a cena do nome. |
| [`pincel.py`](../../ferramentas/arte/iconesDosItens/pincel.py) | Pincel de pixel art 32 x 32: formas, luz de cima à esquerda e contorno escuro, como nos demais ícones do jogo. |
| [`refeicoes.py`](../../ferramentas/arte/iconesDosItens/refeicoes.py) | Comidas, preparos e itens de missão. Os pratos reaproveitam a forma do peixe de cada receita. |

### navegador

| Arquivo | O que faz |
| --- | --- |
| [`auditarAcessibilidade.mjs`](../../ferramentas/navegador/auditarAcessibilidade.mjs) | Passa o axe-core na tela aberta e reprova o que impede alguém de jogar: contraste, nome de controle, leitor de tela. |
| [`capturarInterfaceVisual.mjs`](../../ferramentas/navegador/capturarInterfaceVisual.mjs) | Capturas para comparação manual do /ui-kit, sem pacotes adicionais. |
| [`capturarJornadasVisuais.mjs`](../../ferramentas/navegador/capturarJornadasVisuais.mjs) | Percorre o jogo de verdade em celular, tablet e computador, tira fotos e falha se o navegador reclamar. |
| [`observarConsole.mjs`](../../ferramentas/navegador/observarConsole.mjs) | Junta o que o navegador reclama durante um percurso: exceções, erros, avisos e respostas com falha. |
| [`percorrerDemaisTelas.mjs`](../../ferramentas/navegador/percorrerDemaisTelas.mjs) | Passa pelas telas que o roteiro de fotos não visita, nos dois temas, e entrega cada uma à auditoria de acessibilidade. |
| [`testarMasmorraNoNavegador.mjs`](../../ferramentas/navegador/testarMasmorraNoNavegador.mjs) | Joga uma partida completa de Dún Liath e outra de Cill Bháite no Chromium, numa cópia de testes descartável. |

### verificacoes

| Arquivo | O que faz |
| --- | --- |
| [`mapaDeArquivos.mjs`](../../ferramentas/verificacoes/mapaDeArquivos.mjs) | Monta o mapa de arquivos a partir do cabeçalho `@file` de cada um. |
| [`verificarArquitetura.mjs`](../../ferramentas/verificacoes/verificarArquitetura.mjs) | Recusa pasta fora do lugar, dependência na direção errada, ciclos, botão fora do kit e cor ou medida escrita à mão no CSS. |
| [`verificarCreditos.mjs`](../../ferramentas/verificacoes/verificarCreditos.mjs) | Verificação automatizada da cobertura do catálogo de créditos. |
| [`verificarCssModules.mjs`](../../ferramentas/verificacoes/verificarCssModules.mjs) | Audita acessos estáticos aos CSS Modules. Uma classe não declarada falha em silêncio no React; impedir isso antes do build. |
| [`verificarIdioma.mjs`](../../ferramentas/verificacoes/verificarIdioma.mjs) | Confere se commits, pastas e nomes novos estão em português. |
| [`verificarLockfile.mjs`](../../ferramentas/verificacoes/verificarLockfile.mjs) | Confere se o pnpm-lock.yaml está inteiro e no formato esperado. |
| [`verificarNotas.mjs`](../../ferramentas/verificacoes/verificarNotas.mjs) | Torna obrigatórias as notas de atualização. Sempre: confere o formato de NOTAS-DE-ATUALIZACAO.md e se a versão do topo é a dos manifestos. |

## Configuração e documentos da raiz

| Arquivo | O que faz |
| --- | --- |
| [`.github/workflows/validar.yml`](../../.github/workflows/validar.yml) | Confere cada proposta: idioma, análise, tipos, testes, créditos e compilação. |
| [`.github/workflows/capturas-visuais.yml`](../../.github/workflows/capturas-visuais.yml) | Joga no navegador em vários tamanhos de tela e guarda as fotos. |
| [`.github/workflows/apk-android.yml`](../../.github/workflows/apk-android.yml) | Gera o aplicativo Android. |
| [`package.json`](../../package.json) | Versão do projeto e comandos da raiz. |
| [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) | Diz quais pastas são pacotes do projeto. |
| [`tsconfig.base.json`](../../tsconfig.base.json) | Regras de tipos comuns a todos os pacotes. |
| [`wrangler.jsonc`](../../wrangler.jsonc) | Publicação do site e do servidor da conta no Cloudflare. |
| [`iniciar-paralaxe-local.bat`](../../iniciar-paralaxe-local.bat) | Abre o jogo no Windows com dois cliques. |
| [`aplicativos/jogo/index.html`](../../aplicativos/jogo/index.html) | Página onde o jogo é montado. |
| [`aplicativos/jogo/fonte/funcionalidades/creditos/catalogoDeCreditos.json`](../../aplicativos/jogo/fonte/funcionalidades/creditos/catalogoDeCreditos.json) | Autoria e licença de cada imagem, som, fonte e código de terceiros. |
| [`aplicativos/paralaxe-android/capacitor.config.json`](../../aplicativos/paralaxe-android/capacitor.config.json) | Configuração do aplicativo Android. |
| [`NOTAS-DE-ATUALIZACAO.md`](../../NOTAS-DE-ATUALIZACAO.md) | Novidades e correções de cada versão, mostradas também dentro do jogo. |
| [`ARCHITECTURE.md`](../../ARCHITECTURE.md) | Regras de organização e de escrita do código. |
