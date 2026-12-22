import { describe, expect, it } from 'vitest'
import { CHAVE_DA_PREFERENCIA_DE_MOVIMENTO, lerPreferenciaDeMovimento } from './preferenciaMovimentoReduzido'

describe('preferência de movimento reduzido', () => {
  it('acompanha o sistema quando ainda não existe escolha explícita', () => {
    const vazio = { getItem: () => null }
    expect(lerPreferenciaDeMovimento(vazio, true)).toBe(true)
    expect(lerPreferenciaDeMovimento(vazio, false)).toBe(false)
  })

  it('prioriza escolha salva sobre a preferência do sistema', () => {
    const armazenamento = { getItem: (chave: string) => chave === CHAVE_DA_PREFERENCIA_DE_MOVIMENTO ? 'nao' : null }
    expect(lerPreferenciaDeMovimento(armazenamento, true)).toBe(false)
    const reduzido = { getItem: (chave: string) => chave === CHAVE_DA_PREFERENCIA_DE_MOVIMENTO ? 'sim' : null }
    expect(lerPreferenciaDeMovimento(reduzido, false)).toBe(true)
  })

  it('respeita sistema mesmo quando o armazenamento falha', () => {
    const bloqueado = { getItem: () => { throw new Error('armazenamento indisponível') } }
    expect(lerPreferenciaDeMovimento(bloqueado, true)).toBe(true)
    expect(lerPreferenciaDeMovimento(bloqueado, false)).toBe(false)
  })

  it('ignora valores inválidos e usa o padrão fornecido pelo sistema', () => {
    const invalido = { getItem: () => 'talvez' }
    expect(lerPreferenciaDeMovimento(invalido, true)).toBe(true)
    expect(lerPreferenciaDeMovimento(invalido, false)).toBe(false)
  })
})
