import { describe, expect, it } from 'vitest'
import { CLIMAS, contarAcoesComClima, HORAS_DE_CADA_CLIMA, obterClima, OFICIO_DO_CLIMA } from './clima'

const PERIODO = HORAS_DE_CADA_CLIMA * 3_600_000
const inicio = Math.floor(Date.parse('2026-12-26T12:00:00.000Z') / PERIODO / 4) * PERIODO * 4

describe('clima', () => {
  it('passa pelos quatro climas a cada volta, em ordens diferentes, e informa a próxima mudança', () => {
    const voltas = Array.from({ length: 30 }, (_, volta) => CLIMAS.map((_, i) => obterClima(inicio + (volta * 4 + i) * PERIODO).id))
    for (const volta of voltas) expect(new Set(volta).size).toBe(4)
    expect(new Set(voltas.map(volta => volta.join())).size).toBeGreaterThan(8)
    expect(obterClima(inicio + 5).mudaEm).toBe(inicio + PERIODO)
  })
  it('cada clima ajuda um ofício diferente, e em um dia inteiro todos ganham', () => {
    const oficios = Object.values(OFICIO_DO_CLIMA)
    expect(new Set(oficios).size).toBe(4)
    for (const oficio of oficios) expect(contarAcoesComClima(oficio, inicio, 4 * PERIODO / 1000, 400)).toBe(100)
  })
  it('conta o mesmo com o jogo aberto, em pedaços, e fechado, de uma vez', () => {
    const passo = 40
    const total = 8 * 3600
    const aberto = Array.from({ length: total / passo }, (_, i) => contarAcoesComClima('pesca', inicio + i * passo * 1000, passo, 1)).reduce((a, b) => a + b, 0)
    expect(contarAcoesComClima('pesca', inicio, total, total / passo)).toBe(aberto)
    expect(contarAcoesComClima('forja', inicio, total, 100)).toBe(0)
    expect(contarAcoesComClima('pesca', inicio, 0, 0)).toBe(0)
  })
})
