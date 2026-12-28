import { describe, expect, it } from 'vitest'
import { ANIMO_MAXIMO, obterAnimo } from './animo'
import { criarProgressoInicialDasProfissoes } from './ocioso'
import type { PartidaLocal } from '../personagem/personagem'
import { MINUTOS_DE_VIDA_REAL_POR_DIA, obterDiaLocal, obterMinutosRestantes, obterXpDaVidaReal, registrarSono, registrarVidaReal } from './vidaReal'

const nova = { personagem: { xp: 0 }, profissoes: criarProgressoInicialDasProfissoes(), masmorra: { expedicaoAtiva: null } } as unknown as PartidaLocal
const [hoje, ontem, amanha, agora] = ['2026-12-25', '2026-12-24', '2026-12-26', '2026-12-25T12:00:00.000Z']

describe('Vida Real', () => {
  it('credita o ofício e um quarto para o herói, como o trabalho faz', () => {
    const depois = registrarVidaReal(nova, 'lenhador', 10, hoje, agora)
    expect(obterXpDaVidaReal('lenhador', 10)).toBe(600)
    expect(depois.personagem.xp).toBe(150)
    expect(depois.profissoes.lenhador.nivel).toBeGreaterThan(1)
    expect(depois.profissoes.mineracao).toEqual(nova.profissoes.mineracao)
  })
  it('para o herói, só ele ganha', () => {
    const depois = registrarVidaReal(nova, 'heroi', 20, hoje, agora)
    expect([depois.personagem.xp, depois.profissoes]).toEqual([600, nova.profissoes])
  })
  it('soma as atividades do dia e credita só o que cabe', () => {
    const depois = registrarVidaReal(registrarVidaReal(nova, 'heroi', 20, hoje, agora), 'heroi', 40, hoje, agora)
    expect(depois.personagem.xp).toBe(obterXpDaVidaReal('heroi', MINUTOS_DE_VIDA_REAL_POR_DIA))
    expect(obterMinutosRestantes(depois, hoje)).toBe(0)
    expect(() => registrarVidaReal(depois, 'pesca', 10, hoje, agora)).toThrow('por hoje')
  })
  it('renova no dia seguinte, mas não voltando o relógio', () => {
    const cheia = registrarVidaReal(nova, 'heroi', 40, hoje, agora)
    expect(obterMinutosRestantes(cheia, amanha)).toBe(MINUTOS_DE_VIDA_REAL_POR_DIA)
    expect(obterMinutosRestantes(cheia, ontem)).toBe(0)
  })
  it('dormir bem dá Ânimo uma vez por dia e não gasta com o Ânimo cheio', () => {
    const descansada = registrarSono(nova, hoje, agora)
    expect(obterAnimo(descansada).pontos).toBe(2)
    expect(obterMinutosRestantes(descansada, hoje)).toBe(MINUTOS_DE_VIDA_REAL_POR_DIA)
    expect(() => registrarSono(descansada, hoje, agora)).toThrow('de hoje')
    expect(obterAnimo(registrarSono(descansada, amanha, agora)).pontos).toBe(4)
    expect(() => registrarSono({ ...nova, animo: { pontos: ANIMO_MAXIMO, segundos: 0 } }, hoje, agora)).toThrow('cheio')
  })
  it('recusa tempo impossível, destino desconhecido e expedição em curso', () => {
    for (const minutos of [0, -10, 1.5, Number.NaN]) expect(() => registrarVidaReal(nova, 'heroi', minutos, hoje, agora)).toThrow('quanto tempo')
    expect(() => registrarVidaReal(nova, 'soneca' as 'heroi', 10, hoje, agora)).toThrow('para onde')
    const emRisco = { ...nova, masmorra: { expedicaoAtiva: {} } } as unknown as PartidaLocal
    expect(() => registrarVidaReal(emRisco, 'heroi', 10, hoje, agora)).toThrow('expedição')
    expect(() => registrarSono(emRisco, hoje, agora)).toThrow('expedição')
  })
  it('não grava o que a pessoa fez', () => {
    expect(Object.keys(registrarVidaReal(nova, 'pesca', 10, hoje, agora).vidaReal!).sort()).toEqual(['animoRecebido', 'dia', 'minutos'])
  })
  it('usa o dia do relógio da pessoa', () => {
    expect(obterDiaLocal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
