import { describe, expect, it } from 'vitest'
import { obterPercentualDeOcupacao } from './obterPercentualDeOcupacao'

describe('ocupação visual da bolsa', () => {
  it('mostra bolsa vazia e valores proporcionais arredondados', () => {
    expect(obterPercentualDeOcupacao(0, 20)).toBe(0)
    expect(obterPercentualDeOcupacao(1, 20)).toBe(5)
    expect(obterPercentualDeOcupacao(17, 20)).toBe(85)
  })

  it('limita a apresentação a 100% sem modificar a contagem real', () => {
    expect(obterPercentualDeOcupacao(20, 20)).toBe(100)
    expect(obterPercentualDeOcupacao(25, 20)).toBe(100)
  })

  it('retorna zero para limites inválidos e entradas não finitas', () => {
    expect(obterPercentualDeOcupacao(3, 0)).toBe(0)
    expect(obterPercentualDeOcupacao(3, -1)).toBe(0)
    expect(obterPercentualDeOcupacao(Number.NaN, 10)).toBe(0)
    expect(obterPercentualDeOcupacao(3, Number.POSITIVE_INFINITY)).toBe(0)
  })

  it('não apresenta ocupação negativa', () => {
    expect(obterPercentualDeOcupacao(-4, 10)).toBe(0)
  })
})
