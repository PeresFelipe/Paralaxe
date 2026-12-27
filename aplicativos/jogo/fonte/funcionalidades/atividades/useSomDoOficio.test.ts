import { describe, expect, it } from 'vitest'
import { obterEsperaDoProximoItem } from './useSomDoOficio'

const inicio = '2026-12-27T12:00:00.000Z'
const espera = (segundosDepois: number, segundosRestantes = 0) =>
  obterEsperaDoProximoItem({ segundosPorAcao: 6, segundosRestantes, processadoPorUltimoEm: inicio }, Date.parse(inicio) + segundosDepois * 1000)

describe('som do ofício', () => {
  it('espera o que falta do item, contando o tempo guardado', () => {
    expect(espera(0)).toBe(6000)
    expect(espera(2, 1)).toBe(3000)
    expect(espera(20)).toBe(4000)
  })
  it('um relógio que acorda um pouco antes não toca duas vezes', () => {
    expect(espera(5.98)).toBe(6020)
    expect(espera(6)).toBe(6000)
  })
  it('relógio atrasado não gera espera negativa', () => expect(espera(-30)).toBe(6000))
})
