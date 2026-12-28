/**
 * @file Ânimo: o tempo de trabalho vira vontade de lutar.
 * Trabalhar junta Ânimo, com o jogo aberto ou fechado. Nos caminhos, cada saque gasta um e vem em dobro;
 * em Dún Liath, a expedição leva até quatro e acha mais peças raras. Sem Ânimo, tudo rende o normal.
 */
import type { PartidaLocal } from '../personagem/personagem'

export const ANIMO_MAXIMO = 8
export const SEGUNDOS_DE_TRABALHO_POR_ANIMO = 30 * 60
export const ANIMO_MAXIMO_POR_EXPEDICAO = 4
/** Somado à fatia de peças raras da dificuldade, por Ânimo levado. */
export const CHANCE_DE_RARO_POR_ANIMO = 0.05

export interface EstadoDoAnimo {
  pontos: number
  /** Trabalho feito desde o último ponto. Fica em zero enquanto o Ânimo está cheio. */
  segundos: number
}

export const obterAnimo = ({ animo }: Pick<PartidaLocal, 'animo'>): EstadoDoAnimo => animo ?? { pontos: 0, segundos: 0 }

/** Soma trabalho feito. Devolve a mesma partida quando nada muda. */
export function juntarAnimo(partida: PartidaLocal, segundosDeTrabalho: number): PartidaLocal {
  const { pontos, segundos } = obterAnimo(partida)
  if (!(segundosDeTrabalho > 0) || pontos >= ANIMO_MAXIMO) return partida
  const total = segundos + Math.floor(segundosDeTrabalho)
  const novos = Math.min(ANIMO_MAXIMO, pontos + Math.floor(total / SEGUNDOS_DE_TRABALHO_POR_ANIMO))
  return { ...partida, animo: { pontos: novos, segundos: novos === ANIMO_MAXIMO ? 0 : total % SEGUNDOS_DE_TRABALHO_POR_ANIMO } }
}

export function gastarAnimo(partida: PartidaLocal, pontos: number): PartidaLocal {
  const atual = obterAnimo(partida)
  if (!Number.isInteger(pontos) || pontos < 0 || pontos > atual.pontos) throw new Error('Não há Ânimo suficiente.')
  return pontos === 0 ? partida : { ...partida, animo: { ...atual, pontos: atual.pontos - pontos } }
}

/** Quanto a próxima expedição levaria. */
export const obterAnimoDaExpedicao = (partida: Pick<PartidaLocal, 'animo'>) => Math.min(ANIMO_MAXIMO_POR_EXPEDICAO, obterAnimo(partida).pontos)

/** Trabalho contado numa atualização: o período inteiro se ele continua, ou só os ciclos feitos se parou no meio. */
export function contarSegundosDeTrabalho({ acoesConcluidas, segundosProcessados }: { acoesConcluidas: number; segundosProcessados: number }, segundosPorAcao: number, continua: boolean) {
  return continua ? segundosProcessados : Math.min(segundosProcessados, acoesConcluidas * segundosPorAcao)
}
