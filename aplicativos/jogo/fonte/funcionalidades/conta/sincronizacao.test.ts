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
    listar: async () => [...saves.values()], obter: async id => saves.get(id) ?? null, salvar: async partida => { saves.set(partida.idDaPartida, structuredClone(partida)) }, excluir: async id => { saves.delete(id) },
  }
  const armazenamento: Armazenamento = { getItem: chave => itens.get(chave) ?? null, setItem: (chave, valor) => { itens.set(chave, valor) }, removeItem: chave => { itens.delete(chave) } }
  return { saves, itens, abrir: (servidor: ServidorDaConta, conta = 'ana') => criarSincronizador({ conta, repositorio, servidor, armazenamento: () => armazenamento,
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
    excluir: async (id: string) => { verificar(); guardadas.delete(id) },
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
  it('excluir tira o personagem do navegador e da conta, e ele não volta', async () => {
    const navegador = criarNavegador(criarPartida('fica'), criarPartida('sai'))
    const { repositorio, levarParaConta } = navegador.abrir(nuvem.servidor)
    await levarParaConta([...navegador.saves.values()])
    await repositorio.excluir('sai')
    expect([[...navegador.saves.keys()], [...nuvem.guardadas.keys()]]).toEqual([['fica'], ['fica']])
    expect(await navegador.abrir(nuvem.servidor).preparar()).toEqual({ conflitos: [], semConta: [] })
    expect([...navegador.saves.keys()]).toEqual(['fica'])
  })
  it('sem internet, a exclusão termina na conta quando a conexão volta', async () => {
    const navegador = criarNavegador(criarPartida('p1'))
    const primeira = navegador.abrir(nuvem.servidor)
    await primeira.levarParaConta([...navegador.saves.values()])
    nuvem.estado.falha = new FalhaDaConta('sem-conexao', 'fora')
    await primeira.repositorio.excluir('p1')
    expect([navegador.saves.size, nuvem.guardadas.size, primeira.obterSituacao()]).toEqual([0, 1, 'sem-conexao'])
    nuvem.estado.falha = null
    await navegador.abrir(nuvem.servidor).preparar()
    expect([navegador.saves.size, nuvem.guardadas.size, navegador.itens.get('paralaxe.partidas-na-conta')]).toEqual([0, 0, '{}'])
  })
  it('exclusão atrasada não apaga o que avançou em outro aparelho nem a cópia restaurada', async () => {
    const [um, outro] = [criarNavegador(criarPartida('p1'), criarPartida('p2')), criarNavegador()]
    const aqui = um.abrir(nuvem.servidor)
    await aqui.levarParaConta([...um.saves.values()])
    const la = outro.abrir(nuvem.servidor)
    await la.preparar()
    nuvem.estado.falha = new FalhaDaConta('sem-conexao', 'fora')
    await aqui.repositorio.excluir('p1')
    await aqui.repositorio.excluir('p2')
    await aqui.repositorio.salvar(criarPartida('p2', 7))
    nuvem.estado.falha = null
    await la.repositorio.salvar(criarPartida('p1', 50))
    await la.enviarAgora()
    const depois = um.abrir(nuvem.servidor)
    await depois.preparar()
    await depois.enviarAgora()
    expect([um.saves.get('p1')?.personagem.ouro, nuvem.ouro('p1'), nuvem.ouro('p2')]).toEqual([50, 50, 7])
  })
  it('se o navegador não conseguir apagar, nada sai da conta', async () => {
    const navegador = criarNavegador(criarPartida('p1'))
    const { repositorio, levarParaConta } = navegador.abrir(nuvem.servidor)
    await levarParaConta([...navegador.saves.values()])
    navegador.saves.delete = () => { throw new Error('disco') }
    await expect(repositorio.excluir('p1')).rejects.toThrow('disco')
    expect([nuvem.guardadas.size, navegador.itens.get('paralaxe.partidas-na-conta')?.includes('excluida')]).toEqual([1, false])
  })
  it('o aparelho parado só recebe: não pergunta nada e não devolve a versão velha', async () => {
    const um = criarNavegador(), dois = criarNavegador(), contaUm = um.abrir(nuvem.servidor)
    await contaUm.repositorio.salvar(criarPartida('p1', 1)); await contaUm.enviarAgora()
    await dois.abrir(nuvem.servidor).preparar()
    await contaUm.repositorio.salvar(criarPartida('p1', 30)); await contaUm.enviarAgora()
    const envios = nuvem.estado.envios, parado = dois.abrir(nuvem.servidor)
    expect(await parado.preparar()).toEqual({ conflitos: [], semConta: [] })
    await parado.enviarAgora()
    expect([dois.saves.get('p1')!.personagem.ouro, nuvem.estado.envios]).toEqual([30, envios])
  })
  it('personagem criado sem internet chega à conta na próxima entrada, sem perguntar', async () => {
    const navegador = criarNavegador(), semRede = navegador.abrir(nuvem.servidor)
    nuvem.estado.falha = new FalhaDaConta('sem-conexao', '')
    await semRede.repositorio.salvar(criarPartida('novo', 8)); await semRede.enviarAgora()
    nuvem.estado.falha = null
    const reaberta = navegador.abrir(nuvem.servidor)
    expect(await reaberta.preparar()).toEqual({ conflitos: [], semConta: [] })
    await reaberta.enviarAgora()
    expect(nuvem.ouro('novo')).toBe(8)
  })
  it('anotações estragadas não apagam nada: iguais seguem, diferentes viram pergunta', async () => {
    const navegador = criarNavegador(), conta = navegador.abrir(nuvem.servidor)
    await conta.repositorio.salvar(criarPartida('igual', 1)); await conta.repositorio.salvar(criarPartida('outra', 1)); await conta.enviarAgora()
    navegador.saves.set('outra', criarPartida('outra', 99))
    navegador.itens.set('paralaxe.partidas-na-conta', '{quebrado')
    const { conflitos } = await navegador.abrir(nuvem.servidor).preparar()
    expect(conflitos.map(({ local }) => local.idDaPartida)).toEqual(['outra'])
    expect([navegador.saves.get('outra')!.personagem.ouro, nuvem.ouro('outra')]).toEqual([99, 1])
  })
  it('uma cópia restaurada com vários personagens vai inteira para a conta', async () => {
    const conta = criarNavegador().abrir(nuvem.servidor)
    await conta.repositorio.salvarVarias([criarPartida('a', 1), criarPartida('b', 2)])
    await conta.enviarAgora()
    expect([nuvem.ouro('a'), nuvem.ouro('b')]).toEqual([1, 2])
  })
  it('a marca ignora a ordem dos campos e percebe mudanças', () => {
    const partida = criarPartida('p1')
    expect(marcar(Object.fromEntries(Object.entries(partida).reverse()) as unknown as PartidaLocal)).toBe(marcar(partida))
    expect(marcar(criarPartida('p1', 1))).not.toBe(marcar(partida))
  })
})

describe('conversa com o servidor', () => {
  it('cada operação usa o próprio endereço e nunca leva a sessão para fora do site', async () => {
    const pedidos: [string, string | undefined, unknown][] = []
    const servidor = criarServidorDaConta(async (endereco, opcoes) => {
      expect(opcoes).toMatchObject({ credentials: 'same-origin', cache: 'no-store' })
      pedidos.push([String(endereco), opcoes?.method, typeof opcoes?.body === 'string' ? JSON.parse(opcoes.body) : undefined])
      return new Response('{"versao":4,"partidas":[],"testes":true}', { headers: { 'Content-Type': 'application/json' } })
    })
    expect(await servidor.abrir('comprovante', 'nonce')).toMatchObject({ testes: true })
    expect(await servidor.guardar('p1', 3, 'conteudo')).toBe(4)
    await servidor.excluir('p1'); await servidor.sair(); await servidor.apagarConta()
    expect(pedidos).toEqual([
      ['/api/sessao', 'POST', { comprovante: 'comprovante', nonce: 'nonce' }],
      ['/api/partidas/p1', 'PUT', { versaoBase: 3, conteudo: 'conteudo' }],
      ['/api/partidas/p1', 'DELETE', undefined], ['/api/sessao', 'DELETE', undefined], ['/api/conta', 'DELETE', undefined],
    ])
  })
  const responder = (corpo: string, status: number, tipo = 'application/json') => criarServidorDaConta(async () => new Response(corpo, { status, headers: { 'Content-Type': tipo } }))
  it.each([[401, 'sem-sessao'], [409, 'conflito'], [422, 'recusado'], [500, 'indisponivel']] as const)('traduz %i em %s', async (status, motivo) => {
    await expect(responder('{"erro":"x"}', status).listar()).rejects.toMatchObject({ motivo })
  })
  it('verificar sem login pede para entrar, mesmo com resposta normal', async () => {
    await expect(responder('{"semSessao":true}', 200).verificar()).rejects.toMatchObject({ motivo: 'sem-sessao' })
    expect(await responder('{"testes":true}', 200).verificar()).toEqual({ testes: true })
  })
  it('reconhece site sem servidor e falta de internet', async () => {
    await expect(responder('<!doctype html>', 200, 'text/html').verificar()).rejects.toMatchObject({ motivo: 'indisponivel' })
    await expect(criarServidorDaConta(async () => { throw new TypeError() }).verificar()).rejects.toMatchObject({ motivo: 'sem-conexao' })
  })
})
