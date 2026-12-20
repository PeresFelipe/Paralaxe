import { describe, expect, it } from 'vitest'
import { CARTAS_DA_PROFISSAO } from './cartas'

describe('catálogo inicial de cartas', () => {
  it('possui duas especializações para cada uma das sete profissões, sem IDs repetidos', () => {
    expect(CARTAS_DA_PROFISSAO).toHaveLength(14)
    expect(new Set(CARTAS_DA_PROFISSAO.map(carta => carta.id)).size).toBe(14)
    for (const profissao of ['mineracao', 'lenhador', 'pesca', 'herbologia', 'metalurgia', 'forja', 'culinaria']) {
      expect(CARTAS_DA_PROFISSAO.filter(carta => carta.idDaProfissao === profissao)).toHaveLength(2)
    }
  })
})
