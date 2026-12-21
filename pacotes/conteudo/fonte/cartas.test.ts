import { describe, expect, it } from 'vitest'
import { CARTAS_DA_PROFISSAO } from './cartas'

describe('catálogo de cartas das profissões', () => {
  const profissoes = ['mineracao', 'lenhador', 'pesca', 'herbologia', 'metalurgia', 'forja', 'culinaria']

  it('oferece três estilos por profissão sem IDs repetidos', () => {
    expect(CARTAS_DA_PROFISSAO).toHaveLength(21)
    expect(new Set(CARTAS_DA_PROFISSAO.map(carta => carta.id)).size).toBe(21)
    for (const profissao of profissoes) {
      expect(CARTAS_DA_PROFISSAO.filter(carta => carta.idDaProfissao === profissao)).toHaveLength(3)
    }
  })

  it('mantém as cartas híbridas em um ponto intermediário entre XP e ritmo', () => {
    for (const profissao of profissoes) {
      expect(CARTAS_DA_PROFISSAO.find(carta => carta.id === `carta.${profissao}.ritmo-e-maestria`))
        .toMatchObject({ raridade: 'incomum', efeito: { bonusXpPercentual: 5, reducaoDeTempoPercentual: 3 } })
    }
  })

  it('mantém bônus não negativos e abaixo do teto combinado de 15 pontos', () => {
    for (const carta of CARTAS_DA_PROFISSAO) {
      expect(carta.efeito.bonusXpPercentual).toBeGreaterThanOrEqual(0)
      expect(carta.efeito.reducaoDeTempoPercentual).toBeGreaterThanOrEqual(0)
      expect(carta.efeito.bonusXpPercentual + carta.efeito.reducaoDeTempoPercentual).toBeLessThanOrEqual(15)
    }
  })
})
