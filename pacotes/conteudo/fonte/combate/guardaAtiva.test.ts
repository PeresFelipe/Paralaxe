/** Guarda e consumíveis decididos durante a luta, com o conteúdo real de Dún Liath. */
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, simularCombate, GUARDA_ATIVA, type IntervencaoDeCombate } from '@paralaxe/dominio'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivelDeCombate } from '../indice'

const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate }
const partida = criarPartidaLocal({ idDaPartida: 'guarda', criadoEm: '2026-12-22T12:00:00.000Z', versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Ailith', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const lutar = (semente: number, intervencoes: IntervencaoDeCombate[] = [], inimigo = 'inimigo.tromghiallach') =>
  simularCombate(partida, catalogo, inimigo, semente, 180, undefined, undefined, intervencoes)
const golpe = (semente: number) => lutar(semente).registro.find(e => e.agente === 'inimigo' && e.dano)!

describe('guarda ativa', () => {
  it('preserva tudo o que ocorreu antes da decisão', () => {
    for (let semente = 1; semente <= 60; semente++) {
      const base = lutar(semente)
      const instante = base.duracaoEmSegundos * 0.6
      const nova = lutar(semente, [{ instanteEmSegundos: instante, tipo: 'guarda' }])
      const antes = (r: typeof base) => r.registro.filter(e => e.instanteEmSegundos < instante).map(({ mensagem, instanteEmSegundos }) => ({ mensagem, instanteEmSegundos }))
      expect(antes(nova)).toEqual(antes(base))
    }
  })

  it('reduz o golpe, mais ainda no tempo certo, e consome Fôlego e recarga', () => {
    const alvo = golpe(7)
    const com = (antes: number) => lutar(7, [{ instanteEmSegundos: alvo.instanteEmSegundos - antes, tipo: 'guarda' }])
    const dano = (antes: number) => com(antes).registro.find(e => e.agente === 'inimigo' && e.dano)!.dano!
    expect(dano(0.9)).toBeLessThan(alvo.dano!)
    expect(dano(0.2)).toBeLessThan(dano(0.9))
    expect(com(0.2).registro.some(e => e.mensagem.startsWith('Guarda perfeita'))).toBe(true)
    const repetida = lutar(7, [0.1, 0.5, 1].map(instanteEmSegundos => ({ instanteEmSegundos, tipo: 'guarda' as const })))
    expect(repetida.registro.filter(e => e.mensagem === 'Você ergue a guarda.' && e.instanteEmSegundos < GUARDA_ATIVA.recargaEmSegundos)).toHaveLength(1)
  })

  it('toda entrada traz a fotografia dos recursos e a última coincide com o resultado', () => {
    const r = lutar(3)
    expect(r.registro.every(e => e.estado)).toBe(true)
    expect(r.registro.at(-1)!.estado!.vidaDoInimigo).toBe(r.vidaDoInimigo)
    expect(r.registro.at(-1)!.estado!.vida).toBeCloseTo(r.jogador.vida, 2)
  })
})
