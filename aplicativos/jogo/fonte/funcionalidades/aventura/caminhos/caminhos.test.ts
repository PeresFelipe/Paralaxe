/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CAMINHOS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { obterDesenhoDaCriatura } from './criaturas'
import { escolherCriatura, listarSaque, obterCaminhoAtual } from './escolhas'
import { FOLHA_DOS_OBJETOS, OBJETOS, obterCenario } from './lugares'
import { obterEsperaEntreLutas, SESSAO_VAZIA, somarNaSessao } from './sessao'

const publico = (caminho: string) => new URL(`../../../../publico${caminho}`, import.meta.url)
/** Largura e altura ficam no cabeçalho de todo PNG. */
const medir = (caminho: string) => { const dados = readFileSync(publico(caminho)); return [dados.readUInt32BE(16), dados.readUInt32BE(20)] as const }
const partida = (vitoriasPorInimigo: Record<string, number> = {}, loboDerrotado = false): PartidaLocal => {
  const nova = criarPartidaLocal({ idDaPartida: 'caminhos', criadoEm: '2026-12-24T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
  return { ...nova, combate: { ...nova.combate, loboDerrotado, vitoriasPorInimigo } }
}

describe('arte dos caminhos', () => {
  it('cada criatura tem uma folha com todos os quadros usados', () => {
    for (const id of CAMINHOS.flatMap(caminho => [...caminho.idsDosInimigos])) {
      const desenho = obterDesenhoDaCriatura(id)
      const [largura, altura] = medir(desenho.arquivo)
      const maior = Math.max(...desenho.parado, ...desenho.andar, ...desenho.golpe, ...desenho.queda, desenho.preparo, desenho.dano)
      expect(altura, id).toBe(desenho.altura)
      expect(largura, id).toBeGreaterThanOrEqual((maior + 1) * desenho.largura)
    }
  })
  it('cada lugar tem fundo, e a folha tem uma linha por objeto', () => {
    for (const { id } of CAMINHOS) {
      const { fundo, objetos } = obterCenario(id)
      expect(existsSync(publico(fundo)), fundo).toBe(true)
      expect(objetos.length).toBeGreaterThan(3)
    }
    expect(medir(FOLHA_DOS_OBJETOS)).toEqual([128, Object.keys(OBJETOS).length * 32])
  })
})

describe('escolhas da tela', () => {
  it('começa pelo lobo, depois mostra quem falta vencer e por fim o chefe', () => {
    const estrada = CAMINHOS.find(({ id }) => id === 'estrada')!
    expect(escolherCriatura(partida(), estrada)).toBe('inimigo.estrada-lobo')
    expect(escolherCriatura(partida({}, true), estrada)).toBe('inimigo.galinha')
    const todas = Object.fromEntries(estrada.idsDosInimigos.map(id => [id, 1]))
    expect(escolherCriatura(partida(todas, true), estrada)).toBe('inimigo.estrada-lobo')
  })
  it('destaca o lugar aberto cujo chefe ainda está de pé', () => {
    expect(obterCaminhoAtual(partida())?.id).toBe('estrada')
    expect(obterCaminhoAtual(partida({}, true))?.id).toBe('bosque')
    expect(obterCaminhoAtual(partida({ 'inimigo.rei-gosma': 1, 'inimigo.rei-esquecido': 1, 'inimigo.dragao': 1 }, true))).toBeNull()
  })
  it('diz em quantas vitórias a peça sai, só para quem ainda não tem', () => {
    const ver = (vitorias: number) => listarSaque('inimigo.cavaleiro', 0, partida({ 'inimigo.cavaleiro': vitorias }, true)).map(({ garantia }) => garantia).filter(Boolean)
    expect([ver(0), ver(99)]).toEqual([['Certeza em até 100 vitórias'], ['Certeza na próxima vitória']])
  })
  it('todo saque tem nome, ícone e chance maior que zero', () => {
    for (const id of CAMINHOS.flatMap(caminho => [...caminho.idsDosInimigos])) for (const linha of listarSaque(id)) {
      expect(linha.icone, `${id} ${linha.id}`).toBeDefined()
      expect(linha.nome).not.toMatch(/^Item|^Equipamento$/)
      expect(linha.chance).not.toBe('0%')
    }
  })
})

describe('sequência de lutas', () => {
  it('soma prêmios e junta itens iguais sem alterar a conta anterior', () => {
    const pena = { idDaDefinicao: 'item.espolio.pena', quantidade: 1, equipamento: false }
    const uma = somarNaSessao(SESSAO_VAZIA, { xp: 2, moedas: 3, itens: [pena], noBanco: [], deixados: [], usouAnimo: false }, true)
    const duas = somarNaSessao(uma, { xp: 2, moedas: 0, itens: [pena], noBanco: [pena], deixados: [pena], usouAnimo: true }, true)
    expect(duas).toMatchObject({ vitorias: 2, xp: 4, moedas: 3, itens: [{ quantidade: 2 }], noBanco: [{ quantidade: 1 }], deixados: [{ quantidade: 1 }], dobrados: 1 })
    expect(uma.itens[0]!.quantidade).toBe(1)
    expect(somarNaSessao(duas, { xp: 0, moedas: -5, itens: [], noBanco: [], deixados: [], usouAnimo: false }, false)).toMatchObject({ vitorias: 2, moedas: -2 })
  })
  it('pular a luta não rende mais que assistir em velocidade 2', () => {
    expect(obterEsperaEntreLutas(30, 2)).toBe(13)
    expect(obterEsperaEntreLutas(30, 17)).toBe(0)
  })
})
