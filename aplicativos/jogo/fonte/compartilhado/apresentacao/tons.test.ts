import { describe, expect, it } from 'vitest'
import { obterTomDaChance, obterTomDaOcupacao, obterTomDaRaridade, obterTomDaVida, obterTomDoDesfecho, obterTomDoRegistro } from './tons'

const entrada = (parte: object) => ({ agente: 'jogador', tipo: 'basico', mensagem: '', ...parte }) as Parameters<typeof obterTomDoRegistro>[0]

describe('tons do texto', () => {
  it('separa dano sofrido, aviso, crítico e cura; o golpe comum fica neutro', () => {
    expect(obterTomDoRegistro(entrada({ agente: 'inimigo', dano: 8, critico: true }))).toBe('perigo')
    expect(obterTomDoRegistro(entrada({ agente: 'system', tipo: 'situacao', dano: 3 }))).toBe('perigo')
    expect(obterTomDoRegistro(entrada({ agente: 'inimigo', tipo: 'avisoDeAtaque' }))).toBe('atencao')
    expect(obterTomDoRegistro(entrada({ dano: 20, critico: true }))).toBe('atencao')
    expect(obterTomDoRegistro(entrada({ tipo: 'habilidade', mensagem: 'Sopro recupera 12 de Vida.' }))).toBe('ganho')
    expect(obterTomDoRegistro(entrada({ dano: 8 }))).toBeUndefined()
    expect(obterTomDoRegistro(entrada({ agente: 'inimigo', mensagem: 'Lobo erra.' }))).toBeUndefined()
  })
  it('só colore vida e espaço quando pedem decisão', () => {
    expect([100, 50, 25, 0].map(vida => obterTomDaVida(vida, 100))).toEqual([undefined, 'atencao', 'perigo', 'perigo'])
    expect([20, 21, 24].map(usados => obterTomDaOcupacao(usados, 24))).toEqual([undefined, 'atencao', 'perigo'])
  })
  it('traduz desfecho, chance e raridade', () => {
    expect(['vitoria', 'derrota', 'tempo-esgotado'].map(obterTomDoDesfecho)).toEqual(['ganho', 'perigo', 'atencao'])
    expect([0.82, 0.67, 0.52].map(obterTomDaChance)).toEqual(['ganho', 'atencao', 'perigo'])
    expect([undefined, 'comum', 'incomum', 'raro', 'epico', 'lendario', 'reliquia'].map(r => obterTomDaRaridade(r as 'raro')))
      .toEqual([undefined, undefined, 'ganho', 'raro', 'epico', 'lendario', 'lendario'])
  })
})
