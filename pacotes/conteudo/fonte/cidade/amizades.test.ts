/** A amizade só cresce, conta cada pedido uma vez e entrega cada presente uma única vez. */
import { describe, expect, it } from 'vitest'
import { calcularMoedasDoPedido, criarPartidaLocal, entregarPedido, MODOS_DOS_PEDIDOS, NIVEIS_DA_AMIZADE, NIVEL_MAXIMO_DA_AMIZADE, type ModoDoPedido, type PartidaLocal } from '@paralaxe/dominio'
import { atualizarAmizades, atualizarQuadroDePedidos, CLASSES_DE_PERSONAGEM, consultarAmizade, contarPontosDaAmizade, FALAS_DA_AMIZADE, obterFalaDoMorador, PRESENTES_INICIAIS } from '../indice'

const agora = '2026-12-26T12:00:00.000Z'
const base = criarPartidaLocal({ idDaPartida: 'amizade', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const comQuadro = atualizarAmizades(atualizarQuadroDePedidos({ ...base, combate: { ...base.combate, loboDerrotado: true } }))
const comPedidos = (modo: ModoDoPedido, pedidos: number, partida: PartidaLocal = comQuadro): PartidaLocal =>
  atualizarAmizades({ ...partida, amizades: { ...partida.amizades, [modo]: { pedidos, nivel: partida.amizades?.[modo]?.nivel ?? 0 } } })

describe('amizade com os moradores', () => {
  it('não existe antes do quadro e começa do zero em partida nova', () => {
    expect(atualizarAmizades(base)).toBe(base)
    expect(comQuadro.amizades).toEqual({})
    expect(atualizarAmizades(comQuadro)).toBe(comQuadro)
  })
  it('entregar um pedido conta uma vez para quem pediu', () => {
    const pedido = comQuadro.pedidos!.pedidos.find(({ modo }) => modo === 'comida')!
    const pronta: PartidaLocal = { ...comQuadro, personagem: { ...comQuadro.personagem, inventario: [{ idDaDefinicao: pedido.alvo, quantidade: pedido.quantidade }] } }
    const entregue = atualizarAmizades(entregarPedido(pronta, 'comida', agora))
    expect(entregue.amizades).toEqual({ comida: { pedidos: 1, nivel: 0 } })
    expect(entregue.personagem.ouro - pronta.personagem.ouro).toBe(pedido.moedas)
  })
  it('cada nível paga seu presente uma única vez, mesmo subindo vários de uma vez', () => {
    const passoAPasso = NIVEIS_DA_AMIZADE.reduce((partida, { pontos }) => comPedidos('luta', pontos, partida), comQuadro)
    const deUmaVez = comPedidos('luta', 30)
    for (const partida of [passoAPasso, deUmaVez]) {
      expect(partida.amizades!.luta!.nivel).toBe(NIVEL_MAXIMO_DA_AMIZADE)
      expect(partida.personagem.ouro - comQuadro.personagem.ouro).toBe(20)
      expect(partida.cartas.pacotesDisponiveis - comQuadro.cartas.pacotesDisponiveis).toBe(2)
      expect(partida.cartas.pacotesEscolhidos).toEqual({ oficio: 0, luta: 2 })
      expect(atualizarAmizades(partida)).toBe(partida)
    }
  })
  it('amigos pagam até um quinto a mais, e o valor pago fica no pedido', () => {
    const pagar = (pedidos: number) => calcularMoedasDoPedido(comPedidos('luta', pedidos), { modo: 'luta', moedas: 20 })
    expect([0, 4, 5, 18, 30].map(pagar)).toEqual([20, 20, 22, 24, 24])
  })
  it('capítulos da história valem dois pontos, também em partidas antigas', () => {
    const lida: PartidaLocal = { ...comQuadro, missoes: { 'missao.maeve': { concluidos: 3, respostas: ['a', 'b', 'c'], base: 0 } } }
    expect(contarPontosDaAmizade(lida, 'comida')).toBe(6)
    expect(consultarAmizade(atualizarAmizades(lida), 'comida').atual.nome).toBe('Boa vizinhança')
  })
  it('quem já fechava quadros começa com a parte de cada morador', () => {
    const { amizades: _, ...semAmizades } = comQuadro
    const antiga = atualizarAmizades({ ...semAmizades, pedidos: { ...comQuadro.pedidos!, quadrosFechados: 14 } })
    for (const modo of MODOS_DOS_PEDIDOS) expect(antiga.amizades![modo]).toEqual({ pedidos: 6, nivel: 2 })
  })
  it('cada nível tem a sua fala, sem repetir', () => {
    const falas = Object.values(FALAS_DA_AMIZADE).flat()
    expect(new Set(falas).size).toBe(MODOS_DOS_PEDIDOS.length * NIVEL_MAXIMO_DA_AMIZADE)
    expect(obterFalaDoMorador(comPedidos('luta', 2), 'luta')).toBe(FALAS_DA_AMIZADE.luta[0])
  })
})
