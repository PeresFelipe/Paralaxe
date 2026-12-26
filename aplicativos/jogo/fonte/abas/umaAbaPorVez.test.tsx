import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { disputarJogo, ESPERA_ATE_AVISAR, type GerenteDeTravas, type SituacaoDaAba } from './disputaDoJogo'
import { AvisoDeOutraAba } from './UmaAbaPorVez'

/** Trava de brinquedo com as mesmas regras do navegador: fila, cancelamento e tomada à força. */
function criarGerente() {
  interface Pedido { executar: () => unknown; resolver: () => void; recusar: (erro: Error) => void }
  let dono: Pedido | null = null
  let fila: Pedido[] = []
  const passar = () => {
    if (dono || !fila.length) return
    const proximo = dono = fila.shift()!
    void Promise.resolve(proximo.executar()).then(() => { if (dono === proximo) { dono = null; proximo.resolver(); passar() } })
  }
  const request = (_nome: string, opcoes: LockOptions, executar: () => unknown) => new Promise<void>((resolver, recusar) => {
    const pedido = { executar, resolver, recusar }
    if (opcoes.steal) { dono?.recusar(new Error('tomada')); dono = null; fila.unshift(pedido) } else fila.push(pedido)
    opcoes.signal?.addEventListener('abort', () => { if (fila.includes(pedido)) { fila = fila.filter(item => item !== pedido); recusar(new Error('cancelado')) } })
    queueMicrotask(passar)
  })
  return { request } as unknown as GerenteDeTravas
}
function abrirAba(gerente: GerenteDeTravas) {
  const aba = { situacao: 'verificando' as SituacaoDaAba, disputa: null as ReturnType<typeof disputarJogo> | null }
  aba.disputa = disputarJogo(gerente, nova => { aba.situacao = nova })
  return aba
}
const esperar = () => vi.advanceTimersByTimeAsync(ESPERA_ATE_AVISAR + 10)

describe('uma aba por vez', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('a segunda aba espera e entra sozinha quando a primeira fecha', async () => {
    const gerente = criarGerente()
    const [primeira, segunda] = [abrirAba(gerente), abrirAba(gerente)]
    await esperar()
    expect([primeira.situacao, segunda.situacao]).toEqual(['livre', 'ocupada'])
    primeira.disputa!.encerrar()
    await esperar()
    expect(segunda.situacao).toBe('livre')
  })
  it('tomar a vez para a outra aba, e a vez pode voltar', async () => {
    const gerente = criarGerente()
    const [primeira, segunda] = [abrirAba(gerente), abrirAba(gerente)]
    await esperar()
    segunda.disputa!.tomar()
    await esperar()
    expect([primeira.situacao, segunda.situacao]).toEqual(['ocupada', 'livre'])
    primeira.disputa!.tomar()
    await esperar()
    expect([primeira.situacao, segunda.situacao]).toEqual(['livre', 'ocupada'])
  })
  it('recarregar a página não mostra o aviso', async () => {
    const gerente = criarGerente()
    const antiga = abrirAba(gerente)
    await vi.advanceTimersByTimeAsync(10)
    const vistas: SituacaoDaAba[] = []
    disputarJogo(gerente, nova => vistas.push(nova))
    await vi.advanceTimersByTimeAsync(ESPERA_ATE_AVISAR / 2)
    antiga.disputa!.encerrar()
    await esperar()
    expect(vistas).toEqual(['livre'])
  })
  it('se a trava falhar, o jogo abre mesmo assim', async () => {
    const quebrado = { request: () => Promise.reject(new Error('bloqueada')) } as unknown as GerenteDeTravas
    const aba = abrirAba(quebrado)
    await esperar()
    expect(aba.situacao).toBe('livre')
  })
  it('explica o que acontece e oferece continuar aqui', () => {
    const html = renderToStaticMarkup(<AvisoDeOutraAba aoJogar={() => undefined} />)
    expect(html).toContain('outra aba')
    expect(html).toContain('Jogar aqui')
  })
})
