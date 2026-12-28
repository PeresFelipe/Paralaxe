// @vitest-environment happy-dom
/** @file Convidado, conta Google e troca de aparelho do começo ao fim, com o servidor simulado na rede. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, VERSAO_DO_CONTEUDO } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import type { RepositorioDePartidasLocais } from '@paralaxe/interface'
import { lerBackupDePartidas, serializarBackupDePartidas } from '@paralaxe/persistencia'
import type { AcessoDoJogador } from '@/funcionalidades/conta/acessoDoJogador'
import { CHAVE_DA_CONTA, type RetornoDoGoogle } from '@/funcionalidades/conta/contaGoogle'
import EntradaDoJogo from './EntradaDoJogo'

/** O jogo em si tem os próprios testes; aqui interessa o que a entrada entrega para ele. */
interface Entregue { repositorioDePartidas: RepositorioDePartidasLocais; acesso: AcessoDoJogador; aoSairDoAcesso: () => void }
const janela = vi.hoisted(() => ({ entregue: null as unknown }))
vi.mock('./Aplicativo', () => ({ default: (entregue: Entregue) => { janela.entregue = entregue; return <p>jogo aberto</p> } }))
const jogo = () => janela.entregue as Entregue
const ANA = { id: 'ana', nome: 'Ana', email: 'ana@example.com', foto: null }
vi.mock('@/funcionalidades/conta/contaGoogle', async original => ({ ...await original<object>(), obterDisponibilidadeDoGoogle: () => 'pronto', confirmarContaGoogle: async () => ANA }))

function criarPartida(id: string, xp = 0): PartidaLocal {
  const partida = criarPartidaLocal({ idDaPartida: id, criadoEm: '2026-01-01T00:00:00.000Z', versaoDoConteudo: VERSAO_DO_CONTEUDO, nomeDoPersonagem: 'Aedan',
    classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS.find(item => item.id === 'nenhum')! })
  return { ...partida, personagem: { ...partida.personagem, xp } }
}

/** Um aparelho: os próprios personagens e as próprias anotações do navegador. */
function criarAparelho(...partidas: PartidaLocal[]) {
  const saves = new Map(partidas.map(partida => [partida.idDaPartida, partida])), itens = new Map<string, string>()
  const repositorio: RepositorioDePartidasLocais = {
    listar: async () => [...saves.values()], obter: async id => saves.get(id) ?? null,
    salvar: async partida => { saves.set(partida.idDaPartida, structuredClone(partida)) }, excluir: async id => { saves.delete(id) },
  }
  const armazenamento = { getItem: (chave: string) => itens.get(chave) ?? null, setItem: (chave: string, valor: string) => { itens.set(chave, valor) }, removeItem: (chave: string) => { itens.delete(chave) } }
  return { repositorio, armazenamento, itens, xp: (id: string) => saves.get(id)?.personagem.xp }
}

/** O servidor da conta visto pela rede: mesmos endereços, respostas e recusa de versão do verdadeiro. */
function criarServidor() {
  const guardadas = new Map<string, { versao: number; conteudo: string }>()
  const estado = { noAr: true, sessao: false, pedidos: [] as string[], recusar: '' }
  const responder = (dados: object, status = 200) => new Response(JSON.stringify(dados), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } })
  const buscar = async (endereco: string, { method = 'GET', body }: { method?: string; body?: string } = {}) => {
    const [, , recurso = '', id = ''] = endereco.split('/'), pedido = `${method} ${recurso}`
    estado.pedidos.push(pedido)
    if (!estado.noAr) throw new TypeError('sem rede')
    if (estado.recusar === pedido) return responder({ erro: 'Falha no servidor.' }, 500)
    if (recurso === 'sessao') {
      if (method === 'POST') estado.sessao = true
      if (method === 'DELETE') estado.sessao = false
      return responder(estado.sessao || method === 'DELETE' ? { testes: false } : { semSessao: true })
    }
    if (!estado.sessao) return responder({ erro: 'Entre com o Google.' }, 401)
    if (recurso === 'conta') { guardadas.clear(); estado.sessao = false; return responder({}) }
    if (method === 'GET') return responder({ partidas: Array.from(guardadas, ([idGuardado, partida]) => ({ id: idGuardado, ...partida })) })
    if (method === 'DELETE') { guardadas.delete(id); return responder({}) }
    const { versaoBase, conteudo } = JSON.parse(body!) as { versaoBase: number; conteudo: string }
    if ((guardadas.get(id)?.versao ?? 0) !== versaoBase) return responder({ erro: 'Outro aparelho.' }, 409)
    guardadas.set(id, { versao: versaoBase + 1, conteudo })
    return responder({ versao: versaoBase + 1 })
  }
  return { estado, guardadas, buscar, xp: (id: string) => guardadas.has(id) ? lerBackupDePartidas(guardadas.get(id)!.conteudo)[0]!.personagem.xp : undefined }
}

const VOLTOU_DO_GOOGLE: RetornoDoGoogle = { tipo: 'comprovante', comprovante: 'x', nonce: 'y' }
let servidor: ReturnType<typeof criarServidor>
let raiz: Root | null = null
let pagina: HTMLElement
const esperar = () => act(async () => { for (let i = 0; i < 40; i++) await Promise.resolve(); await new Promise(resolver => { setTimeout(resolver, 0) }) })

async function fechar() { await act(async () => { raiz?.unmount() }); raiz = null }
async function abrir(aparelho: ReturnType<typeof criarAparelho>, retornoDoGoogle: RetornoDoGoogle | null = null) {
  await fechar()
  janela.entregue = null
  vi.stubGlobal('localStorage', aparelho.armazenamento)
  Object.defineProperty(window, 'localStorage', { configurable: true, value: aparelho.armazenamento })
  pagina = document.createElement('div')
  raiz = createRoot(pagina)
  await act(async () => { raiz!.render(<EntradaDoJogo repositorioDePartidas={aparelho.repositorio} serializarBackup={serializarBackupDePartidas} lerBackup={lerBackupDePartidas} retornoDoGoogle={retornoDoGoogle} />) })
  await esperar()
}
async function tocar(rotulo: string) {
  const botao = [...pagina.querySelectorAll('button')].find(item => (item.getAttribute('aria-label') ?? item.textContent)?.trim() === rotulo)
  if (!botao) throw new Error(`Sem o botão "${rotulo}" em: ${pagina.textContent}`)
  await act(async () => { botao.click() })
  await esperar()
}
/** Joga um pouco: grava e envia para a conta. */
async function jogar(id: string, xp: number) {
  await act(async () => { await jogo().repositorioDePartidas.salvar(criarPartida(id, xp)); await jogo().acesso.saveNaConta?.aoSalvar() })
}
/** Primeiro aparelho com um personagem já guardado na conta. */
async function criarAparelhoComConta() {
  const aparelho = criarAparelho(criarPartida('p1', 5))
  await abrir(aparelho, VOLTOU_DO_GOOGLE)
  await tocar('Levar para a conta')
  return aparelho
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  servidor = criarServidor()
  vi.stubGlobal('fetch', servidor.buscar)
})
afterEach(async () => { await fechar(); vi.unstubAllGlobals() })

describe('convidado', () => {
  it('joga só no navegador: nada é enviado e partidas de teste ficam escondidas', async () => {
    const aparelho = criarAparelho(criarPartida('p1'), { ...criarPartida('teste'), depuracao: { idDaPartidaOriginal: 'p1' } })
    await abrir(aparelho)
    await tocar('Entrar como convidado')
    expect([jogo().acesso.conta, jogo().acesso.saveNaConta]).toEqual([null, null])
    expect((await jogo().repositorioDePartidas.listar()).map(({ idDaPartida }) => idDaPartida)).toEqual(['p1'])
    await jogar('p1', 30)
    expect([aparelho.xp('p1'), servidor.guardadas.size, servidor.estado.pedidos.filter(pedido => !pedido.endsWith('sessao'))]).toEqual([30, 0, []])
  })
  it('se o Google recusar, explica e continua dando para entrar', async () => {
    await abrir(criarAparelho(), { tipo: 'erro', mensagem: 'Entrada cancelada.' })
    expect(pagina.querySelector('[role=alert]')?.textContent).toBe('Entrada cancelada.')
    await tocar('Entrar como convidado')
    expect(pagina.textContent).toBe('jogo aberto')
  })
})

describe('primeira entrada com a conta', () => {
  it('pergunta antes de levar os personagens e só então envia', async () => {
    const aparelho = criarAparelho(criarPartida('p1', 5))
    await abrir(aparelho, VOLTOU_DO_GOOGLE)
    expect(pagina.textContent).toContain('Levar seus personagens para a conta?')
    expect(servidor.guardadas.size).toBe(0)
    await tocar('Levar para a conta')
    expect([pagina.textContent, servidor.xp('p1'), jogo().acesso.conta?.nome]).toEqual(['jogo aberto', 5, 'Ana'])
  })
  it('respeita quem prefere deixar só no navegador e permite levar depois', async () => {
    await abrir(criarAparelho(criarPartida('p1', 5)), VOLTOU_DO_GOOGLE)
    await tocar('Deixar só neste navegador')
    expect([servidor.guardadas.size, jogo().acesso.saveNaConta?.soDoNavegador]).toEqual([0, 1])
    await act(async () => { jogo().acesso.saveNaConta!.aoLevar() })
    await esperar()
    expect([servidor.xp('p1'), jogo().acesso.saveNaConta?.soDoNavegador]).toEqual([5, 0])
  })
  it('com o servidor fora do ar, abre com o save do navegador e avisa', async () => {
    servidor.estado.noAr = false
    const aparelho = criarAparelho(criarPartida('p1', 5))
    await abrir(aparelho, VOLTOU_DO_GOOGLE)
    expect([pagina.textContent, jogo().acesso.saveNaConta?.situacao, aparelho.xp('p1')]).toEqual(['jogo aberto', 'sem-conexao', 5])
  })
})

describe('troca de aparelho', () => {
  it('continua no segundo aparelho e o primeiro recebe o avanço', async () => {
    const celular = await criarAparelhoComConta(), computador = criarAparelho()
    await abrir(computador, VOLTOU_DO_GOOGLE)
    expect([pagina.textContent, computador.xp('p1')]).toEqual(['jogo aberto', 5])
    await jogar('p1', 40)
    await abrir(celular)
    await tocar('Continuar')
    expect([celular.xp('p1'), servidor.xp('p1')]).toEqual([40, 40])
  })

  it.each([['navegador', 'Manter este: o que está neste navegador', 90], ['conta', 'Manter este: o que está na sua conta', 40]] as const)('se avançou nos dois, pergunta e mantém o do lado escolhido: %s', async (_lado, botao, esperado) => {
    const celular = await criarAparelhoComConta()
    // O celular avança sem internet enquanto o computador guarda na conta.
    servidor.estado.noAr = false
    await jogar('p1', 90)
    await fechar()
    servidor.estado.noAr = true
    await abrir(criarAparelho(), VOLTOU_DO_GOOGLE)
    await jogar('p1', 40)
    await abrir(celular)
    await tocar('Continuar')
    expect(pagina.textContent).toContain('Qual Aedan você quer manter?')
    // Até a escolha, os dois lados continuam inteiros, mesmo se a internet cair no meio.
    expect([celular.xp('p1'), servidor.xp('p1')]).toEqual([90, 40])
    if (_lado === 'navegador') {
      servidor.estado.noAr = false
      await tocar(botao)
      expect(pagina.querySelector('[role=alert]')?.textContent).toContain('tente de novo')
      expect([celular.xp('p1'), servidor.xp('p1')]).toEqual([90, 40])
      servidor.estado.noAr = true
    }
    await tocar(botao)
    expect([pagina.textContent, celular.xp('p1'), servidor.xp('p1')]).toEqual(['jogo aberto', esperado, esperado])
  })

  it('voltar para a entrada envia o que faltava antes de entrar de novo', async () => {
    const aparelho = await criarAparelhoComConta()
    await act(async () => { await jogo().repositorioDePartidas.salvar(criarPartida('p1', 60)); jogo().aoSairDoAcesso() })
    await esperar()
    expect(servidor.xp('p1')).toBe(60)
    await tocar('Continuar')
    expect([pagina.textContent, aparelho.xp('p1')]).toEqual(['jogo aberto', 60])
  })
})

describe('sair e apagar a conta', () => {
  it('desconectar guarda o que faltava, mantém o personagem aberto e para de enviar', async () => {
    const aparelho = await criarAparelhoComConta()
    await act(async () => { await jogo().repositorioDePartidas.salvar(criarPartida('p1', 60)); jogo().acesso.aoDesconectar() })
    await esperar()
    expect([pagina.textContent, jogo().acesso.conta, servidor.xp('p1'), servidor.estado.sessao, aparelho.itens.has(CHAVE_DA_CONTA)]).toEqual(['jogo aberto', null, 60, false, false])
    await jogar('p1', 80)
    expect([aparelho.xp('p1'), servidor.xp('p1')]).toEqual([80, 60])
  })
  it('se apagar a conta falhar, continua conectado e guardando', async () => {
    await criarAparelhoComConta()
    servidor.estado.recusar = 'DELETE conta'
    await act(async () => { await expect(jogo().acesso.saveNaConta!.aoApagar()).rejects.toThrow('Falha no servidor.') })
    expect(jogo().acesso.conta?.id).toBe('ana')
    await jogar('p1', 70)
    expect(servidor.xp('p1')).toBe(70)
  })
  it('apagar a conta limpa o servidor e deixa o personagem no navegador', async () => {
    const aparelho = await criarAparelhoComConta()
    await act(async () => { await jogo().acesso.saveNaConta!.aoApagar() })
    expect([servidor.guardadas.size, aparelho.xp('p1'), jogo().acesso.conta]).toEqual([0, 5, null])
  })
})
