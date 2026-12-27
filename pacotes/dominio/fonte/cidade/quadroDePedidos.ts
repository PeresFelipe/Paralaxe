/**
 * @file Quadro de Pedidos: cinco pedidos de moradores, dos quais três fecham o quadro e pagam um pacote de cartas.
 * Não há prazo: o quadro seguinte só abre quando o atual é fechado. O que pedir vem do catálogo; aqui ficam as regras.
 */
import { obterCopiasDaCarta, obterNivelDaCarta, NIVEL_MAXIMO_DA_CARTA, type DefinicaoDeCarta, type TipoDoPacote } from '../cartas/cartas'
import { contarVitorias } from '../combate/caminhos'
import { calcularMoedasDoPedido, obterAmizade } from './amizades'
import { quantidadeDeMaterial, retirarMateriais, totalDeMelhoriasDaCidade } from './legadoDaCidade'
import type { PartidaLocal } from '../personagem/personagem'

export const MODOS_DOS_PEDIDOS = ['comida', 'luta', 'masmorra', 'carta', 'obra', 'coleta', 'metalurgia'] as const
export type ModoDoPedido = (typeof MODOS_DOS_PEDIDOS)[number]
export const PEDIDOS_POR_QUADRO = 5
export const PEDIDOS_PARA_FECHAR = 3
/** Paga no lugar do pacote quando todas as cartas do tipo escolhido já estão no nível máximo. */
export const MOEDAS_DO_QUADRO_SEM_CARTAS = 60

export interface PedidoDoQuadro {
  /** Um pedido por modo; também identifica o pedido dentro do quadro. */
  modo: ModoDoPedido
  /** Item a entregar ou criatura a vencer; em cartas e obras, repete o modo. */
  alvo: string
  quantidade: number
  /** Contagem no momento em que o pedido entrou no quadro. Entregas não usam: vale o que já está na bolsa e no banco. */
  base: number
  moedas: number
  concluido: boolean
}

export interface EstadoDosPedidos {
  quadrosFechados: number
  trocaUsada: boolean
  /** Vazio entre fechar um quadro e abrir o seguinte. */
  pedidos: PedidoDoQuadro[]
}

export function ehEntrega({ modo }: Pick<PedidoDoQuadro, 'modo'>) {
  return modo === 'comida' || modo === 'masmorra' || modo === 'coleta' || modo === 'metalurgia'
}

/** Níveis ganhos por cartas repetidas; descobrir uma carta não conta. */
function contarMelhoriasDeCartas(partida: PartidaLocal) {
  return partida.cartas.idsDasCartasObtidas.reduce((soma, id) => soma + (obterCopiasDaCarta(partida, id) > 0 ? obterNivelDaCarta(partida, id) - 1 : 0), 0)
}

/** Total acumulado do que o pedido observa. */
export function contarParaPedido(partida: PartidaLocal, { modo, alvo }: Pick<PedidoDoQuadro, 'modo' | 'alvo'>): number {
  if (modo === 'luta') return contarVitorias(partida, alvo)
  if (modo === 'carta') return contarMelhoriasDeCartas(partida)
  if (modo === 'obra') return totalDeMelhoriasDaCidade(partida.legado)
  return quantidadeDeMaterial(partida, alvo)
}

export function obterProgressoDoPedido(partida: PartidaLocal, pedido: PedidoDoQuadro): number {
  if (pedido.concluido) return pedido.quantidade
  return Math.max(0, Math.min(pedido.quantidade, contarParaPedido(partida, pedido) - (ehEntrega(pedido) ? 0 : pedido.base)))
}

export function contarPedidosConcluidos({ pedidos }: Pick<PartidaLocal, 'pedidos'>) {
  return pedidos?.pedidos.filter(({ concluido }) => concluido).length ?? 0
}

export function quadroPodeFechar(partida: Pick<PartidaLocal, 'pedidos'>) {
  return contarPedidosConcluidos(partida) >= PEDIDOS_PARA_FECHAR
}

/** O quadro abre depois da primeira vitória na Estrada Baixa, quando a pessoa já conheceu o básico. */
export function quadroEstaLiberado({ combate }: Pick<PartidaLocal, 'combate'>) {
  return combate.loboDerrotado
}

/** Paga com o acréscimo da amizade, guarda o valor pago no pedido e soma um pedido à amizade de quem pediu. */
function pagar(partida: PartidaLocal, concluidos: readonly PedidoDoQuadro[]): PartidaLocal {
  const estado = partida.pedidos!
  const pagos = new Map(concluidos.map(pedido => [pedido, calcularMoedasDoPedido(partida, pedido)]))
  const amizades = { ...partida.amizades }
  for (const { modo } of concluidos) amizades[modo] = { ...obterAmizade(partida, modo), pedidos: obterAmizade(partida, modo).pedidos + 1 }
  return {
    ...partida,
    personagem: { ...partida.personagem, ouro: partida.personagem.ouro + [...pagos.values()].reduce((soma, moedas) => soma + moedas, 0) },
    // Partida antiga: a contagem inicial, feita pelo catálogo, já vai incluir este pedido.
    ...(partida.amizades ? { amizades } : {}),
    pedidos: { ...estado, pedidos: estado.pedidos.map(pedido => pagos.has(pedido) ? { ...pedido, moedas: pagos.get(pedido)!, concluido: true } : pedido) },
  }
}

/** Conclui sozinho o que não depende de entrega: lutas, cartas e obras. Sem novidade, devolve a mesma partida. */
export function concluirPedidosCumpridos(partida: PartidaLocal): PartidaLocal {
  const cumpridos = partida.pedidos?.pedidos.filter(pedido => !pedido.concluido && !ehEntrega(pedido) && obterProgressoDoPedido(partida, pedido) >= pedido.quantidade) ?? []
  return cumpridos.length === 0 ? partida : pagar(partida, cumpridos)
}

function obterPedidoAberto(partida: PartidaLocal, modo: ModoDoPedido) {
  const pedido = partida.pedidos?.pedidos.find(item => item.modo === modo)
  if (!pedido) throw new Error('Este pedido não está mais no quadro.')
  if (pedido.concluido) throw new Error('Este pedido já foi concluído.')
  return pedido
}

/** Retira os itens da bolsa e, se faltar, do banco. Nada é retirado se a quantidade não bastar. */
export function entregarPedido(partida: PartidaLocal, modo: ModoDoPedido, agora: string): PartidaLocal {
  const pedido = obterPedidoAberto(partida, modo)
  if (!ehEntrega(pedido)) throw new Error('Este pedido não recebe itens.')
  if (obterProgressoDoPedido(partida, pedido) < pedido.quantidade) throw new Error('Ainda falta material para este pedido.')
  return { ...pagar(retirarMateriais(partida, [{ idDaDefinicao: pedido.alvo, quantidade: pedido.quantidade }]), [pedido]), atualizadoEm: agora }
}

/** Uma troca por quadro, só de pedido ainda não concluído. */
export function trocarPedido(partida: PartidaLocal, modo: ModoDoPedido, novo: PedidoDoQuadro, agora: string): PartidaLocal {
  const antigo = obterPedidoAberto(partida, modo)
  const estado = partida.pedidos!
  if (estado.trocaUsada) throw new Error('Você já trocou um pedido deste quadro.')
  if (novo.modo !== modo && estado.pedidos.some(item => item.modo === novo.modo)) throw new Error('O quadro já tem um pedido desse tipo.')
  return { ...partida, atualizadoEm: agora, pedidos: { ...estado, trocaUsada: true, pedidos: estado.pedidos.map(item => item === antigo ? novo : item) } }
}

export function tipoDePacoteEstaNoMaximo(partida: Pick<PartidaLocal, 'cartas'>, tipo: TipoDoPacote, catalogo: readonly DefinicaoDeCarta[]) {
  return catalogo.every(({ id, espaco }) => (espaco === 'combate') !== (tipo === 'luta') || obterNivelDaCarta(partida, id) >= NIVEL_MAXIMO_DA_CARTA)
}

/** Paga o pacote escolhido e esvazia o quadro; o próximo é aberto logo em seguida pelo catálogo. */
export function fecharQuadro(partida: PartidaLocal, tipo: TipoDoPacote, catalogo: readonly DefinicaoDeCarta[], agora: string): PartidaLocal {
  if (!quadroPodeFechar(partida)) throw new Error(`Conclua ${PEDIDOS_PARA_FECHAR} pedidos antes de fechar o quadro.`)
  const fechada: PartidaLocal = { ...partida, atualizadoEm: agora, pedidos: { quadrosFechados: partida.pedidos!.quadrosFechados + 1, trocaUsada: false, pedidos: [] } }
  if (tipoDePacoteEstaNoMaximo(partida, tipo, catalogo)) {
    return { ...fechada, personagem: { ...fechada.personagem, ouro: fechada.personagem.ouro + MOEDAS_DO_QUADRO_SEM_CARTAS } }
  }
  const { cartas } = partida
  const escolhidos = cartas.pacotesEscolhidos ?? { oficio: 0, luta: 0 }
  return { ...fechada, cartas: { ...cartas, pacotesDisponiveis: cartas.pacotesDisponiveis + 1, pacotesEscolhidos: { ...escolhidos, [tipo]: escolhidos[tipo] + 1 } } }
}
