/**
 * @file Testes que inventam centenas de situações ao acaso: bolsa quase cheia, banco lotado, muito e pouco item.
 * Conferem o que nunca pode acontecer com os itens do jogador, em vez de um exemplo por vez. Uma falha mostra
 * o menor caso que a provoca e a semente para repeti-lo.
 */
import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import type { InstanciaDeEquipamento } from '../personagem/equipamento'
import { criarPartidaLocal, type PartidaLocal, type PilhaDoInventario } from '../personagem/personagem'
import {
  depositarEquipamentoNoBanco, depositarPilhaDoInventarioNoBanco, LIMITE_DE_ESPACOS_DO_BANCO_V01, LIMITE_DE_ESPACOS_DO_INVENTARIO_V01,
  obterPilhaLimite, obterUsoDeEspacosDoBanco, obterUsoDeEspacosDoInventario, retirarEquipamentoDoBanco, retirarPilhaDoBancoParaInventario,
} from './armazenamento'
import { calcularValorDeVenda, venderPilhaNoMercado } from './economia'
import { entregarItens, type ItemParaEntregar } from './entregaDeItens'

const AGORA = '2026-12-27T00:00:00.000Z'
const IDS = ['material.cloch', 'material.luar', 'item.comida.caldo', 'item.consumivel.pocao']

const inicial = criarPartidaLocal({
  idDaPartida: 'propriedades', criadoEm: AGORA, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
  classeDoPersonagem: { id: 'errante', nome: 'Errante', resumo: '', atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 }, equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca' }, idDaHabilidadeInicial: 'habilidade.abertura' },
  presente: { id: 'nenhum', nome: 'Nenhum', resumo: '', concessoes: [] },
})

/** Uma pilha por item, respeitando o limite de cada tipo. */
const pilhas = fc.uniqueArray(fc.constantFrom(...IDS), { maxLength: IDS.length }).chain(ids => fc.tuple(...ids.map(id =>
  fc.integer({ min: 1, max: obterPilhaLimite(id) }).map((quantidade): PilhaDoInventario => ({ idDaDefinicao: id, quantidade })))))
const pecas = (quantas: number, inicio: number) => Array.from({ length: quantas }, (_, indice): InstanciaDeEquipamento => ({ idDaInstancia: `eq-${inicio + indice}`, idDaDefinicao: 'arma.viagem-lanca', nivelDeReforco: 0 }))

/** Bolsa e banco com qualquer ocupação possível, da vazia à lotada. */
const partidas = fc.record({
  bolsa: pilhas, banco: pilhas,
  naBolsa: fc.integer({ min: 0, max: LIMITE_DE_ESPACOS_DO_INVENTARIO_V01 }), noBanco: fc.integer({ min: 0, max: LIMITE_DE_ESPACOS_DO_BANCO_V01 }),
}).map(({ bolsa, banco, naBolsa, noBanco }): PartidaLocal => ({
  ...inicial,
  personagem: {
    ...inicial.personagem, inventario: bolsa, proximaSequenciaDeEquipamento: 1000,
    itensDeEquipamento: [...inicial.personagem.itensDeEquipamento, ...pecas(Math.min(naBolsa, LIMITE_DE_ESPACOS_DO_INVENTARIO_V01 - bolsa.length), 100)],
    banco: { ...inicial.personagem.banco, inventario: banco, itensDeEquipamento: pecas(Math.min(noBanco, LIMITE_DE_ESPACOS_DO_BANCO_V01 - banco.length), 500) },
  },
}))
const entregas: fc.Arbitrary<ItemParaEntregar[]> = fc.array(fc.oneof(
  fc.record({ idDaDefinicao: fc.constantFrom(...IDS), quantidade: fc.integer({ min: 1, max: 12_000 }), equipamento: fc.constant(false) }),
  fc.constant({ idDaDefinicao: 'arma.viagem-lanca', quantidade: 1, equipamento: true }),
), { maxLength: 30 })

type Contagem = Record<string, number>
const somar = (itens: readonly { idDaDefinicao: string; quantidade: number }[]) => itens.reduce<Contagem>((soma, item) => ({ ...soma, [item.idDaDefinicao]: (soma[item.idDaDefinicao] ?? 0) + item.quantidade }), {})
/** Tudo o que o personagem tem, na bolsa e no banco. */
const contar = ({ personagem }: PartidaLocal) => somar([
  ...personagem.inventario, ...personagem.banco.inventario,
  ...[...personagem.itensDeEquipamento, ...personagem.banco.itensDeEquipamento].map(({ idDaDefinicao }) => ({ idDaDefinicao, quantidade: 1 })),
])
function conferirSemRepetidos({ personagem }: PartidaLocal) {
  const instancias = [...personagem.itensDeEquipamento, ...personagem.banco.itensDeEquipamento].map(peca => peca.idDaInstancia)
  expect(new Set(instancias).size).toBe(instancias.length)
  for (const lugar of [personagem.inventario, personagem.banco.inventario]) {
    expect(new Set(lugar.map(pilha => pilha.idDaDefinicao)).size).toBe(lugar.length)
    expect(lugar.every(pilha => Number.isSafeInteger(pilha.quantidade) && pilha.quantidade > 0)).toBe(true)
  }
}
function conferirLimites(partida: PartidaLocal) {
  expect(obterUsoDeEspacosDoInventario(partida)).toBeLessThanOrEqual(LIMITE_DE_ESPACOS_DO_INVENTARIO_V01)
  expect(obterUsoDeEspacosDoBanco(partida)).toBeLessThanOrEqual(LIMITE_DE_ESPACOS_DO_BANCO_V01)
  for (const pilha of [...partida.personagem.inventario, ...partida.personagem.banco.inventario]) expect(pilha.quantidade).toBeLessThanOrEqual(obterPilhaLimite(pilha.idDaDefinicao))
}

describe('itens do jogador em qualquer situação', () => {
  it('a entrega nunca perde, repete nem inventa item, e respeita os espaços', async () => {
    await fc.assert(fc.property(partidas, entregas, (partida, itens) => {
      const { partida: depois, recebidos, noBanco, deixados } = entregarItens(partida, itens)
      expect(somar([...recebidos, ...deixados])).toEqual(somar(itens))
      expect(contar(depois)).toEqual(somar([...Object.entries(contar(partida)).map(([idDaDefinicao, quantidade]) => ({ idDaDefinicao, quantidade })), ...recebidos]))
      for (const [id, quantidade] of Object.entries(somar(noBanco))) expect(quantidade).toBeLessThanOrEqual(somar(recebidos)[id] ?? 0)
      conferirSemRepetidos(depois)
      conferirLimites(depois)
    }), { numRuns: 300 })
  })

  it('o prêmio que não pode se perder chega inteiro mesmo com tudo lotado', async () => {
    await fc.assert(fc.property(partidas, entregas, (partida, itens) => {
      const { partida: depois, recebidos, deixados } = entregarItens(partida, itens, { guardarTudo: true })
      expect(deixados).toEqual([])
      expect(somar(recebidos)).toEqual(somar(itens))
      conferirSemRepetidos(depois)
    }), { numRuns: 300 })
  })

  it('guardar e retirar do banco conserva tudo, e a recusa não muda nada', async () => {
    const passos = fc.array(fc.record({ guardar: fc.boolean(), peca: fc.boolean(), qual: fc.nat({ max: 200 }), quantidade: fc.integer({ min: 1, max: 9_999 }) }), { minLength: 1, maxLength: 25 })
    await fc.assert(fc.property(partidas, passos, (partida, acoes) => {
      const antes = contar(partida)
      let atual = partida
      for (const { guardar, peca, qual, quantidade } of acoes) {
        const origem = guardar ? atual.personagem : atual.personagem.banco
        const lista = peca ? origem.itensDeEquipamento.map(item => item.idDaInstancia) : origem.inventario.map(item => item.idDaDefinicao)
        const id = lista[qual % Math.max(1, lista.length)]
        if (!id) continue
        const copia = JSON.stringify(atual)
        try {
          if (peca) atual = guardar ? depositarEquipamentoNoBanco(atual, id, AGORA) : retirarEquipamentoDoBanco(atual, id, AGORA)
          else atual = guardar ? depositarPilhaDoInventarioNoBanco(atual, id, quantidade, AGORA) : retirarPilhaDoBancoParaInventario(atual, id, quantidade, AGORA)
        } catch { expect(JSON.stringify(atual)).toBe(copia) }
        conferirLimites(atual)
      }
      expect(contar(atual)).toEqual(antes)
      conferirSemRepetidos(atual)
    }), { numRuns: 200 })
  })

  it('vender em partes nunca paga mais que vender tudo de uma vez', async () => {
    const precos = fc.constantFrom(0.1, 0.25, 0.5, 1, 3, 12.5)
    await fc.assert(fc.property(precos, fc.integer({ min: 1, max: 5_000 }), fc.integer({ min: 1, max: 5_000 }), (preco, primeira, segunda) => {
      const total = calcularValorDeVenda(inicial, preco, primeira + segunda)
      expect(calcularValorDeVenda(inicial, preco, primeira) + calcularValorDeVenda(inicial, preco, segunda)).toBeLessThanOrEqual(total)
      const partida = { ...inicial, personagem: { ...inicial.personagem, inventario: [{ idDaDefinicao: 'material.cloch', quantidade: primeira + segunda }] } }
      fc.pre(calcularValorDeVenda(inicial, preco, primeira) > 0)
      const depois = venderPilhaNoMercado(partida, 'material.cloch', primeira, preco, AGORA)
      expect(depois.personagem.ouro - partida.personagem.ouro).toBe(calcularValorDeVenda(inicial, preco, primeira))
      expect(depois.personagem.inventario).toEqual([{ idDaDefinicao: 'material.cloch', quantidade: segunda }])
    }), { numRuns: 300 })
  })
})
