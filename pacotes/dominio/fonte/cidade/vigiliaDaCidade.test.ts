import { describe, expect, it } from 'vitest'
import { criarEstadoInicialDaVigilia, validarEstadoDaVigilia, type EstadoDaVigilia, type RegistroDeVigilia } from './vigiliaDaCidade'

const sessao = {
  id: 's1', nome: 'Estudar', duracaoMinutos: 25,
  inicioEm: '2026-11-03T10:00:00.000Z', terminoPrevistoEm: '2026-11-03T10:25:00.000Z',
}
const concluida: RegistroDeVigilia = { ...sessao, encerradaEm: '2026-11-03T10:25:00.000Z', resultado: 'concluida', brasasRecebidas: 5 }
const estado = (mudancas: Partial<EstadoDaVigilia> = {}): EstadoDaVigilia => ({
  ...criarEstadoInicialDaVigilia(), saldoBrasas: 2, brasasAcumuladas: 5, sessoesConcluidas: 1, minutosDeFoco: 25,
  historico: [concluida], ...mudancas,
})

describe('Dados da antiga Vigília nas partidas', () => {
  it('cria um estado sem compartilhar referências', () => {
    const primeiro = criarEstadoInicialDaVigilia()
    primeiro.distritos.taverna = 2
    expect(criarEstadoInicialDaVigilia().distritos.taverna).toBe(0)
  })

  it('aceita partida que nunca usou, que já usou e que parou com uma sessão aberta', () => {
    expect(() => validarEstadoDaVigilia(criarEstadoInicialDaVigilia())).not.toThrow()
    expect(() => validarEstadoDaVigilia(estado())).not.toThrow()
    expect(() => validarEstadoDaVigilia(estado({ sessaoAtiva: { ...sessao, id: 's2' } }))).not.toThrow()
  })

  it.each<[string, unknown]>([
    ['estado ausente', null],
    ['saldo negativo', estado({ saldoBrasas: -1 })],
    ['saldo maior que o obtido', estado({ saldoBrasas: 6 })],
    ['distrito acima do máximo', estado({ distritos: { ...criarEstadoInicialDaVigilia().distritos, praca: 5 } })],
    ['sessão repetida no histórico', estado({ historico: [concluida, concluida] })],
    ['sessão cancelada com prêmio', estado({ historico: [{ ...concluida, resultado: 'cancelada' }] })],
    ['duração fora do limite', estado({ historico: [{ ...concluida, duracaoMinutos: 9 }] })],
    ['horário inválido', estado({ historico: [{ ...concluida, encerradaEm: 'ontem' }] })],
    ['sessão aberta que já terminou', estado({ sessaoAtiva: sessao })],
  ])('recusa %s', (_caso, valor) => {
    expect(() => validarEstadoDaVigilia(valor)).toThrow()
  })
})
