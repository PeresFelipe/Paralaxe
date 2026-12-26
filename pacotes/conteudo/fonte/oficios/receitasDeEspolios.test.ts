/** Protege a ligação entre os caminhos e os ofícios: todo espólio tem uso, e fabricar com ele não vira atalho de moedas. */
import { describe, expect, it } from 'vitest'
import {
  DEFINICOES_DE_EQUIPAMENTO, EQUIPAMENTOS_DE_ESPOLIOS, ESPOLIOS_DOS_CAMINHOS, EQUIPAMENTOS_DOS_CAMINHOS, RECEITAS_DE_ESPOLIOS, RECEITAS_INICIAIS_DE_FABRICACAO,
  obterDefinicaoDeEquipamento, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem,
} from '../indice'

const venda = (saida: (typeof RECEITAS_DE_ESPOLIOS)[number]['saida']) => saida.tipo === 'item' ? obterPrecoDeVendaDoItem(saida.idDaDefinicao)! * saida.quantidade
  : saida.tipo === 'equipamento' ? obterPrecoDeVendaDoEquipamento(saida.idDaDefinicao)! : NaN

describe('receitas com espólios', () => {
  it('usam cada espólio em pelo menos duas receitas', () => {
    for (const { id } of ESPOLIOS_DOS_CAMINHOS) expect(RECEITAS_INICIAIS_DE_FABRICACAO.filter(({ ingredientes }) => ingredientes.some(item => item.idDaDefinicao === id)).length, id).toBeGreaterThanOrEqual(2)
  })
  it('têm IDs únicos e fazem toda peça da lista uma vez', () => {
    expect(new Set(RECEITAS_INICIAIS_DE_FABRICACAO.map(({ id }) => id)).size).toBe(RECEITAS_INICIAIS_DE_FABRICACAO.length)
    expect(new Set(DEFINICOES_DE_EQUIPAMENTO.map(({ id }) => id)).size).toBe(DEFINICOES_DE_EQUIPAMENTO.length)
    expect(RECEITAS_DE_ESPOLIOS.flatMap(({ saida }) => saida.tipo === 'equipamento' ? [saida.idDaDefinicao] : []).toSorted()).toEqual(EQUIPAMENTOS_DE_ESPOLIOS.map(({ id }) => id).toSorted())
  })
  it('vendem pelo valor dos materiais mais o trabalho, a 90 moedas por hora', () => {
    for (const { id, saida, ingredientes, segundosPorAcao } of RECEITAS_DE_ESPOLIOS) {
      const custo = ingredientes.reduce((soma, item) => soma + obterPrecoDeVendaDoItem(item.idDaDefinicao)! * item.quantidade, 0)
      expect(venda(saida), id).toBeGreaterThan(0)
      expect(venda(saida) - custo, id).toBeLessThanOrEqual(segundosPorAcao / 40 + 1e-9)
    }
  })
  it('as peças raras dos chefes continuam melhores que as fabricadas do mesmo nível', () => {
    const soma = (id: string) => Object.values(obterDefinicaoDeEquipamento(id)?.bonusDeRecursos ?? {}).reduce((total, valor) => total + valor, 0)
    expect(EQUIPAMENTOS_DOS_CAMINHOS.map(({ id }) => id)).toContain('caminho.anel-de-brasa')
    expect(soma('caminho.anel-de-brasa')).toBeGreaterThan(soma('espolio.anel-de-rubi'))
  })
})
