import { describe, expect, it } from 'vitest'
import { FalhaDaConta, type MotivoDaFalha } from './servidorDaConta'
import { verificarConexao } from './useConexao'

const falhar = (motivo: MotivoDaFalha) => ({ verificar: async () => { throw new FalhaDaConta(motivo, '') } })

describe('conexão mostrada na entrada', () => {
  it('considera online quem está conectado e quem só ainda não fez login', async () => {
    expect(await verificarConexao({ verificar: async () => ({ testes: false }) }, true)).toBe('online')
    expect(await verificarConexao(falhar('sem-sessao'), true)).toBe('online')
  })
  it('separa a falta de internet da conta fora do ar', async () => {
    expect(await verificarConexao(falhar('sem-conexao'), true)).toBe('sem-internet')
    expect(await verificarConexao(falhar('indisponivel'), true)).toBe('sem-servidor')
  })
  it('nem pergunta ao servidor quando o aparelho está sem internet', async () => {
    let pedidos = 0
    expect(await verificarConexao({ verificar: async () => { pedidos++; return { testes: false } } }, false)).toBe('sem-internet')
    expect(pedidos).toBe(0)
  })
})
