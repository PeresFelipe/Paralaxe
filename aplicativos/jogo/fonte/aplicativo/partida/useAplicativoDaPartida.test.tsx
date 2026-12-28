// @vitest-environment happy-dom
/** @file O que protege o progresso com o jogo aberto: criar, voltar depois de fora, gravar, correr risco, trocar de personagem e sair. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLASSES_DE_PERSONAGEM, DUN_LIATH_FACIL, PRESENTES_INICIAIS, VERSAO_DO_CONTEUDO } from '@paralaxe/conteudo'
import { aceitarContratoDeDunLiath, criarPartidaLocal, iniciarMasmorraComContinuidade, type PartidaLocal } from '@paralaxe/dominio'
import type { RepositorioDePartidasLocais } from '@paralaxe/interface'
import { useAplicativoDaPartida } from './useAplicativoDaPartida'

const INICIO = '2026-12-01T12:00:00.000Z'
const MINERIO = 'material.cloch'

function criarPartida(idDaPartida: string, nome = 'Aedan'): PartidaLocal {
  return criarPartidaLocal({ idDaPartida, criadoEm: INICIO, versaoDoConteudo: VERSAO_DO_CONTEUDO, nomeDoPersonagem: nome,
    classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS.find(({ id }) => id === 'nenhum')! })
}
function minerando(partida: PartidaLocal): PartidaLocal {
  return { ...partida, ocioso: { ...partida.ocioso, atividadeAtiva: { idDaDefinicaoDaAtividade: 'coletar.mineracao.cloch', iniciadoEm: INICIO, processadoPorUltimoEm: INICIO, segundosRestantes: 0 } } }
}
const contar = (partida: PartidaLocal | null | undefined) => partida?.personagem.inventario.find(({ idDaDefinicao }) => idDaDefinicao === MINERIO)?.quantidade ?? 0

/** Um navegador que grava de verdade em memória e pode falhar ou demorar quando o teste pede. */
function criarNavegador(...partidas: PartidaLocal[]) {
  const saves = new Map(partidas.map(partida => [partida.idDaPartida, structuredClone(partida)]))
  const estado = { falha: null as string | null, espera: null as Promise<void> | null, gravacoes: 0 }
  const repositorio: RepositorioDePartidasLocais = {
    listar: async () => { if (estado.falha) throw new Error(estado.falha); return [...saves.values()] },
    obter: async id => structuredClone(saves.get(id) ?? null),
    salvar: async partida => {
      await estado.espera
      if (estado.falha) throw new Error(estado.falha)
      estado.gravacoes++
      saves.set(partida.idDaPartida, structuredClone(partida))
    },
    excluir: async id => { if (estado.falha) throw new Error(estado.falha); saves.delete(id) },
  }
  return { saves, estado, repositorio }
}

let raiz: Root | null = null
/** Monta o coração do jogo sem nenhuma tela: `jogo()` devolve o que as telas receberiam agora. */
async function abrir(repositorio: RepositorioDePartidasLocais) {
  let atual: ReturnType<typeof useAplicativoDaPartida> | null = null
  function Sonda() { atual = useAplicativoDaPartida(repositorio); return null }
  raiz = createRoot(document.createElement('div'))
  await act(async () => { raiz!.render(<Sonda />) })
  return () => atual!
}
const passar = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers({ now: Date.parse(INICIO) })
  localStorage.clear()
})
afterEach(async () => {
  await act(async () => { raiz?.unmount() })
  raiz = null
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('abrir o jogo', () => {
  it('sem personagem, vai para a criação; com personagem, para a lista', async () => {
    expect((await abrir(criarNavegador().repositorio))().tela).toBe('criar')
    await act(async () => { raiz!.unmount() })
    expect((await abrir(criarNavegador(criarPartida('p1')).repositorio))().tela).toBe('partida-listar')
  })

  it('se a leitura falhar, mostra o erro em vez de sugerir um jogo novo', async () => {
    const navegador = criarNavegador(criarPartida('p1'))
    navegador.estado.falha = 'O navegador recusou a leitura.'
    const jogo = await abrir(navegador.repositorio)
    expect([jogo().tela, jogo().aviso?.textoExibido]).toEqual(['erro', 'O navegador recusou a leitura.'])
    expect(navegador.saves.size).toBe(1)
  })

  it('avisa quando um personagem guardado não pôde ser lido', async () => {
    const { repositorio } = criarNavegador(criarPartida('p1'))
    const jogo = await abrir({ ...repositorio, quantidadeIlegivel: () => 2 })
    expect(jogo().mensagem).toContain('2 personagem(ns) com dados danificados')
  })
})

describe('criar personagem', () => {
  async function preencher(repositorio: RepositorioDePartidasLocais) {
    const jogo = await abrir(repositorio)
    await act(async () => { jogo().definirPersonagemNome('Brigid'); jogo().definirIdDaClasseSelecionada('mago'); jogo().definirSelecionadoPresenteId('nenhum') })
    return jogo
  }
  it('só entra no jogo depois de gravar', async () => {
    const navegador = criarNavegador(), jogo = await preencher(navegador.repositorio)
    await act(() => jogo().tratarCriarPartida())
    expect(jogo().tela).toBe('jogo')
    expect([...navegador.saves.values()].map(({ personagem }) => [personagem.nome, personagem.idDaClasse])).toEqual([['Brigid', 'mago']])
  })
  it('se não gravar, continua na criação com tudo preenchido e permite tentar de novo', async () => {
    const navegador = criarNavegador(), jogo = await preencher(navegador.repositorio)
    navegador.estado.falha = 'Sem espaço.'
    await act(() => jogo().tratarCriarPartida())
    expect([jogo().tela, jogo().partidaAtiva, jogo().nomeDoPersonagem, jogo().aviso?.textoExibido, jogo().ehSalvando]).toEqual(['criar', null, 'Brigid', 'Sem espaço.', false])
    navegador.estado.falha = null
    await act(() => jogo().tratarCriarPartida())
    expect([jogo().tela, navegador.saves.size]).toEqual(['jogo', 1])
  })
})

describe('voltar depois de um tempo fora', () => {
  it('entrega o que o trabalho rendeu uma única vez, já gravado, e mostra o resumo', async () => {
    const navegador = criarNavegador(minerando(criarPartida('p1'))), jogo = await abrir(navegador.repositorio)
    vi.setSystemTime(Date.parse(INICIO) + 3_600_000)
    await act(() => jogo().tratarCarregarPartida('p1'))
    const rendeu = contar(jogo().partidaAtiva)
    expect(rendeu).toBeGreaterThan(0)
    expect(contar(navegador.saves.get('p1'))).toBe(rendeu)
    expect(jogo().ausenteResumo?.resultado).toBeTruthy()
    await act(() => jogo().tratarCarregarPartida('p1'))
    expect([contar(jogo().partidaAtiva), jogo().ausenteResumo]).toEqual([rendeu, null])
  })

  it('se a gravação falhar, não abre com ganhos que não existem; na próxima tentativa eles vêm inteiros', async () => {
    const navegador = criarNavegador(minerando(criarPartida('p1'))), jogo = await abrir(navegador.repositorio)
    vi.setSystemTime(Date.parse(INICIO) + 3_600_000)
    navegador.estado.falha = 'Disco cheio.'
    await act(() => jogo().tratarCarregarPartida('p1'))
    expect([jogo().tela, jogo().partidaAtiva, contar(navegador.saves.get('p1'))]).toEqual(['partida-listar', null, 0])
    navegador.estado.falha = null
    await act(() => jogo().tratarCarregarPartida('p1'))
    expect(contar(jogo().partidaAtiva)).toBeGreaterThan(0)
  })

  it('uma expedição em curso volta de onde parou, sem trabalho no meio', async () => {
    const partida = iniciarMasmorraComContinuidade(aceitarContratoDeDunLiath(minerando(criarPartida('p1')), INICIO), DUN_LIATH_FACIL, 1, INICIO)
    const salaAtual = partida.masmorra.expedicaoAtiva!.idDaSalaAtual
    const navegador = criarNavegador(partida), jogo = await abrir(navegador.repositorio)
    vi.setSystemTime(Date.parse(INICIO) + 3_600_000)
    await act(() => jogo().tratarCarregarPartida('p1'))
    expect([jogo().tela, jogo().riscoAtivo, contar(jogo().partidaAtiva), jogo().partidaAtiva?.masmorra.expedicaoAtiva?.idDaSalaAtual]).toEqual(['jogo', true, 0, salaAtual])
    await passar(20_000)
    expect(contar(navegador.saves.get('p1'))).toBe(0)
  })

  it('explica quando o personagem já não está no navegador', async () => {
    const navegador = criarNavegador(criarPartida('p1')), jogo = await abrir(navegador.repositorio)
    navegador.saves.clear()
    await act(() => jogo().tratarCarregarPartida('p1'))
    expect([jogo().tela, jogo().mensagem]).toEqual(['partida-listar', 'Este personagem não está mais neste navegador.'])
  })
})

describe('com o jogo aberto', () => {
  async function jogar(...partidas: PartidaLocal[]) {
    const navegador = criarNavegador(...partidas), jogo = await abrir(navegador.repositorio)
    await act(() => jogo().tratarCarregarPartida(partidas[0]!.idDaPartida))
    return { navegador, jogo }
  }

  it('grava o trabalho sozinho e a tela mostra só o que foi gravado', async () => {
    const { navegador, jogo } = await jogar(minerando(criarPartida('p1')))
    await passar(60_000)
    expect(contar(jogo().partidaAtiva)).toBeGreaterThan(0)
    expect(jogo().partidaAtiva).toEqual(navegador.saves.get('p1'))
  })

  it('se a gravação falhar por um tempo, avisa e depois entrega tudo o que faltou', async () => {
    const semFalha = await jogar(minerando(criarPartida('p1')))
    await passar(120_000)
    const esperado = contar(semFalha.navegador.saves.get('p1'))
    await act(async () => { raiz!.unmount() })

    vi.setSystemTime(Date.parse(INICIO))
    const { navegador, jogo } = await jogar(minerando(criarPartida('p1')))
    navegador.estado.falha = 'Disco cheio.'
    await passar(60_000)
    expect([contar(jogo().partidaAtiva), jogo().aviso?.textoExibido]).toEqual([0, 'Disco cheio.'])
    navegador.estado.falha = null
    await passar(60_000)
    expect(contar(navegador.saves.get('p1'))).toBe(esperado)
  })

  it('credita o trabalho e o pausa antes de um risco; durante ele, nada é produzido', async () => {
    const { navegador, jogo } = await jogar(minerando(criarPartida('p1')))
    await passar(4000)
    vi.setSystemTime(Date.parse(INICIO) + 600_000)
    await act(async () => { await jogo().prepararRisco() })
    const antes = contar(navegador.saves.get('p1'))
    expect(antes).toBeGreaterThan(0)
    await passar(300_000)
    expect([jogo().riscoAtivo, contar(navegador.saves.get('p1'))]).toEqual([true, antes])
  })

  it('se não conseguir gravar a pausa, não entra no risco', async () => {
    const { navegador, jogo } = await jogar(minerando(criarPartida('p1')))
    vi.setSystemTime(Date.parse(INICIO) + 600_000)
    navegador.estado.falha = 'Disco cheio.'
    let erro: unknown
    await act(async () => { await jogo().prepararRisco().catch((falha: unknown) => { erro = falha }) })
    expect([(erro as Error).message, jogo().riscoAtivo]).toEqual(['Disco cheio.', false])
  })

  it('dois comandos ao mesmo tempo somam em vez de um apagar o outro', async () => {
    const { navegador, jogo } = await jogar(criarPartida('p1'))
    const inicial = navegador.saves.get('p1')!.personagem.ouro
    const ganhar = (moedas: number) => jogo().persistirPartidaAtiva(atual => ({ ...atual, personagem: { ...atual.personagem, ouro: atual.personagem.ouro + moedas } }))
    await act(async () => { await Promise.all([ganhar(10), ganhar(5)]) })
    expect(navegador.saves.get('p1')!.personagem.ouro).toBe(inicial + 15)
  })

  it('trocar de personagem com uma gravação em curso não mistura os dois', async () => {
    const { navegador, jogo } = await jogar(criarPartida('p1'), criarPartida('p2', 'Brigid'))
    let liberar = () => { /* definido abaixo */ }
    navegador.estado.espera = new Promise(resolver => { liberar = resolver })
    let ganho: Promise<unknown> = Promise.resolve()
    await act(async () => { ganho = jogo().persistirPartidaAtiva(atual => ({ ...atual, personagem: { ...atual.personagem, xp: 3 } })) })
    await act(async () => { jogo().alternarPartida(); const abertura = jogo().tratarCarregarPartida('p2'); navegador.estado.espera = null; liberar(); await Promise.all([ganho, abertura]) })
    expect(jogo().partidaAtiva?.personagem.nome).toBe('Brigid')
    expect([navegador.saves.get('p1')!.personagem.xp, navegador.saves.get('p2')!.personagem.xp]).toEqual([3, 0])
  })

  it('abre um pacote de cartas gravando pacote e cartas juntos', async () => {
    const { navegador, jogo } = await jogar(criarPartida('p1'))
    const antes = navegador.saves.get('p1')!.cartas.pacotesDisponiveis
    expect(antes).toBeGreaterThan(0)
    navegador.estado.falha = 'Disco cheio.'
    await act(async () => { await jogo().tratarAbrirPacoteDeCartas().catch(() => { /* conferido abaixo */ }) })
    expect(jogo().partidaAtiva?.cartas.pacotesDisponiveis).toBe(antes)
    navegador.estado.falha = null
    await act(async () => { await jogo().tratarAbrirPacoteDeCartas() })
    const { cartas } = navegador.saves.get('p1')!
    expect([cartas.pacotesDisponiveis, cartas.idsDasCartasObtidas.length > 0]).toEqual([antes - 1, true])
  })

  it('a partida de testes é uma cópia: o personagem de verdade fica como estava', async () => {
    const { navegador, jogo } = await jogar(criarPartida('p1'))
    const original = structuredClone(navegador.saves.get('p1'))
    await act(() => jogo().tratarAbrirDebug())
    expect(jogo().partidaAtiva?.depuracao?.idDaPartidaOriginal).toBe('p1')
    expect([navegador.saves.size, navegador.saves.get('p1')]).toEqual([2, original])
  })

  it('não deixa sair no meio de um risco e sai em segurança depois', async () => {
    const { jogo } = await jogar(criarPartida('p1')), aoSair = vi.fn()
    await act(async () => { await jogo().prepararRisco() })
    await act(() => jogo().encerrarAcessoLocal(aoSair))
    expect([aoSair.mock.calls.length, jogo().aviso?.tipo]).toEqual([0, 'erro'])
    await act(async () => { jogo().definirRiscoAtivo(false) })
    await act(() => jogo().encerrarAcessoLocal(aoSair))
    expect([aoSair.mock.calls.length, jogo().partidaAtiva, jogo().tela]).toEqual([1, null, 'partida-listar'])
  })
})

describe('lista de personagens', () => {
  it('renomeia e exclui só quem foi pedido', async () => {
    const navegador = criarNavegador(criarPartida('p1'), criarPartida('p2')), jogo = await abrir(navegador.repositorio)
    await act(() => jogo().tratarRenomear('p1', 'Conall'))
    expect([navegador.saves.get('p1')!.personagem.nome, navegador.saves.get('p2')!.personagem.nome]).toEqual(['Conall', 'Aedan'])
    await act(() => jogo().tratarExcluir('p2'))
    expect([[...navegador.saves.keys()], jogo().partidas.map(({ personagem }) => personagem.nome)]).toEqual([['p1'], ['Conall']])
  })
  it('se não conseguir excluir, o personagem continua na lista', async () => {
    const navegador = criarNavegador(criarPartida('p1')), jogo = await abrir(navegador.repositorio)
    navegador.estado.falha = 'Bloqueado.'
    await act(async () => { await expect(jogo().tratarExcluir('p1')).rejects.toThrow('Bloqueado.') })
    expect([jogo().partidas.length, navegador.saves.size]).toEqual([1, 1])
  })
})
