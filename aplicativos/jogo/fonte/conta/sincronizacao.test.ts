import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, VERSAO_DO_CONTEUDO } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import type { RepositorioDePartidasLocais } from '@paralaxe/interface'
import type { Armazenamento } from './contaGoogle'
import { FalhaDaConta, criarServidorDaConta, type ServidorDaConta } from './servidorDaConta'
import { criarSincronizador, marcar } from './sincronizacao'

const serializarBackup = (partidas: readonly PartidaLocal[]) => JSON.stringify({ partidas })
function lerBackup(conteudo: string): PartidaLocal[] {
  const { partidas } = JSON.parse(conteudo) as { partidas?: PartidaLocal[] }
  if (!partidas) throw new Error('Formato desconhecido.')
  return partidas
}
function criarPartida(id: string, ouro = 0): PartidaLocal {
  const partida = criarPartidaLocal({ idDaPartida: id, criadoEm: '2026-01-01T00:00:00.000Z', versaoDoConteudo: VERSAO_DO_CONTEUDO, nomeDoPersonagem: 'Aedan',
    classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS.find(item => item.id === 'nenhum')! })
  return { ...partida, personagem: { ...partida.personagem, ouro } }
}
/** Um navegador: os próprios personagens e as próprias anotações. */
function criarNavegador(...partidas: PartidaLocal[]) {
  const saves = new Map(partidas.map(partida => [partida.idDaPartida, partida]))
  const itens = new Map<string, string>()
  const repositorio: RepositorioDePartidasLocais = {
    listar: async () => [...saves.values()], obter: async id => saves.get(id) ?? null, salvar: async partida => { saves.set(partida.idDaPartida, structuredClone(partida)) },
  }
  const armazenamento: Armazenamento = { getItem: chave => itens.get(chave) ?? null, setItem: (chave, valor) => { itens.set(chave, valor) }, removeItem: chave => { itens.delete(chave) } }
  return { saves, abrir: (servidor: ServidorDaConta, conta = 'ana') => criarSincronizador({ conta, repositorio, servidor, armazenamento: () => armazenamento,
    serializarBackup, lerBackup, intervalo: 1000 }) }
}
function criarServidor() {
  const guardadas = new Map<string, { versao: number; conteudo: string }>()
  const estado = { falha: null as FalhaDaConta | null, envios: 0 }
  const verificar = () => { if (estado.falha) throw estado.falha }
  const servidor = {
    listar: async () => { verificar(); return Array.from(guardadas, ([id, partida]) => ({ id, ...partida })) },
    guardar: async (id: string, base: number, conteudo: string) => {
      verificar(); estado.envios++
      if ((guardadas.get(id)?.versao ?? 0) !== base) throw new FalhaDaConta('conflito', 'outro aparelho')
      guardadas.set(id, { versao: base + 1, conteudo }); return base + 1
    },
    verificar: async () => { verificar(); return { testes: false } },
  } as ServidorDaConta
  return { servidor, guardadas, estado, ouro: (id: string) => lerBackup(guardadas.get(id)!.conteudo)[0]!.personagem.ouro }
}
let nuvem: ReturnType<typeof criarServidor>
beforeEach(() => { nuvem = criarServidor() })

describe('sincronização com a conta', () => {
  it('só leva personagens antigos com autorização e abre em outro aparelho', async () => {
    const um = criarNavegador(criarPartida('p1', 5)), dois = criarNavegador()
    const conta = um.abrir(nuvem.servidor)
    const { semConta } = await conta.preparar()
    expect(semConta.map(partida => partida.idDaPartida)).toEqual(['p1'])
    await conta.enviarAgora()
    expect(nuvem.guardadas.size).toBe(0)
    await conta.levarParaConta(semConta)
    expect(await dois.abrir(nuvem.servidor).preparar()).toEqual({ conflitos: [], semConta: [] })
    expect(dois.saves.get('p1')!.personagem.ouro).toBe(5)
  })
  it('respeita quem deixa o personagem só no navegador e ainda permite levar depois', async () => {
    const conta = criarNavegador(criarPartida('p1')).abrir(nuvem.servidor)
    conta.manterNoNavegador((await conta.preparar()).semConta)
    await conta.repositorio.salvar(criarPartida('p1', 9))
    await conta.enviarAgora()
    expect(nuvem.guardadas.size).toBe(0)
    expect((await conta.preparar()).semConta).toEqual([])
    expect(await conta.listarSoDoNavegador()).toHaveLength(1)
  })
  it('personagem novo nasce na conta, partida de teste nunca vai', async () => {
    const conta = criarNavegador().abrir(nuvem.servidor)
    await conta.preparar()
    await conta.repositorio.salvar(criarPartida('novo', 3))
    await conta.repositorio.salvar({ ...criarPartida('debug-1'), depuracao: { idDaPartidaOriginal: 'novo' } })
    await conta.enviarAgora()
    expect([...nuvem.guardadas.keys()]).toEqual(['novo'])
  })
  it('junta muitos salvamentos num envio só', async () => {
    vi.useFakeTimers()
    const conta = criarNavegador().abrir(nuvem.servidor)
    for (let ouro = 0; ouro < 20; ouro++) await conta.repositorio.salvar(criarPartida('p1', ouro))
    await vi.advanceTimersByTimeAsync(1500)
    vi.useRealTimers()
    expect(nuvem.estado.envios).toBe(1)
    expect(nuvem.ouro('p1')).toBe(19)
  })
  it('salvar agora não espera o intervalo e diz a verdade quando não há conexão', async () => {
    const conta = criarNavegador().abrir(nuvem.servidor)
    await conta.repositorio.salvar(criarPartida('p1', 4))
    await conta.sincronizarAgora()
    expect([nuvem.ouro('p1'), conta.obterSituacao()]).toEqual([4, 'em-dia'])
    nuvem.estado.falha = new FalhaDaConta('sem-conexao', '')
    await conta.sincronizarAgora()
    expect(conta.obterSituacao()).toBe('sem-conexao')
    nuvem.estado.falha = null
    await conta.sincronizarAgora()
    expect([nuvem.estado.envios, conta.obterSituacao()]).toEqual([1, 'em-dia'])
  })
  it('sem internet guarda depois, sem perder nada', async () => {
    const navegador = criarNavegador(), conta = navegador.abrir(nuvem.servidor)
    await conta.repositorio.salvar(criarPartida('p1', 1))
    await conta.enviarAgora()
    nuvem.estado.falha = new FalhaDaConta('sem-conexao', '')
    await conta.repositorio.salvar(criarPartida('p1', 2))
    await conta.enviarAgora()
    expect(conta.obterSituacao()).toBe('sem-conexao')
    nuvem.estado.falha = null
    // Mesmo fechando a página: a comparação da próxima entrada percebe a diferença.
    const reaberta = navegador.abrir(nuvem.servidor)
    expect(await reaberta.preparar()).toEqual({ conflitos: [], semConta: [] })
    await reaberta.enviarAgora()
    expect(nuvem.ouro('p1')).toBe(2)
  })
  it.each([['navegador', 20], ['conta', 10]] as const)('quando os dois lados avançam, mantém o escolhido: %s', async (lado, esperado) => {
    const um = criarNavegador(), dois = criarNavegador(), contaUm = um.abrir(nuvem.servidor)
    await contaUm.repositorio.salvar(criarPartida('p1', 1)); await contaUm.enviarAgora()
    const contaDois = dois.abrir(nuvem.servidor); await contaDois.preparar()
    await contaUm.repositorio.salvar(criarPartida('p1', 10)); await contaUm.enviarAgora()
    await contaDois.repositorio.salvar(criarPartida('p1', 20)); await contaDois.enviarAgora()
    expect(contaDois.obterSituacao()).toBe('conflito')
    expect(nuvem.ouro('p1')).toBe(10)
    const reaberta = dois.abrir(nuvem.servidor), { conflitos } = await reaberta.preparar()
    expect(conflitos).toHaveLength(1)
    await reaberta.resolver(conflitos[0]!, lado)
    expect([nuvem.ouro('p1'), dois.saves.get('p1')!.personagem.ouro]).toEqual([esperado, esperado])
    expect((await reaberta.preparar()).conflitos).toEqual([])
  })
  it('não mistura contas do mesmo navegador nem toca no que não consegue ler', async () => {
    const navegador = criarNavegador(), ana = navegador.abrir(nuvem.servidor)
    await ana.repositorio.salvar(criarPartida('p1', 1)); await ana.enviarAgora()
    const outra = criarServidor(), beto = navegador.abrir(outra.servidor, 'beto')
    expect(await beto.preparar()).toEqual({ conflitos: [], semConta: [] })
    await beto.repositorio.salvar(criarPartida('p1', 2)); await beto.enviarAgora()
    expect(outra.guardadas.size).toBe(0)
    nuvem.guardadas.set('p1', { versao: 7, conteudo: '{"formato":"futuro"}' })
    expect(await ana.preparar()).toEqual({ conflitos: [], semConta: [] })
    await ana.repositorio.salvar(criarPartida('p1', 3)); await ana.enviarAgora()
    expect(nuvem.guardadas.get('p1')!.versao).toBe(7)
  })
  it('depois de encerrar, salvar volta a ser só do navegador', async () => {
    const navegador = criarNavegador(), conta = navegador.abrir(nuvem.servidor)
    await conta.repositorio.salvar(criarPartida('p1', 1))
    await conta.encerrar()
    await conta.repositorio.salvar(criarPartida('p1', 2)); await conta.enviarAgora()
    expect([nuvem.ouro('p1'), navegador.saves.get('p1')!.personagem.ouro]).toEqual([1, 2])
  })
  it('a marca ignora a ordem dos campos e percebe mudanças', () => {
    const partida = criarPartida('p1')
    expect(marcar(Object.fromEntries(Object.entries(partida).reverse()) as unknown as PartidaLocal)).toBe(marcar(partida))
    expect(marcar(criarPartida('p1', 1))).not.toBe(marcar(partida))
  })
})

describe('conversa com o servidor', () => {
  const responder = (corpo: string, status: number, tipo = 'application/json') => criarServidorDaConta(async () => new Response(corpo, { status, headers: { 'Content-Type': tipo } }))
  it.each([[401, 'sem-sessao'], [409, 'conflito'], [422, 'recusado'], [500, 'indisponivel']] as const)('traduz %i em %s', async (status, motivo) => {
    await expect(responder('{"erro":"x"}', status).listar()).rejects.toMatchObject({ motivo })
  })
  it('reconhece site sem servidor e falta de internet', async () => {
    await expect(responder('<!doctype html>', 200, 'text/html').verificar()).rejects.toMatchObject({ motivo: 'indisponivel' })
    await expect(criarServidorDaConta(async () => { throw new TypeError() }).verificar()).rejects.toMatchObject({ motivo: 'sem-conexao' })
  })
})
