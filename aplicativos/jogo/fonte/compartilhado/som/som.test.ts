import { existsSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, type EntradaDoRegistroDeCombate, type PartidaLocal } from '@paralaxe/dominio'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { GANHO_DO_VOLUME, lerVolume, VOLUMES } from './preferenciasDeSom'
import { EFEITOS, MUSICAS, obterSomDaMudanca, obterSomDoAcontecimento, obterSomDoBotao } from './sons'
import { definirMusicaDoLugar, liberarSom, tocar, tocarMusica } from './tocador'

const partida = criarPartidaLocal({ idDaPartida: 'som', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const entrada = (resto: Partial<EntradaDoRegistroDeCombate>) => ({ instanteEmSegundos: 1, agente: 'jogador', tipo: 'basico', mensagem: '', ...resto }) as EntradaDoRegistroDeCombate
const comMoedas = (ouro: number): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem, ouro } })

describe('som', () => {
  it('todo efeito e toda música têm arquivo, e nenhum pesa demais', () => {
    for (const efeito of EFEITOS) expect(statSync(`publico/sons/efeitos/${efeito}.mp3`).size, efeito).toBeLessThan(60_000)
    for (const musica of MUSICAS) {
      expect(existsSync(`publico/sons/musicas/${musica}.mp3`), musica).toBe(true)
      expect(statSync(`publico/sons/musicas/${musica}.mp3`).size, musica).toBeLessThan(2_500_000)
    }
  })
  it('cada golpe soa conforme quem bateu e se acertou', () => {
    expect(obterSomDoAcontecimento(entrada({ dano: 5 }))).toBe('golpe')
    expect(obterSomDoAcontecimento(entrada({ dano: 9, critico: true }))).toBe('critico')
    expect(obterSomDoAcontecimento(entrada({ mensagem: 'Teste erra.' }))).toBe('errou')
    expect(obterSomDoAcontecimento(entrada({ agente: 'inimigo', dano: 3 }))).toBe('sofrido')
    expect(obterSomDoAcontecimento(entrada({ agente: 'inimigo', tipo: 'avisoDeAtaque' }))).toBe('aviso')
    expect(obterSomDoAcontecimento(entrada({ tipo: 'guarda', mensagem: 'Guarda perfeita' }))).toBe('guarda')
    expect(obterSomDoAcontecimento(entrada({ tipo: 'resultado' }))).toBeNull()
  })
  it('nível vence moeda, gastar é silencioso e trocar de personagem também', () => {
    const [pobre, rico] = [comMoedas(1), comMoedas(9)]
    expect(obterSomDaMudanca(pobre, rico)).toBe('moeda')
    expect(obterSomDaMudanca(rico, pobre)).toBeNull()
    expect(obterSomDaMudanca(pobre, { ...rico, personagem: { ...rico.personagem, nivel: 2 } })).toBe('nivel')
    expect(obterSomDaMudanca(pobre, { ...rico, idDaPartida: 'outro' })).toBeNull()
    expect(obterSomDoBotao('primary')).toBe('confirmar')
    expect(obterSomDoBotao(undefined)).toBe('toque')
  })
  it('valor desconhecido volta ao médio, e desligado é silêncio de verdade', () => {
    expect(lerVolume('musica', { getItem: () => 'estranho' })).toBe('medio')
    expect(lerVolume('musica', { getItem: () => 'desligado' })).toBe('desligado')
    expect(VOLUMES.filter(volume => GANHO_DO_VOLUME[volume] === 0)).toEqual(['desligado'])
  })
  it('sem suporte a som no aparelho, nada falha', () => {
    expect(() => { liberarSom(); tocar('golpe'); tocarMusica('vila'); definirMusicaDoLugar('taverna'); definirMusicaDoLugar(null); tocarMusica(null) }).not.toThrow()
  })
})
