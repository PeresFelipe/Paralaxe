/** @file Testes que inventam partidas ao acaso: o que foi guardado tem de voltar igual, e arquivo estragado nunca entra. */
import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { lerBackupDePartidas, serializarBackupDePartidas } from './backupDePartidas'
import { gravarFormatoLegado, lerFormatoLegado } from './formatoLegado'
import { validarIntegridadeDaPartida } from './validarIntegridadeDaPartida'

const AGORA = '2026-12-27T00:00:00.000Z'
const inicial = (nome: string, id: string) => criarPartidaLocal({
  idDaPartida: id, criadoEm: AGORA, versaoDoConteudo: 'teste', nomeDoPersonagem: nome,
  classeDoPersonagem: { id: 'errante', nome: 'Errante', resumo: '', atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 }, equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca' }, idDaHabilidadeInicial: 'habilidade.abertura' },
  presente: { id: 'nenhum', nome: 'Nenhum', resumo: '', concessoes: [] },
})

const pilhas = fc.uniqueArray(fc.record({ idDaDefinicao: fc.constantFrom('material.cloch', 'material.luar', 'consumivel.caldo', 'item.chave.enferrujada'), quantidade: fc.integer({ min: 1, max: 99 }) }), { selector: pilha => pilha.idDaDefinicao, maxLength: 4 })
/** Nome livre, com acento, emoji e até palavras que o formato antigo usa por dentro. */
const nomes = fc.oneof(fc.string({ unit: 'grapheme', minLength: 1, maxLength: 24 }), fc.constantFrom('equipment', 'level', 'gold', 'Órla', '__proto__')).map(nome => nome.slice(0, 24)).filter(nome => nome.trim().length > 0 && !/\p{Surrogate}/u.test(nome))
const partidas = fc.record({ nome: nomes, ouro: fc.nat({ max: 1_000_000 }), bolsa: pilhas, banco: pilhas, lobos: fc.integer({ min: 1, max: 9_999 }) })
  .map(({ nome, ouro, bolsa, banco, lobos }): PartidaLocal => {
    const partida = inicial(nome, 'propriedades')
    partida.personagem.ouro = ouro
    partida.personagem.inventario = bolsa
    partida.personagem.banco.inventario = banco
    partida.combate.vitoriasPorInimigo = { 'inimigo.estrada-lobo': lobos }
    return partida
  })

describe('salvamento em qualquer situação', () => {
  it('a partida gravada volta exatamente igual', async () => {
    await fc.assert(fc.property(partidas, partida => {
      const lida = lerFormatoLegado(structuredClone(gravarFormatoLegado(partida)))
      expect(lida).toEqual(partida)
      expect(() => validarIntegridadeDaPartida(lida)).not.toThrow()
    }), { numRuns: 200 })
  })

  it('o arquivo de cópia volta com todos os personagens', async () => {
    await fc.assert(fc.property(fc.array(partidas, { minLength: 1, maxLength: 4 }), lista => {
      const distintas = lista.map((partida, indice) => ({ ...partida, idDaPartida: `propriedades-${indice}` }))
      expect(lerBackupDePartidas(serializarBackupDePartidas(distintas, AGORA))).toEqual(distintas)
    }), { numRuns: 100 })
  })

  it('um arquivo cortado no meio ou qualquer outro texto é recusado', async () => {
    const conteudo = serializarBackupDePartidas([inicial('Aedan', 'propriedades')], AGORA)
    await fc.assert(fc.property(fc.nat({ max: conteudo.trimEnd().length - 1 }), corte => { expect(() => lerBackupDePartidas(conteudo.slice(0, corte))).toThrow() }), { numRuns: 200 })
    await fc.assert(fc.property(fc.oneof(fc.string(), fc.json()), texto => { expect(() => lerBackupDePartidas(texto)).toThrow() }), { numRuns: 200 })
  })
})
