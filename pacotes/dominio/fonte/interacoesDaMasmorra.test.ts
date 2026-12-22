import { describe, expect, it } from 'vitest'
import { avaliarTravessia, aplicarAchadoAosRecursos, obterMargemDaTravessia, salaPermiteBusca, sortearAchadoDaBusca } from './interacoesDaMasmorra'

const recursos = { vida: 60, vidaMaxima: 100, mana: 10, manaMaxima: 40, folego: 20, folegoMaximo: 80 }

describe('interações da masmorra', () => {
  it('mede a travessia pela distância ao centro e amplia a margem com Destreza até o teto', () => {
    expect(avaliarTravessia(0.5, 0.5, 0)).toBe('perfeita')
    expect(avaliarTravessia(0.6, 0.5, 0)).toBe('parcial')
    expect(avaliarTravessia(0.6, 0.5, 40)).toBe('perfeita')
    expect(avaliarTravessia(0.9, 0.5, 99)).toBe('falha')
    expect(obterMargemDaTravessia(35)).toBeCloseTo(obterMargemDaTravessia(99))
  })

  it('só oferece busca em eventos sem decisão própria', () => {
    expect(salaPermiteBusca({ id: 'sala.patio', tipo: 'evento' })).toBe(true)
    expect(salaPermiteBusca({ id: 'sala.protetor', tipo: 'evento' })).toBe(false)
    expect(salaPermiteBusca({ id: 'sala.chefe-portao', tipo: 'evento' })).toBe(false)
    expect(salaPermiteBusca({ id: 'sala.crubach', tipo: 'combate' })).toBe(false)
  })

  it('repete o achado da mesma semente, varia por ponto e respeita os limites dos recursos', () => {
    const contagem: Record<string, number> = {}
    for (let semente = 0; semente < 4000; semente++) {
      const achado = sortearAchadoDaBusca(semente, 3, 1, recursos)
      expect(sortearAchadoDaBusca(semente, 3, 1, recursos)).toEqual(achado)
      contagem[achado.tipo] = (contagem[achado.tipo] ?? 0) + 1
      const depois = aplicarAchadoAosRecursos(recursos, achado)
      expect(depois.vida).toBeGreaterThan(0)
      expect(depois.vida).toBeLessThanOrEqual(recursos.vidaMaxima)
      expect(depois.folego).toBeLessThanOrEqual(recursos.folegoMaximo)
    }
    expect(contagem.sucata! / 4000).toBeCloseTo(0.15, 1)
    expect(contagem.farpa! / 4000).toBeCloseTo(0.1, 1)
    const pontos = Array.from({ length: 50 }, (_, s) => ([0, 1, 2] as const).map(p => sortearAchadoDaBusca(s, 3, p, recursos).tipo))
    expect(pontos.some(([a, b]) => a !== b)).toBe(true)
    expect(aplicarAchadoAosRecursos({ ...recursos, vida: 1 }, { tipo: 'farpa', quantidade: 0 }).vida).toBe(1)
  })
})
