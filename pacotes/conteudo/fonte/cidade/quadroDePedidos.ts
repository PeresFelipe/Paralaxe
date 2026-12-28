/**
 * @file O que os moradores pedem: escolhe modos já abertos, alvo e quantidade para o nível da pessoa.
 * A escolha não usa sorteio: gira pelos quadros fechados, para não repetir o alvo do quadro anterior.
 */
import {
  caminhoEstaAberto, colecaoEstaNoMaximo, concluirPedidosCumpridos, consultarProjeto, contarParaPedido, ehEntrega, obterProgressoDoPedido, PEDIDOS_POR_QUADRO, quadroEstaLiberado,
  totalDeMelhoriasDaCidade, trocarPedido, type IdDaProfissao, type ModoDoPedido, type PartidaLocal, type PedidoDoQuadro, obterDificuldadesVencidas,
} from '@paralaxe/dominio'
import { ATIVIDADES_OCIOSAS_INICIAIS } from '../oficios/atividadesOciosas'
import { CAMINHOS } from '../combate/caminhos'
import { CARTAS } from '../cartas/cartas'
import { obterDefinicaoDeInimigo } from '../combate/combate'
import { obterPrecoDeVendaDoItem, SEGUNDOS_POR_MOEDA } from './mercado'
import { PROJETOS_DA_CIDADE } from './projetosDaCidade'
import { RECEITAS_INICIAIS_DE_FABRICACAO } from '../oficios/receitasDeFabricacao'

/** Quem pede e por quê. O retrato é o nome do arquivo em /arte/moradores. */
export const MORADORES_DOS_PEDIDOS: Readonly<Record<ModoDoPedido, { nome: string; retrato: string; fala: string }>> = {
  comida: { nome: 'Maeve', retrato: 'maeve', fala: 'A despensa da taverna está vazia.' },
  luta: { nome: 'Conn', retrato: 'conn', fala: 'Os viajantes têm medo de passar.' },
  masmorra: { nome: 'Orla', retrato: 'orla', fala: 'Preciso de material da fortaleza.' },
  carta: { nome: 'Fintan', retrato: 'fintan', fala: 'Quero ver uma carta sua ficar mais forte.' },
  obra: { nome: 'Dara', retrato: 'dara', fala: 'Falta uma obra para a rua ganhar vida.' },
  coleta: { nome: 'Tadhg', retrato: 'tadhg', fala: 'Meu estoque acabou antes da hora.' },
  metalurgia: { nome: 'Ruad', retrato: 'ruad', fala: 'As ferramentas daqui já não aguentam.' },
}

/** Fora das entregas, que pagam o preço do Mercado: a luta, a carta e a obra já rendem por si. */
const MOEDAS_POR_PEDIDO = 15
/** Vitórias pedidas de cada criatura: perto de 3 minutos seguidos na Estrada e de 5 a 6 nos outros caminhos (medido em caminhos.test.ts). */
const VITORIAS: Readonly<Record<string, number>> = {
  'inimigo.galinha': 30, 'inimigo.rato': 25, 'inimigo.porco': 20,
  'inimigo.cogumelo': 25, 'inimigo.gosma': 20, 'inimigo.aranha': 20, 'inimigo.tronco': 12,
  'inimigo.morcego': 25, 'inimigo.esqueleto': 15, 'inimigo.fantasma': 20, 'inimigo.bau': 12, 'inimigo.cavaleiro': 10,
  'inimigo.duende': 15, 'inimigo.ogro': 12, 'inimigo.chama': 12, 'inimigo.golem': 10, 'inimigo.dragao-jovem': 10,
}
/** O pedido cresce de 8 minutos de trabalho, no nível 1, até 20 minutos. */
const segundosDeTrabalho = (nivel: number) => Math.min(1200, 480 + nivel * 24)
const ORDEM: readonly ModoDoPedido[] = ['comida', 'luta', 'masmorra', 'carta', 'obra', 'coleta', 'metalurgia']

interface Alvo { alvo: string; quantidade: number; moedas: number }

function atendeAoNivel(partida: PartidaLocal, item: { idDaProfissao: IdDaProfissao; nivelExigidoDaProfissao: number; prestigioExigido?: number }) {
  const { nivel, prestigio } = partida.profissoes[item.idDaProfissao]
  return nivel >= item.nivelExigidoDaProfissao && prestigio >= (item.prestigioExigido ?? 0)
}

/** Tudo o que o material exige já pode ser feito com os níveis atuais; espólios de luta ficam de fora. */
function podeProduzir(partida: PartidaLocal, id: string): boolean {
  if (ATIVIDADES_OCIOSAS_INICIAIS.some(atividade => atividade.idDaDefinicaoDoItemProduzido === id && atendeAoNivel(partida, atividade))) return true
  return RECEITAS_INICIAIS_DE_FABRICACAO.some(receita => receita.saida.tipo === 'item' && receita.saida.idDaDefinicao === id
    && atendeAoNivel(partida, receita) && receita.ingredientes.every(({ idDaDefinicao }) => podeProduzir(partida, idDaDefinicao)))
}

function pedirItem(id: string, nivel: number): Alvo {
  const preco = obterPrecoDeVendaDoItem(id) ?? 1
  const bruto = segundosDeTrabalho(nivel) / (preco * SEGUNDOS_POR_MOEDA)
  const quantidade = Math.min(100, bruto >= 10 ? Math.round(bruto / 5) * 5 : Math.max(2, Math.round(bruto)))
  return { alvo: id, quantidade, moedas: Math.max(1, Math.round(preco * quantidade)) }
}

const maisRecentes = <T extends { nivelExigidoDaProfissao: number }>(itens: readonly T[], quantos: number) =>
  [...itens].sort((a, b) => b.nivelExigidoDaProfissao - a.nivelExigidoDaProfissao).slice(0, quantos)

/** Produtos de receita de um ofício, os mais avançados primeiro. */
function pedirProduto(partida: PartidaLocal, oficio: IdDaProfissao, prefixo: string): Alvo[] {
  const receitas = RECEITAS_INICIAIS_DE_FABRICACAO.filter(({ idDaProfissao, saida }) =>
    idDaProfissao === oficio && saida.tipo === 'item' && saida.idDaDefinicao.startsWith(prefixo) && podeProduzir(partida, saida.idDaDefinicao))
  return maisRecentes(receitas, 2).flatMap(({ saida, nivelExigidoDaProfissao }) => saida.tipo === 'item' ? [pedirItem(saida.idDaDefinicao, nivelExigidoDaProfissao)] : [])
}

/** Alvos possíveis de um modo; lista vazia quando ele ainda não abriu ou já acabou. */
function listarAlvos(partida: PartidaLocal, modo: ModoDoPedido): Alvo[] {
  const { masmorra, personagem } = partida
  switch (modo) {
    case 'comida': return pedirProduto(partida, 'culinaria', 'item.comida.')
    case 'metalurgia': return pedirProduto(partida, 'metalurgia', '')
    case 'coleta': return (['mineracao', 'lenhador', 'pesca', 'herbologia'] as const).flatMap(oficio =>
      maisRecentes(ATIVIDADES_OCIOSAS_INICIAIS.filter(item => item.idDaProfissao === oficio && atendeAoNivel(partida, item)), 1)
        .map(item => pedirItem(item.idDaDefinicaoDoItemProduzido, item.nivelExigidoDaProfissao)))
    case 'luta': {
      const caminho = CAMINHOS.filter(item => caminhoEstaAberto(partida, item) && (item.nivelSugerido <= personagem.nivel || item === CAMINHOS[0])).at(-1)!
      return caminho.idsDosInimigos.filter(id => id !== caminho.idDoChefe).map(alvo => ({ alvo, quantidade: VITORIAS[alvo] ?? 10, moedas: MOEDAS_POR_PEDIDO }))
    }
    case 'masmorra': {
      if (!masmorra.dunLiathFacilConquistado) return []
      const quantidade = masmorra.dificuldadesConcluidas?.includes('normal') ? 2 : 1
      return [['item.dun-liath.viga', quantidade], ['item.dun-liath.sucata', quantidade * 3],
        ...(obterDificuldadesVencidas(masmorra, 'cill-bhaite').length > 0 ? [['item.mosteiro.bronze', 5] as const] : [])].map(([alvo, total]) =>
        ({ alvo: alvo as string, quantidade: total as number, moedas: Math.round((obterPrecoDeVendaDoItem(alvo as string) ?? 1) * (total as number)) }))
    }
    case 'carta': return colecaoEstaNoMaximo(partida, CARTAS) ? [] : [{ alvo: 'carta', quantidade: 1, moedas: MOEDAS_POR_PEDIDO }]
    case 'obra': return totalDeMelhoriasDaCidade(partida.legado) >= PROJETOS_DA_CIDADE.length ? [] : [{ alvo: 'obra', quantidade: 1, moedas: MOEDAS_POR_PEDIDO }]
  }
}

function montarPedido(partida: PartidaLocal, modo: ModoDoPedido, alvo: Alvo): PedidoDoQuadro {
  const pedido = { modo, ...alvo, base: 0, concluido: false }
  return ehEntrega(pedido) ? pedido : { ...pedido, base: contarParaPedido(partida, pedido) }
}

function abrirQuadro(partida: PartidaLocal): PartidaLocal {
  const quadrosFechados = partida.pedidos?.quadrosFechados ?? 0
  const possiveis = ORDEM.map(modo => ({ modo, alvos: listarAlvos(partida, modo) })).filter(({ alvos }) => alvos.length > 0)
  // Quem ficou de fora de um quadro abre a fila do seguinte, para todos os moradores aparecerem.
  const primeiro = quadrosFechados * PEDIDOS_POR_QUADRO
  const naVez = new Set(Array.from({ length: Math.min(PEDIDOS_POR_QUADRO, possiveis.length) }, (_, i) => (primeiro + i) % possiveis.length))
  const pedidos = possiveis.filter((_, indice) => naVez.has(indice)).map(({ modo, alvos }) => montarPedido(partida, modo, alvos[quadrosFechados % alvos.length]!))
  return { ...partida, pedidos: { quadrosFechados, trocaUsada: false, pedidos } }
}

/** O Prestígio devolve o herói ou um ofício ao nível 1; o que foi pedido antes pode ter ficado longe demais. */
function ficouForaDeAlcance(partida: PartidaLocal, pedido: PedidoDoQuadro): boolean {
  if (pedido.concluido || obterProgressoDoPedido(partida, pedido) >= pedido.quantidade) return false
  if (pedido.modo === 'luta') {
    const caminho = CAMINHOS.find(({ idsDosInimigos }) => idsDosInimigos.includes(pedido.alvo))
    return caminho !== undefined && caminho !== CAMINHOS[0] && caminho.nivelSugerido > partida.personagem.nivel
  }
  return ehEntrega(pedido) && pedido.modo !== 'masmorra' && !podeProduzir(partida, pedido.alvo)
}

/** Troca só o alvo desses pedidos, sem gastar a troca do quadro. Sem novidade, devolve a mesma partida. */
function refazerPedidosForaDeAlcance(partida: PartidaLocal): PartidaLocal {
  const estado = partida.pedidos!
  if (!estado.pedidos.some(pedido => ficouForaDeAlcance(partida, pedido))) return partida
  return { ...partida, pedidos: { ...estado, pedidos: estado.pedidos.map(pedido => {
    const alvo = ficouForaDeAlcance(partida, pedido) ? listarAlvos(partida, pedido.modo)[0] : undefined
    return alvo ? montarPedido(partida, pedido.modo, alvo) : pedido
  }) } }
}

/** Conclui o que já foi cumprido e abre o quadro seguinte. Sem novidade, devolve a mesma partida. */
export function atualizarQuadroDePedidos(partida: PartidaLocal): PartidaLocal {
  if (partida.pedidos?.pedidos.length) return refazerPedidosForaDeAlcance(concluirPedidosCumpridos(partida))
  return quadroEstaLiberado(partida) ? abrirQuadro(partida) : partida
}

/** O que entraria no lugar de um pedido: um modo fora do quadro ou, se não houver, outro alvo do mesmo modo. */
export function obterSubstitutoDoPedido(partida: PartidaLocal, modo: ModoDoPedido): PedidoDoQuadro | null {
  const estado = partida.pedidos
  const atual = estado?.pedidos.find(pedido => pedido.modo === modo)
  if (!estado || !atual || atual.concluido || estado.trocaUsada) return null
  for (const outro of ORDEM) {
    if (estado.pedidos.some(pedido => pedido.modo === outro)) continue
    const alvos = listarAlvos(partida, outro)
    if (alvos.length > 0) return montarPedido(partida, outro, alvos[estado.quadrosFechados % alvos.length]!)
  }
  const alvos = listarAlvos(partida, modo)
  const posicao = alvos.findIndex(({ alvo }) => alvo === atual.alvo)
  const proximo = alvos[(posicao + 1) % alvos.length]
  return proximo && proximo.alvo !== atual.alvo ? montarPedido(partida, modo, proximo) : null
}

export function trocarPedidoDoQuadro(partida: PartidaLocal, modo: ModoDoPedido, agora: string): PartidaLocal {
  const substituto = obterSubstitutoDoPedido(partida, modo)
  if (!substituto) throw new Error('Não há outro pedido para pôr no lugar deste.')
  return trocarPedido(partida, modo, substituto, agora)
}

const nomesDosItens = new Map<string, string>([
  ...ATIVIDADES_OCIOSAS_INICIAIS.map(item => [item.idDaDefinicaoDoItemProduzido, item.nomeDoResultado] as const),
  ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap(({ saida }) => saida.tipo === 'item' ? [[saida.idDaDefinicao, saida.nome] as const] : []),
  ['item.dun-liath.viga', 'Viga de Dún Liath'], ['item.dun-liath.sucata', 'Sucata de Dún Liath'], ['item.mosteiro.bronze', 'Bronze de Sino'],
])

export function descreverPedido({ modo, alvo, quantidade }: PedidoDoQuadro): string {
  if (modo === 'carta') return 'Suba uma carta de nível'
  if (modo === 'obra') return 'Conclua uma obra da cidade'
  if (modo === 'luta') return `Vença ${obterDefinicaoDeInimigo(alvo)?.nome ?? 'uma criatura'} ${quantidade} vezes`
  return `Entregue ${quantidade}× ${nomesDosItens.get(alvo) ?? 'itens'}`
}

/** Pronto para entregar agora. */
export function pedidoEstaPronto(partida: PartidaLocal, pedido: PedidoDoQuadro) {
  return !pedido.concluido && ehEntrega(pedido) && obterProgressoDoPedido(partida, pedido) >= pedido.quantidade
}

/** De 0 a 1. Uma obra pronta para começar e um pacote de cartas fechado contam como quase lá. */
function estimarProximidade(partida: PartidaLocal, pedido: PedidoDoQuadro) {
  if (pedido.modo === 'obra') return PROJETOS_DA_CIDADE.some(projeto => consultarProjeto(partida, projeto).situacao === 'pronto') ? 0.95 : 0
  if (pedido.modo === 'carta') return partida.cartas.pacotesDisponiveis > 0 ? 0.9 : 0
  return obterProgressoDoPedido(partida, pedido) / pedido.quantidade
}

/** O pedido aberto mais perto de terminar; no empate, vale a ordem do quadro. */
export function obterPedidoMaisProximo(partida: PartidaLocal): PedidoDoQuadro | null {
  const abertos = (partida.pedidos?.pedidos ?? []).filter(({ concluido }) => !concluido)
  return abertos.reduce<PedidoDoQuadro | null>((melhor, pedido) =>
    !melhor || estimarProximidade(partida, pedido) > estimarProximidade(partida, melhor) ? pedido : melhor, null)
}
