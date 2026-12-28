import { describe, expect, it } from 'vitest'
import { ANIMO_MAXIMO, SEGUNDOS_DE_TRABALHO_POR_ANIMO, contarSegundosDeTrabalho, gastarAnimo, juntarAnimo, obterAnimo, obterAnimoDaExpedicao } from './animo'
import type { PartidaLocal } from '../personagem/personagem'

const vazia = {} as PartidaLocal
const com = (pontos: number, segundos = 0) => ({ animo: { pontos, segundos } }) as PartidaLocal

describe('Ânimo', () => {
  it('soma o mesmo em um período só ou em muitas atualizações curtas', () => {
    let aos = vazia
    for (let i = 0; i < 1000; i++) aos = juntarAnimo(aos, 5)
    expect(obterAnimo(aos)).toEqual(obterAnimo(juntarAnimo(vazia, 5000)))
    expect(obterAnimo(aos)).toEqual({ pontos: 2, segundos: 5000 - 2 * SEGUNDOS_DE_TRABALHO_POR_ANIMO })
  })
  it('enche e para, sem guardar sobra', () => {
    const cheia = juntarAnimo(vazia, 48 * 3600)
    expect(obterAnimo(cheia)).toEqual({ pontos: ANIMO_MAXIMO, segundos: 0 })
    expect(juntarAnimo(cheia, 3600)).toBe(cheia)
  })
  it('sem trabalho feito, devolve a mesma partida', () => {
    for (const nada of [0, -5, Number.NaN]) expect(juntarAnimo(vazia, nada)).toBe(vazia)
  })
  it('gastar conserva o tempo já juntado e nunca fica negativo', () => {
    expect(obterAnimo(gastarAnimo(com(3, 700), 1))).toEqual({ pontos: 2, segundos: 700 })
    expect(() => gastarAnimo(vazia, 1)).toThrow('Ânimo')
    expect([0, 3, 8].map(pontos => obterAnimoDaExpedicao(com(pontos)))).toEqual([0, 3, 4])
  })
  it('trabalho que parou no meio conta só os ciclos feitos', () => {
    expect(contarSegundosDeTrabalho({ acoesConcluidas: 3, segundosProcessados: 28_800 }, 10, false)).toBe(30)
    expect(contarSegundosDeTrabalho({ acoesConcluidas: 3, segundosProcessados: 34 }, 10, true)).toBe(34)
  })
})
