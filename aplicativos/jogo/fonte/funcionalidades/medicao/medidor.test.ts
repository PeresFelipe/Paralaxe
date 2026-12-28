// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EnvioDaMedicao } from './contratoDaMedicao'
import { criarMedidor, type AmbienteDoMedidor, type Medidor } from './medidor'

const DIA = 86_400_000, MINUTO = 60_000
const itens = new Map<string, string>()
let enviados: EnvioDaMedicao[] = []
let responder: () => Response
const abertos: Medidor[] = []
const armazenamento = { getItem: (chave: string) => itens.get(chave) ?? null, setItem: (chave: string, valor: string) => { itens.set(chave, valor) }, removeItem: (chave: string) => { itens.delete(chave) } }

/** Cada chamada é uma nova abertura do jogo no mesmo aparelho. */
function abrir(ajustes: Partial<AmbienteDoMedidor> = {}, novo = itens.size === 0) {
  const medidor = criarMedidor({
    armazenamento: () => armazenamento, publicado: () => true, aparelho: () => 'celular', servidor: () => '', pedeSigilo: () => false,
    buscar: async (_endereco, opcoes) => { const resposta = responder(); enviados.push(JSON.parse(String(opcoes?.body)) as EnvioDaMedicao); return resposta }, ...ajustes,
  })
  abertos.push(medidor)
  medidor.verTela('atividades')
  medidor.iniciar({ conta: false, novo })
  return medidor
}
const passar = (ms: number) => vi.advanceTimersByTimeAsync(ms)
function mostrar(estado: 'visible' | 'hidden') {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(estado)
  document.dispatchEvent(new Event('visibilitychange'))
}
const fechar = async (medidor: Medidor) => { medidor.parar(); await passar(0); enviados = [] }

beforeEach(() => {
  itens.clear(); enviados = []; responder = () => Response.json({ parar: false })
  vi.useFakeTimers({ now: Date.parse('2026-12-28T15:00:00Z') }); mostrar('visible')
})
afterEach(() => { abertos.splice(0).forEach(medidor => medidor.parar(false)); vi.useRealTimers(); vi.restoreAllMocks() })

describe('contagem de uso no aparelho', () => {
  it('avisa a chegada logo e depois soma o tempo de cada tela a cada cinco minutos', async () => {
    const medidor = abrir()
    await passar(30_000)
    expect(enviados).toEqual([expect.objectContaining({ tela: 'atividades', chegou: true, primeiraDoDia: true, novo: true, telas: { atividades: [30, 1] } })])
    await passar(MINUTO)
    medidor.verTela('cartas')
    await passar(4 * MINUTO)
    expect(enviados).toHaveLength(2)
    expect(enviados[1]).toMatchObject({ tela: 'cartas', chegou: false, primeiraDoDia: false, novo: false, telas: { atividades: [60, 0], cartas: [240, 1] } })
  })
  it('não conta com o jogo escondido e avisa a saída', async () => {
    abrir()
    await passar(2 * MINUTO)
    mostrar('hidden')
    await passar(60 * MINUTO)
    expect(enviados).toHaveLength(2)
    expect(enviados[1]).toMatchObject({ tela: null, telas: { atividades: [90, 0] } })
    mostrar('visible')
    await passar(30_000)
    expect(enviados[2]).toMatchObject({ tela: 'atividades', telas: { atividades: [30, 0] } })
  })
  it('conta quem voltou exatamente no dia seguinte e depois de 7 dias', async () => {
    await fechar(abrir())
    const retornos = []
    for (const espera of [1, 1, 5]) {
      vi.setSystemTime(Date.now() + espera * DIA)
      const medidor = abrir()
      await passar(30_000)
      retornos.push(enviados[0]!.retornos)
      await fechar(medidor)
    }
    expect(retornos).toEqual([[1], [], [7]])
  })
  it('quem já jogava antes não conta como pessoa nova', async () => {
    abrir({}, false)
    await passar(30_000)
    expect(enviados[0]).toMatchObject({ novo: false, primeiraDoDia: true })
  })
  it('segue o tutorial só do primeiro personagem, uma vez por passo', async () => {
    const medidor = abrir()
    medidor.verTutorial('p1', 0)
    medidor.verTutorial('p1', 2)
    medidor.verTutorial('p1', 2)
    medidor.verTutorial('p2', 0)
    medidor.verTutorial('p2', 4)
    await passar(30_000)
    expect(enviados[0]!.tutorial).toEqual([0, 1, 2])
  })
  it('sem internet, junta e envia depois', async () => {
    responder = () => { throw new TypeError('sem rede') }
    const medidor = abrir()
    await passar(30_000)
    responder = () => Response.json({ parar: false })
    medidor.contarErro()
    await passar(5 * MINUTO)
    expect(enviados).toEqual([expect.objectContaining({ chegou: true, novo: true, telas: { atividades: [330, 1] }, erros: { atividades: 1 } })])
  })
  it('para até o dia seguinte quando o servidor pede', async () => {
    responder = () => Response.json({ parar: true })
    abrir()
    await passar(60 * MINUTO)
    expect(enviados).toHaveLength(1)
    await passar(DIA)
    expect(enviados.length).toBeGreaterThan(1)
  })
  it('desligada, não envia nem anota nada; religar não cria pessoa nova', async () => {
    const medidor = abrir()
    await passar(30_000)
    medidor.escolher(false)
    await passar(60 * MINUTO)
    expect(enviados).toHaveLength(1)
    expect([...itens.keys()]).toEqual(['paralaxe.ui.medicao'])
    medidor.escolher(true)
    await passar(30_000)
    expect(enviados[1]).toMatchObject({ novo: false })
  })
  it('respeita o pedido de sigilo do navegador e ignora o jogo fora do site', async () => {
    expect(abrir({ pedeSigilo: () => true }).estaLigado()).toBe(false)
    abrir({ publicado: () => false })
    await passar(60 * MINUTO)
    expect(enviados).toHaveLength(0)
  })
  it('envia só os campos combinados', async () => {
    abrir()
    await passar(30_000)
    expect(Object.keys(enviados[0]!).toSorted()).toEqual(['aparelho', 'chegou', 'conta', 'erros', 'novo', 'primeiraDoDia', 'retornos', 'tela', 'telas', 'tutorial', 'versao', 'visita'])
  })
})
