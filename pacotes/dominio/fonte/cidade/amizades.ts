/**
 * @file Amizade com os moradores: cresce com pedidos feitos e nunca diminui.
 * O nível fica guardado para cada presente ser entregue uma única vez.
 */
import type { TipoDoPacote } from '../cartas/cartas'
import type { PartidaLocal } from '../personagem/personagem'
import type { ModoDoPedido } from './quadroDePedidos'

export interface Amizade { pedidos: number; nivel: number }
export type EstadoDasAmizades = Partial<Record<ModoDoPedido, Amizade>>

export interface NivelDaAmizade {
  nome: string
  pontos: number
  /** Presente único ao chegar. */
  moedas?: number
  pacote?: boolean
  /** A partir deste nível, o morador paga a mais por pedido. */
  pagaAMais: number
}

/** O índice é o nível. */
export const NIVEIS_DA_AMIZADE: readonly NivelDaAmizade[] = [
  { nome: 'Ainda não se conhecem', pontos: 0, pagaAMais: 0 },
  { nome: 'Primeiro contato', pontos: 2, moedas: 20, pagaAMais: 0 },
  { nome: 'Boa vizinhança', pontos: 5, pagaAMais: 10 },
  { nome: 'Confiança', pontos: 10, pacote: true, pagaAMais: 10 },
  { nome: 'Amizade', pontos: 18, pagaAMais: 20 },
  { nome: 'Amizade antiga', pontos: 30, pacote: true, pagaAMais: 20 },
]
export const NIVEL_MAXIMO_DA_AMIZADE = NIVEIS_DA_AMIZADE.length - 1

export function obterAmizade({ amizades }: Pick<PartidaLocal, 'amizades'>, modo: ModoDoPedido): Amizade {
  return amizades?.[modo] ?? { pedidos: 0, nivel: 0 }
}

export function calcularNivelDaAmizade(pontos: number): number {
  return NIVEIS_DA_AMIZADE.findLastIndex(nivel => pontos >= nivel.pontos)
}

/** O que o morador paga hoje pelo pedido, já com a amizade. */
export function calcularMoedasDoPedido(partida: Pick<PartidaLocal, 'amizades'>, { modo, moedas }: { modo: ModoDoPedido; moedas: number }): number {
  return Math.round(moedas * (100 + NIVEIS_DA_AMIZADE[obterAmizade(partida, modo).nivel]!.pagaAMais) / 100)
}

/** Sobe até o nível que os pontos alcançam e entrega cada presente do caminho. Sem novidade, devolve a mesma partida. */
export function subirAmizade(partida: PartidaLocal, modo: ModoDoPedido, pontos: number, tipoDoPacote: TipoDoPacote): PartidaLocal {
  const amizade = obterAmizade(partida, modo)
  const nivel = Math.max(amizade.nivel, calcularNivelDaAmizade(pontos))
  if (nivel === amizade.nivel) return partida
  const novos = NIVEIS_DA_AMIZADE.slice(amizade.nivel + 1, nivel + 1)
  const pacotes = novos.filter(({ pacote }) => pacote).length
  const { cartas, personagem } = partida
  const escolhidos = cartas.pacotesEscolhidos ?? { oficio: 0, luta: 0 }
  return {
    ...partida,
    amizades: { ...partida.amizades, [modo]: { ...amizade, nivel } },
    personagem: { ...personagem, ouro: personagem.ouro + novos.reduce((soma, { moedas = 0 }) => soma + moedas, 0) },
    cartas: pacotes === 0 ? cartas : {
      ...cartas, pacotesDisponiveis: cartas.pacotesDisponiveis + pacotes,
      pacotesEscolhidos: { ...escolhidos, [tipoDoPacote]: escolhidos[tipoDoPacote] + pacotes },
    },
  }
}
