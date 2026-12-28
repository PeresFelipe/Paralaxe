import { statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { HABILIDADES_DE_COMBATE, INIMIGOS } from '@paralaxe/conteudo'
import type { DefinicaoDeHabilidadeDeCombate, DefinicaoDeInimigo, EntradaDoRegistroDeCombate } from '@paralaxe/dominio'
import { MAGIAS, obterMagia } from './magias'

const golpe = (mensagem: string, resto: Partial<EntradaDoRegistroDeCombate> = {}): EntradaDoRegistroDeCombate => ({ instanteEmSegundos: 1, agente: 'jogador', tipo: 'habilidade', dano: 9, mensagem, ...resto })

describe('magias das lutas', () => {
  it('cada técnica mágica tem o seu desenho, e as físicas não ganham nenhum', () => {
    const tecnicas: readonly DefinicaoDeHabilidadeDeCombate[] = HABILIDADES_DE_COMBATE
    for (const { nome, dano } of tecnicas) {
      const esperada = dano && dano.tipoDeDano && dano.tipoDeDano in MAGIAS ? dano.tipoDeDano : null
      expect(obterMagia(golpe(`${nome} causa 9 de dano.`)), nome).toBe(esperada)
    }
    expect(obterMagia(golpe('Lança de Fogo causa 9 de dano.'))).toBe('fogo')
    expect(obterMagia(golpe('Golpe de Força causa 9 de dano.'))).toBeNull()
  })
  it('golpe que erra e ataque básico não acendem magia', () => {
    const semDano = golpe('Lança de Fogo erra.')
    delete semDano.dano
    expect(obterMagia(semDano)).toBeNull()
    expect(obterMagia(golpe('Ataque básico causa 9 de dano.', { tipo: 'basico' }))).toBeNull()
  })
  it('a magia do inimigo segue a habilidade que ele usou', () => {
    const inimigos: readonly DefinicaoDeInimigo[] = INIMIGOS
    const magos = inimigos.flatMap(({ nome, tipoDeDanoBasico, habilidades }) => habilidades.map(habilidade => ({ inimigo: nome, nome: habilidade.nome, tipoDeDano: habilidade.tipoDeDano ?? tipoDeDanoBasico }))).filter(({ tipoDeDano }) => tipoDeDano in MAGIAS)
    expect(magos.length).toBeGreaterThan(0)
    for (const { inimigo, nome, tipoDeDano } of magos) expect(obterMagia(golpe(`${inimigo} usa ${nome} e causa 9 de dano.`, { agente: 'inimigo' })), `${inimigo}: ${nome}`).toBe(tipoDeDano)
  })
  it('todo desenho tem arquivo leve', () => {
    for (const { arquivo } of Object.values(MAGIAS)) expect(statSync(`publico${arquivo}`).size, arquivo).toBeLessThan(10_000)
  })
})
