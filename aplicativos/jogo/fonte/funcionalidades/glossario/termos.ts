/** @file Palavras do jogo em linguagem simples. Os números repetem as regras de combate; o teste confere os que podem mudar. */
export const TERMOS = {
  vida: { grupo: 'heroi', nome: 'Vida', texto: 'Quando chega a zero, você perde a luta. Vitalidade aumenta.' },
  mana: { grupo: 'heroi', nome: 'Mana', texto: 'Paga as magias e os milagres. Volta aos poucos durante a luta. Mente aumenta.' },
  folego: { grupo: 'heroi', nome: 'Fôlego', texto: 'Paga os golpes físicos especiais e a guarda. Volta aos poucos durante a luta. Vigor aumenta.' },
  dano: { grupo: 'heroi', nome: 'Dano por ataque', texto: 'Quanto um ataque comum tira antes da Defesa do inimigo. Vem da arma e do atributo que ela usa.' },
  defesa: { grupo: 'heroi', nome: 'Defesa', texto: 'Diminui o dano dos golpes que você recebe. Vem das armaduras e do escudo.' },
  critico: { grupo: 'heroi', nome: 'Chance crítica', texto: 'Chance de um golpe causar 50% a mais de dano. Destreza aumenta.' },
  intervalo: { grupo: 'heroi', nome: 'Tempo entre ataques', texto: 'Quantos segundos o herói leva para agir de novo. Menor é melhor. Depende da arma e da Destreza.' },
  precisao: { grupo: 'heroi', nome: 'Precisão', texto: 'Quanto maior, menos golpes você erra. Destreza aumenta.' },
  poder: { grupo: 'luta', nome: 'Poder', texto: 'A força do golpe, antes da Defesa de quem recebe.' },
  tecnica: { grupo: 'luta', nome: 'Técnica', texto: 'Golpe, magia ou defesa especial. O herói usa sozinho, na ordem que você escolheu.' },
  espera: { grupo: 'luta', nome: 'Espera', texto: 'Segundos até a mesma técnica poder ser usada de novo.' },
  guarda: { grupo: 'luta', nome: 'Guarda', texto: 'Corta pela metade o próximo golpe. Feita bem na hora, segura quase tudo e deixa o inimigo exposto.' },
  aviso: { grupo: 'luta', nome: 'Aviso de ataque', texto: 'O inimigo prepara um golpe forte e mostra antes. É a hora de usar a guarda ou interromper.' },
  interromper: { grupo: 'luta', nome: 'Interromper', texto: 'Algumas técnicas cancelam o golpe que o inimigo está preparando.' },
  elemento: { grupo: 'luta', nome: 'Tipo de dano', texto: 'Corte, Perfuração, Impacto, Fogo, Gelo, Arcano ou Sagrado. Contra uma fraqueza, o golpe tira 25% a mais; contra uma resistência, tira menos.' },
  sangramento: { grupo: 'luta', nome: 'Sangramento', texto: 'Quando enche, tira de uma vez uma parte da Vida. Vale para você e para o inimigo.' },
  veneno: { grupo: 'luta', nome: 'Veneno', texto: 'Quando enche, tira Vida aos poucos por 10 segundos, de você ou do inimigo.' },
  queimadura: { grupo: 'luta', nome: 'Queimadura', texto: 'Quando enche, tira Vida aos poucos e enfraquece a Defesa por 6 segundos, sua ou do inimigo.' },
  congelamento: { grupo: 'luta', nome: 'Congelamento', texto: 'Quando enche, deixa você ou o inimigo mais lento por 5 segundos.' },
  atordoamento: { grupo: 'luta', nome: 'Atordoamento', texto: 'Quando enche, você ou o inimigo fica sem agir por 1,5 segundo. No inimigo, pode cancelar um golpe preparado.' },
  oficio: { grupo: 'jogo', nome: 'Ofício', texto: 'Profissão do herói, como Mineração ou Forja. Cada uma tem o próprio nível.' },
  reforco: { grupo: 'jogo', nome: 'Reforço (+1, +2)', texto: 'Melhora o valor principal de uma peça: +1 dá 15% a mais e +2 dá 30%.' },
  raridade: { grupo: 'jogo', nome: 'Raridade', texto: 'Comum, incomum, raro, épico, lendário e relíquia. Peças mais raras trazem bônus melhores.' },
  risco: { grupo: 'jogo', nome: 'Em risco', texto: 'O que você acha na masmorra só é seu depois de sair em segurança.' },
  animo: { grupo: 'jogo', nome: 'Ânimo', texto: 'Trabalhar junta Ânimo, com o jogo aberto ou fechado. Cada um dobra um saque nos caminhos. Em Dún Liath, até quatro melhoram a chance de peça rara.' },
  vidaReal: { grupo: 'jogo', nome: 'Vida Real', texto: 'Conte o que você fez fora do jogo, em Atividades, e receba XP. Vale até 40 minutos por dia.' },
  amizade: { grupo: 'jogo', nome: 'Amizade', texto: 'Cresce a cada pedido entregue a um morador e nunca diminui. Dá presentes e pedidos que pagam mais.' },
  clima: { grupo: 'jogo', nome: 'Clima', texto: 'Muda sozinho ao longo do dia. Cada clima faz um ofício de coleta render 5% a mais, também com o jogo fechado.' },
  prestigio: { grupo: 'jogo', nome: 'Prestígio', texto: 'Recomeçar do nível 1 em troca de melhorias que ficam para sempre.' },
} as const satisfies Record<string, { grupo: 'heroi' | 'luta' | 'jogo'; nome: string; texto: string }>

export type IdDoTermo = keyof typeof TERMOS
export const IDS_DOS_TERMOS = Object.keys(TERMOS) as IdDoTermo[]
export const GRUPOS_DE_TERMOS = [['heroi', 'Herói'], ['luta', 'Luta'], ['jogo', 'Jogo']] as const
