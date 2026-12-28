import { describe, expect, it } from 'vitest'
import { criarSaidaDaConta } from './saidaDaConta'
import { FalhaDaConta, type MotivoDaFalha } from './servidorDaConta'

function preparar() {
  const itens = new Map<string, string>()
  const estado = { falha: null as MotivoDaFalha | null, pedidos: 0 }
  const saida = criarSaidaDaConta({ sair: async () => { estado.pedidos++; if (estado.falha) throw new FalhaDaConta(estado.falha, ''); return {} } }, () => ({
    getItem: chave => itens.get(chave) ?? null, setItem: (chave, valor) => { itens.set(chave, valor) }, removeItem: chave => { itens.delete(chave) },
  }))
  return { itens, estado, saida }
}

describe('saída da conta', () => {
  it('sem internet, anota e termina quando a conexão volta', async () => {
    const { itens, estado, saida } = preparar()
    estado.falha = 'sem-conexao'
    await saida.sair()
    expect(itens.size).toBe(1)
    estado.falha = null
    await saida.concluir()
    expect([itens.size, estado.pedidos]).toEqual([0, 2])
    await saida.concluir()
    expect(estado.pedidos).toBe(2)
  })
  it('dá por concluída a sessão que o servidor já não reconhece', async () => {
    const { itens, estado, saida } = preparar()
    estado.falha = 'sem-sessao'
    await saida.sair()
    expect(itens.size).toBe(0)
  })
  it('não repete o pedido enquanto um está em andamento', async () => {
    const { estado, saida } = preparar()
    await Promise.all([saida.sair(), saida.concluir(), saida.concluir()])
    expect(estado.pedidos).toBe(1)
  })
})
