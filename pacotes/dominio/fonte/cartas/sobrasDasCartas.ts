/**
 * @file Percentuais exatos das cartas. A parte que não fecha um inteiro fica guardada por espaço e entra na ação seguinte,
 * então 12% rende 12% tanto numa ação de 4 XP quanto numa de 90, com o jogo aberto ou fechado.
 */
import type { EspacoDaCarta, EstadoDeCartas } from './cartas'
import type { PartidaLocal } from '../personagem/personagem'

/** Centésimos que ainda não fecharam um inteiro, sempre de 0 a 99. */
export interface SobrasDaCarta { xp: number; itens: number; material: number }

/** Soma o percentual ao que sobrou antes: devolve os inteiros que fecharam e a nova sobra. */
export function acumularPercentual(base: number, percentual: number, sobra = 0) {
  const centesimos = base * percentual + sobra
  return { ganho: Math.floor(centesimos / 100), sobra: centesimos % 100 }
}

export function obterSobrasDaCarta({ cartas }: Pick<PartidaLocal, 'cartas'>, espaco: EspacoDaCarta): SobrasDaCarta {
  return cartas.sobrasPorEspaco?.[espaco] ?? { xp: 0, itens: 0, material: 0 }
}

/** Devolve o mesmo estado quando nada mudou, para quem não usa cartas não gravar campos vazios. */
export function guardarSobrasDaCarta(cartas: EstadoDeCartas, espaco: EspacoDaCarta, novas: Partial<SobrasDaCarta>): EstadoDeCartas {
  const atuais = obterSobrasDaCarta({ cartas }, espaco)
  const proximas = { ...atuais, ...novas }
  if (proximas.xp === atuais.xp && proximas.itens === atuais.itens && proximas.material === atuais.material) return cartas
  return { ...cartas, sobrasPorEspaco: { ...cartas.sobrasPorEspaco, [espaco]: proximas } }
}
