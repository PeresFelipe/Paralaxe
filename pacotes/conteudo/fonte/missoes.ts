/**
 * @file Histórias da Maeve e da Orla. As duas se cruzam no acordo entre os povos.
 * Nenhum texto conta quem rompeu o acordo nem diz qual resposta é a certa: o GDD §27 e §26 deixam isso em aberto.
 */
import {
  contarCapitulosConcluidos, NOME_DA_PEDRA, obterRespostaDaMissao, obterSituacaoDaMissao, possuiPedraSemNome,
  type DefinicaoDaMissao, type ModoDoPedido, type PartidaLocal,
} from '@paralaxe/dominio'
import { MORADORES_DOS_PEDIDOS } from './quadroDePedidos'

const ID_DA_MAEVE = 'missao.maeve'
const ID_DA_ORLA = 'missao.orla'
const quadrosFechados = ({ pedidos }: PartidaLocal) => pedidos?.quadrosFechados ?? 0
const conheceONomeDaPedra = ({ codice }: PartidaLocal) => codice.idsDescobertos.includes(NOME_DA_PEDRA.id)
/** Uma fala conforme o destino do Protetor; nada para quem ainda não o encontrou. */
function lembrarDoProtetor({ masmorra: { dunLiathProtetor } }: PartidaLocal, poupado: string, morto: string): string[] {
  return dunLiathProtetor === 'poupado' ? [poupado] : dunLiathProtetor === 'morto' ? [morto] : []
}

const MAEVE: DefinicaoDaMissao = {
  id: ID_DA_MAEVE, morador: 'comida',
  abre: partida => quadrosFechados(partida) >= 1,
  capitulos: [
    {
      titulo: 'O prato que some',
      conversa: () => [
        'Toda semana some comida da minha despensa. Sempre a mesma quantidade.',
        'E sempre fica algo no lugar: uma rede remendada, um feixe de lenha. Ladrão não paga.',
        'Me ajude a encher a despensa. Quero descobrir quem vem.',
      ],
      respostas: [{ id: 'vigiar', texto: 'Vamos ficar de vigia.' }, { id: 'servir', texto: 'Deixe um prato servido.' }],
      tarefa: { modo: 'comida', alvo: 'item.comida.assado-scadan', quantidade: 10 },
      desfecho: partida => [
        obterRespostaDaMissao(partida, ID_DA_MAEVE, 0) === 'servir'
          ? 'Maeve deixou um prato servido, como você sugeriu. De manhã, ele estava limpo e lavado.'
          : 'Maeve ficou de vigia, como você sugeriu. Dormiu sentada e, de manhã, a comida tinha sumido.',
        'No lugar havia uma colher de madeira nova. Na porta, marcas de bota e barro de plantação.',
      ],
      moedas: 30,
    },
    {
      titulo: 'Barro na estrada',
      conversa: () => [
        'O barro vai até a Estrada Baixa. Alguém daqui leva a minha comida para fora da cidade.',
        'Os ratos tomaram o caminho e eu não consigo passar. Limpe a estrada e veja aonde ele vai dar.',
      ],
      respostas: [{ id: 'seguir', texto: 'Eu sigo o barro.' }],
      tarefa: { modo: 'luta', alvo: 'inimigo.rato', quantidade: 15 },
      desfecho: () => [
        'Atrás de uma pedra, você acha um saco de grãos com a marca de Tadhg. A trilha continua até Dún Liath.',
        'Tadhg confessa: "Meu pai já levava comida para eles. O pai dele também. O que fica na despensa é o que eles podem pagar."',
      ],
      moedas: 30,
    },
    {
      titulo: 'A próxima fornada',
      conversa: partida => [
        'Então a minha comida alimenta gente da fortaleza. E eu nem sabia.',
        ...(contarCapitulosConcluidos(partida, ID_DA_ORLA) >= 2 ? ['Orla me contou do papel antigo: o grão era dividido em duas partes iguais.'] : []),
        ...lembrarDoProtetor(partida, 'Você poupou aquele Protetor. Então já viu quem senta à mesa de lá.', 'Dizem que o Protetor de lá morreu. Quem ele guardava ainda sente fome.'),
        'O inverno vem aí e não vai sobrar muito. Para onde vai a próxima fornada?',
      ],
      respostas: [{ id: 'dividir', texto: 'Metade vai para a fortaleza.' }, { id: 'guardar', texto: 'Fica na cidade neste inverno.' }],
      tarefa: { modo: 'comida', alvo: 'item.comida.assado-scadan', quantidade: 15 },
      desfecho: partida => obterRespostaDaMissao(partida, ID_DA_MAEVE, 2) === 'dividir' ? [
        'A carroça sai pelos portões com metade da comida. Volta com um banco de madeira na carroceria.',
        '"É para mim", diz Maeve. "Alguém lá reparou que eu trabalho em pé." O pão da cidade fica mais fino naquele mês.',
      ] : [
        'A carroça para na porta da taverna e a despensa fica cheia. Ninguém na cidade passa fome no inverno.',
        'Tadhg continua indo sozinho, com o que tira do próprio prato. "Não me arrependo", diz Maeve. "Mas deixei a porta destrancada."',
      ],
      moedas: 40, pacote: true,
    },
  ],
}

const ORLA: DefinicaoDaMissao = {
  id: ID_DA_ORLA, morador: 'masmorra',
  abre: partida => quadrosFechados(partida) >= 1 && partida.masmorra.dunLiathFacilConquistado,
  capitulos: [
    {
      titulo: 'Marcas no metal',
      conversa: partida => [
        conheceONomeDaPedra(partida) ? 'Você descobriu o nome da pedra? Então já sabe mais do que os meus livros.'
          : possuiPedraSemNome(partida) ? 'Essa Pedra Sem Nome que você achou... Já vi esses riscos num desenho antigo.'
            : 'Procuro uma pedra com o nome raspado. Dizem que ficou numa estante de Dún Liath. Se achar, guarde bem.',
        'A fortaleza é feita de remendos, e cada ferreiro deixa a sua marca. Traga sucata de lá, e eu leio.',
      ],
      respostas: [{ id: 'duvidar', texto: 'Acho que a história está incompleta.' }, { id: 'confiar', texto: 'A Ordem já contou essa história.' }],
      tarefa: { modo: 'masmorra', alvo: 'item.dun-liath.sucata', quantidade: 3 },
      desfecho: partida => [
        'Na mesma chapa há duas marcas. Uma é de ferreiro humano. A outra não está em livro nenhum.',
        `"${obterRespostaDaMissao(partida, ID_DA_ORLA, 0) === 'duvidar' ? 'Faltava mesmo um pedaço da história' : 'Esta parte a Ordem não contou'}", diz Orla. "Os dois povos trabalharam juntos nesta peça."`,
      ],
      moedas: 45,
    },
    {
      titulo: 'Tinta para copiar',
      conversa: () => [
        'As marcas são letras. Achei as mesmas num papel do Relicário, quase apagado.',
        'Com tinta de Neantóg eu copio tudo antes que suma. Traga bastante.',
      ],
      respostas: [{ id: 'colher', texto: 'Eu trago as ervas.' }],
      tarefa: { modo: 'coleta', alvo: 'material.neantog', quantidade: 40 },
      desfecho: partida => [
        'A cópia mostra o mesmo texto em duas línguas. Ele fala de passagem segura e de grão dividido em partes iguais.',
        ...(contarCapitulosConcluidos(partida, ID_DA_MAEVE) >= 2 ? ['"Partes iguais", repete Orla. "Tadhg leva comida para lá até hoje, e nunca leu este papel."'] : []),
        conheceONomeDaPedra(partida) ? 'O título é a palavra que a pedra lembrou: Síochána. Paz.' : 'O título está raspado. Talvez a Pedra Sem Nome se lembre dele.',
        'O fim da folha foi arrancado. Não dá para saber quem desistiu primeiro.',
      ],
      moedas: 30,
    },
    {
      titulo: 'Onde fica a verdade',
      conversa: partida => [
        ...lembrarDoProtetor(partida, 'Você deixou o Protetor viver. Ele talvez soubesse ler esta folha.', 'O Protetor morreu na passagem. Ele talvez soubesse ler esta folha.'),
        'Se eu mostrar isto na praça, vai ter briga. Se eu guardar, a cidade segue calma com meia história.',
        'Traga uma viga de Dún Liath para a moldura. Onde ela deve ficar?',
      ],
      respostas: [{ id: 'praca', texto: 'Na praça, para todos lerem.' }, { id: 'relicario', texto: 'No Relicário, até sabermos o resto.' }],
      tarefa: { modo: 'masmorra', alvo: 'item.dun-liath.viga', quantidade: 1 },
      desfecho: partida => obterRespostaDaMissao(partida, ID_DA_ORLA, 2) === 'praca' ? [
        'A folha fica na praça, com um cristal aceso ao lado. Na primeira noite, alguém joga barro nela.',
        'De manhã, outra pessoa já limpou. "Vou ler em voz alta toda semana", diz Orla. "Mesmo que ninguém pare."',
      ] : [
        'A folha fica no Relicário, com um cristal aceso na porta. Pouca gente sabe que ela existe.',
        '"Não está escondida", diz Orla. "Está esperando o resto." Ela anota o nome de cada pessoa que pergunta.',
      ],
      moedas: 40, pacote: true,
    },
  ],
}

export const MISSOES: readonly DefinicaoDaMissao[] = [MAEVE, ORLA]

/** Depois da história, o morador lembra do que foi decidido. */
const FALAS_DEPOIS: Partial<Record<ModoDoPedido, { missao: DefinicaoDaMissao; falas: Readonly<Record<string, string>> }>> = {
  comida: { missao: MAEVE, falas: { dividir: 'Cozinho para dois lados agora.', guardar: 'A despensa da cidade não pode esvaziar.' } },
  masmorra: { missao: ORLA, falas: { praca: 'Hoje duas pessoas pararam para ler a folha.', relicario: 'Ainda falta o resto daquela folha.' } },
}
function obterDecisaoFinal(partida: PartidaLocal, missao: DefinicaoDaMissao): string | null {
  return obterSituacaoDaMissao(partida, missao) === 'concluida' ? obterRespostaDaMissao(partida, missao.id, missao.capitulos.length - 1) : null
}
export function obterFalaDoMorador(partida: PartidaLocal, modo: ModoDoPedido): string {
  const depois = FALAS_DEPOIS[modo]
  return depois?.falas[obterDecisaoFinal(partida, depois.missao) ?? ''] ?? MORADORES_DOS_PEDIDOS[modo].fala
}

/** O que as histórias terminadas deixaram no mapa da cidade. */
export function obterMarcasDasMissoes(partida: PartidaLocal): { carroca: 'portoes' | 'taverna' | null; cristal: 'praca' | 'relicario' | null } {
  const maeve = obterDecisaoFinal(partida, MAEVE)
  const orla = obterDecisaoFinal(partida, ORLA)
  return {
    carroca: maeve === null ? null : maeve === 'dividir' ? 'portoes' : 'taverna',
    cristal: orla === null ? null : orla === 'praca' ? 'praca' : 'relicario',
  }
}
