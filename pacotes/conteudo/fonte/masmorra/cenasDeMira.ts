/**
 * @file Conversas com Mira em Cill Bháite e na Taverna (GDD §22).
 * Ela sobrevive por conta própria e ninguém a resgata. Nenhuma resposta é a certa: todas levam ao mesmo lugar.
 */
import type { IdDaCenaDeMira } from '@paralaxe/dominio'

export interface RespostaAMira { id: string; texto: string; reacao: readonly string[]; recusa?: true }
export interface ConversaComMira {
  titulo: string
  /** Falso enquanto só há sinais dela. */
  presente: boolean
  linhas: readonly string[]
  respostas: readonly RespostaAMira[]
  /** Mostrada depois da resposta, uma única vez. */
  licao?: { titulo: string; pontos: readonly string[] }
}

export const CENAS_COM_MIRA: Record<IdDaCenaDeMira, ConversaComMira> = {
  rastros: {
    titulo: 'Alguém passou aqui', presente: false,
    linhas: [
      'Há uma flecha presa no batente da porta. A madeira em volta ainda não inchou: foi hoje.',
      'No pó da mesa, pegadas de bota militar. Param em cada canto, conferem as saídas e seguem para o fundo do mosteiro.',
      'Quem passou não estava perdido.',
    ],
    respostas: [{ id: 'seguir', texto: 'Guardar isso na memória e seguir', reacao: [] }],
  },
  encontro: {
    titulo: 'A arqueira', presente: true,
    linhas: [
      'Uma mulher de cabelo escuro está de pé sobre uma cama, com água verde embaixo. Um Eascann já flutua, com duas flechas. Ela mira no segundo e não olha para você.',
      '“Porta da esquerda. Tem mais um. Se veio pelos livros, espere. Se veio lutar, não fique na minha frente.”',
      'Solta a flecha, acerta e só então se vira. “Mira. Estou aqui há dois dias e a porta da torre não abre para uma pessoa só. Você tem braço. Eu tenho flecha. Até o sino, e depois cada um segue seu caminho.”',
    ],
    respostas: [
      { id: 'junto', texto: '“Até o sino. Combinado.”', reacao: ['“Ótimo. Gosto de acordo curto.”'] },
      { id: 'condicao', texto: '“E se eu estivesse melhor sem companhia?”', reacao: ['“Então você passa na frente e eu recolho as flechas. Dá no mesmo para mim.” Ela já está indo para a porta. “Vem ou não?”'] },
    ],
    licao: { titulo: 'Lutando em dupla', pontos: [
      'O inimigo ataca quem mais o ameaça. Causar dano ameaça mais.',
      'A barra do inimigo mostra quem é o alvo.',
      'Erguer a guarda chama o golpe para você.',
      'Se a Vida de Mira acabar, ela recua e volta na próxima sala.',
    ] },
  },
  divergencia: {
    titulo: 'Água limpa', presente: true,
    linhas: [
      'Mira lava as mãos na bica e não senta. Olha para a porta por onde vocês vieram.',
      '“Aquele da corrente. Ele não atacou primeiro.” Ela diz isso como quem conta flechas. “Não muda nada. Eu vi o que eles fazem quando a gente espera. Enterrei gente que esperou.”',
      'Na parede, alguém riscou alturas de crianças. Metade das marcas tem garras. Ela lê os nomes e para no meio.',
      '“Na Ordem ensinavam que eles não contam os filhos.”',
    ],
    respostas: [
      { id: 'duvida', texto: '“Alguém aqui contava.”', reacao: ['“É. Alguém contava.” Ela passa o polegar sobre um risco baixo. “O que eu vi também aconteceu. Não me peça para escolher um dos dois hoje.”'] },
      { id: 'acordo', texto: '“Quem espera morre. Você tem razão.”', reacao: ['“Eu sei que tenho.” Ela demora a tirar os olhos da parede. “Só não sabia que havia uma lista.”'] },
      { id: 'pergunta', texto: '“O que você viu?”', reacao: ['“Uma ponte. Doze dos meus. Uma noite inteira.” Ela aperta a corda do arco. “Outro dia eu conto o resto. Hoje tem um sino.”'] },
    ],
  },
  chefe: {
    titulo: 'Depois do sino', presente: true,
    linhas: [
      'O sino para. Pela primeira vez, dá para ouvir a água.',
      'Mira recolhe as flechas uma a uma e deixa a última onde está. “Ele só estava contando as horas. Para quem, eu não sei.”',
      '“Foi um bom acordo. Se um dia quiser outro, eu bebo na Cidade Livre. Na Taverna, de costas para a parede.”',
    ],
    respostas: [{ id: 'ate', texto: '“Até a Taverna.”', reacao: [] }],
  },
}

export const REENCONTRO_COM_MIRA: ConversaComMira = {
  titulo: 'De costas para a parede', presente: true,
  linhas: [
    'Mira está na mesa do canto, com a cadeira virada para a porta. Brann já serviu dois copos.',
    '“Fui soldada da Ordem de Ferro. Nove anos. No primeiro, me mandaram para a cozinha. No terceiro, pararam de discutir a minha mira e passaram a discutir o meu tom.” Ela dá de ombros. “Não fui expulsa. Entreguei a farda e saí pela porta da frente. Não devo nada a eles, nem quero nada deles.”',
    '“Depois disso, entro em ruína, vendo o que acho e durmo. Funciona. Mas não paro de pensar naquela parede.” Ela empurra o segundo copo para você. “Você vai voltar lá. Eu também. É mais barato em dupla.”',
  ],
  respostas: [
    { id: 'aceitar', texto: '“Então vamos em dupla.”', reacao: ['“Divido o que achar e falo o que penso. Você vai se cansar da segunda parte.” É quase um sorriso.'] },
    { id: 'depois', texto: '“Ainda não. Preciso pensar.”', recusa: true, reacao: ['“Pense. A cadeira não sai daqui, e eu também não.”'] },
  ],
}

/** Para quem pediu tempo na primeira conversa. */
export const MIRA_NA_TAVERNA: ConversaComMira = {
  titulo: 'A mesma cadeira', presente: true,
  linhas: ['Mira ergue os olhos do copo. “Pensou?”'],
  respostas: [
    { id: 'aceitar', texto: '“Vamos em dupla.”', reacao: ['“Amanhã cedo. Traga corda.”'] },
    { id: 'depois', texto: '“Ainda não.”', recusa: true, reacao: ['“Sem pressa.”'] },
  ],
}
