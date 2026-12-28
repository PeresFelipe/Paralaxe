/**
 * @file Decisões ativas do jogador nas salas: travessia de armadilhas e busca em salas de evento.
 * Agir bem reduz perdas ou rende um achado pequeno; ignorar a interação nunca bloqueia a rota.
 */
import type { RecursosDeCombate } from '../combate/tiposDeCombate'
import { ehPortaoDoChefe } from './lugaresDaMasmorra'
import type { DefinicaoDeSalaDaMasmorra } from './tiposDaMasmorra'

export type DesempenhoNaTravessia = 'perfeita' | 'parcial' | 'falha'
export type PontoDeBusca = 0 | 1 | 2
export type AchadoDaBusca =
  | { tipo: 'nada' }
  | { tipo: 'farpa' | 'vida' | 'folego' | 'sucata'; quantidade: number }

/** Parte do dano que resta conforme o desempenho; sem interação, a armadilha aplica o dano inteiro. */
export const FRACAO_DO_DANO_NA_TRAVESSIA: Record<DesempenhoNaTravessia, number> = { perfeita: 0, parcial: 0.5, falha: 1 }

/** Meia largura da faixa segura, em fração do curso do marcador. Destreza amplia a margem até um teto. */
export function obterMargemDaTravessia(destreza: number) {
  return 0.07 + Math.min(0.07, Math.max(0, destreza) * 0.002)
}

/** Compara a posição do marcador (0 a 1) com o centro seguro; o dobro da margem ainda evita metade do dano. */
export function avaliarTravessia(posicao: number, centro: number, destreza: number): DesempenhoNaTravessia {
  const distancia = Math.abs(posicao - centro)
  const margem = obterMargemDaTravessia(destreza)
  return distancia <= margem ? 'perfeita' : distancia <= margem * 2 ? 'parcial' : 'falha'
}

/** O Abrigo, o portão do chefe e as salas com evento têm decisões próprias e não recebem pontos de busca. */
export function salaPermiteBusca(sala: Pick<DefinicaoDeSalaDaMasmorra, 'id' | 'tipo' | 'idDoEvento'>) {
  return sala.tipo === 'evento' && !sala.idDoEvento && sala.id !== 'sala.protetor' && !ehPortaoDoChefe(sala.id)
}

/** O sorteio depende só da semente, da posição na rota e do ponto: recarregar não troca o conteúdo. */
export function sortearAchadoDaBusca(
  semente: number, posicaoNaRota: number, ponto: PontoDeBusca, recursos: RecursosDeCombate,
): AchadoDaBusca {
  let estado = (semente ^ Math.imul(posicaoNaRota * 3 + ponto + 1, 2654435761)) >>> 0
  estado = Math.imul(estado ^ (estado >>> 15), 2246822507) >>> 0
  estado = Math.imul(estado ^ (estado >>> 13), 3266489909) >>> 0
  const valor = ((estado ^ (estado >>> 16)) >>> 0) / 0x1_0000_0000
  if (valor < 0.25) return { tipo: 'nada' }
  if (valor < 0.35) return { tipo: 'farpa', quantidade: Math.min(Math.max(0, Math.floor(recursos.vida) - 1), Math.ceil(recursos.vidaMaxima * 0.04)) }
  if (valor < 0.6) return { tipo: 'vida', quantidade: Math.min(Math.ceil(recursos.vidaMaxima - recursos.vida), Math.round(recursos.vidaMaxima * 0.08)) }
  if (valor < 0.85) return { tipo: 'folego', quantidade: Math.min(Math.ceil(recursos.folegoMaximo - recursos.folego), Math.round(recursos.folegoMaximo * 0.2)) }
  return { tipo: 'sucata', quantidade: 1 }
}

/** Aplica apenas recursos; a sucata entra na Bolsa pelo fluxo que resolve a sala. */
export function aplicarAchadoAosRecursos(recursos: RecursosDeCombate, achado: AchadoDaBusca): RecursosDeCombate {
  if (achado.tipo === 'farpa') return { ...recursos, vida: recursos.vida - achado.quantidade }
  if (achado.tipo === 'vida') return { ...recursos, vida: Math.min(recursos.vidaMaxima, recursos.vida + achado.quantidade) }
  if (achado.tipo === 'folego') return { ...recursos, folego: Math.min(recursos.folegoMaximo, recursos.folego + achado.quantidade) }
  return recursos
}
