import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ID_PUBLICO_DO_CLIENTE } from '../fonte/funcionalidades/conta/idDoCliente'
import type { Ambiente, Armazenamento } from './contratos'
import servidor, { ContaDoJogador, MedicoesDoJogo, podeUsarTestes } from './indice'
import { LIMITE_DE_ENVIOS_POR_DIA } from './medicoes'
import { obterDia, somarDias, type DadosDoPainel, type DiaDaMedicao } from '../fonte/funcionalidades/medicao/contratoDaMedicao'

const SITE = 'https://jogo.exemplo'
const algoritmo = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
let par: CryptoKeyPair
let bancos: Map<string, Map<string, unknown>>
let ambiente: Ambiente
let medicoes: Map<string, unknown>
let alarme: number | null = null
let idasAoGoogle = 0
let emissao = 0

const base64 = (dados: Uint8Array) => btoa(String.fromCharCode(...dados)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const codificar = (dados: object) => base64(new TextEncoder().encode(JSON.stringify(dados)))
async function assinar(ajustes: object = {}) {
  const conteudo = `${codificar({ alg: 'RS256', kid: 'um' })}.${codificar({ iss: 'https://accounts.google.com', aud: ID_PUBLICO_DO_CLIENTE,
    sub: '123', nonce: 'n1', exp: Date.now() / 1000 + 3600, name: 'Ana', jti: String(++emissao), email: 'ana@exemplo.com', email_verified: true, ...ajustes })}`
  return `${conteudo}.${base64(new Uint8Array(await crypto.subtle.sign(algoritmo, par.privateKey, new TextEncoder().encode(conteudo))))}`
}

function criarArmazenamento(itens: Map<string, unknown>): Armazenamento {
  return {
    get: async <T>(chave: string) => structuredClone(itens.get(chave)) as T | undefined,
    put: async (chave, valor) => { itens.set(chave, structuredClone(valor)) },
    list: async <T>({ prefix }: { prefix: string }) => new Map([...itens].filter(([chave]) => chave.startsWith(prefix))) as Map<string, T>,
    delete: async chave => itens.delete(chave),
    deleteAll: async () => { itens.clear() },
    getAlarm: async () => alarme,
    setAlarm: async quando => { alarme = quando },
  }
}
const chamar = (caminho: string, metodo = 'GET', { cookie = '', corpo, origem = SITE }: { cookie?: string; corpo?: unknown; origem?: string } = {}) =>
  servidor.fetch(new Request(SITE + caminho, { method: metodo, headers: { Cookie: cookie, Origin: origem, 'Content-Type': 'application/json' },
    ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }) }), ambiente)
async function entrar(ajustes: object = {}) {
  const resposta = await chamar('/api/sessao', 'POST', { corpo: { comprovante: await assinar(ajustes), nonce: 'n1' } })
  return { resposta, cookie: resposta.headers.get('Set-Cookie')?.split(';')[0] ?? '' }
}
const guardar = (cookie: string, versaoBase: number, conteudo: string, id = 'p1') => chamar(`/api/partidas/${id}`, 'PUT', { cookie, corpo: { versaoBase, conteudo } })

beforeAll(async () => {
  par = await crypto.subtle.generateKey({ ...algoritmo, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify'])
  const chaves = { keys: [{ ...await crypto.subtle.exportKey('jwk', par.publicKey), kid: 'um' }] }
  vi.stubGlobal('fetch', async () => { idasAoGoogle++; return Response.json(chaves) })
})
beforeEach(() => {
  bancos = new Map()
  const ids = new Map<string, string>()
  medicoes = new Map()
  alarme = null
  ambiente = {
    MEDICOES: { idFromName: nome => nome, idFromString: id => id, get: () => new MedicoesDoJogo({ storage: criarArmazenamento(medicoes) }) },
    EMAILS_DO_MODO_DE_TESTES: 'Dona@exemplo.com , outra@exemplo.com',
    CONTAS: {
      idFromName(nome) { if (!ids.has(nome)) ids.set(nome, String(ids.size + 1).padStart(64, '0')); return ids.get(nome)! },
      idFromString(id) { if (![...ids.values()].includes(id)) throw new TypeError('ID inválido'); return id },
      get(id) {
        const chave = id.toString()
        if (!bancos.has(chave)) bancos.set(chave, new Map())
        return new ContaDoJogador({ storage: criarArmazenamento(bancos.get(chave)!) })
      },
    },
  }
})

describe('sessão', () => {
  it('troca o comprovante do Google por um cookie que a página não lê', async () => {
    const { resposta, cookie } = await entrar()
    expect(resposta.status).toBe(200)
    expect(resposta.headers.get('Set-Cookie')).toMatch(/^__Host-paralaxe=.+; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Strict$/)
    expect(await (await chamar('/api/sessao', 'GET', { cookie })).json()).toEqual({ testes: false })
  })
  it('não guarda nome, e-mail nem o segredo da sessão', async () => {
    const { cookie } = await entrar()
    const guardado = JSON.stringify([...bancos.values()].map(banco => [...banco]))
    for (const proibido of ['Ana', 'ana@exemplo.com', cookie.split('.')[1]!]) expect(guardado).not.toContain(proibido)
  })
  it('recusa comprovante de outro jogo, pedido incompleto e quem não entrou', async () => {
    expect((await entrar({ aud: 'outro' })).resposta.status).toBe(401)
    expect((await chamar('/api/sessao', 'POST', { corpo: {} })).status).toBe(400)
    for (const cookie of ['', '__Host-paralaxe=lixo', `__Host-paralaxe=${'a'.repeat(64)}.${'b'.repeat(64)}`]) expect((await chamar('/api/partidas', 'GET', { cookie })).status).toBe(401)
    const { cookie } = await entrar()
    expect((await chamar('/api/partidas', 'GET', { cookie: `${cookie.split('.')[0]}.${'b'.repeat(64)}` })).status).toBe(401)
  })
  it('aceita cada comprovante uma vez só, mesmo com a assinatura escrita de outro jeito', async () => {
    const comprovante = await assinar()
    const abrir = (texto: string) => chamar('/api/sessao', 'POST', { corpo: { comprovante: texto, nonce: 'n1' } })
    expect((await abrir(comprovante)).status).toBe(200)
    const repetida = await abrir(comprovante)
    expect([repetida.status, repetida.headers.get('Set-Cookie')]).toEqual([401, null])
    expect((await abrir(`${comprovante}==`)).status).toBe(401)
    expect((await entrar()).resposta.status).toBe(200)
  })
  it('não consulta o Google por pedidos inventados e reaproveita as chaves', async () => {
    await entrar()
    const antes = idasAoGoogle
    for (const comprovante of ['lixo', 'a.b.c', await assinar({ aud: 'outro' }), await assinar({ exp: 1 })]) {
      expect((await chamar('/api/sessao', 'POST', { corpo: { comprovante, nonce: 'n1' } })).status).toBe(401)
    }
    await entrar()
    expect(idasAoGoogle).toBe(antes)
  })
  it('para de ler um corpo grande demais, mesmo sem tamanho declarado', async () => {
    for (const [caminho, metodo, limite] of [['/api/sessao', 'POST', 10_000], ['/api/partidas/p1', 'PUT', 2_000_000]] as const) {
      let enviados = 0
      const body = new ReadableStream<Uint8Array>({ pull(controle) { enviados += 100_000; controle.enqueue(new Uint8Array(100_000).fill(32)) } })
      const resposta = await servidor.fetch(new Request(SITE + caminho, { method: metodo, body, duplex: 'half',
        headers: { Origin: SITE, 'Content-Type': 'application/json', Cookie: `__Host-paralaxe=${'a'.repeat(64)}.${'b'.repeat(64)}` } } as RequestInit), ambiente)
      expect(resposta.status).toBe(400)
      expect(enviados).toBeLessThanOrEqual(limite + 300_000)
    }
  })
  it('recusa pedidos vindos de outras páginas e vence depois de 90 dias', async () => {
    const { cookie } = await entrar()
    expect((await chamar('/api/conta', 'DELETE', { cookie, origem: 'https://malicioso.exemplo' })).status).toBe(403)
    vi.useFakeTimers({ now: Date.now() + 91 * 86_400_000, toFake: ['Date'] })
    expect((await chamar('/api/sessao', 'GET', { cookie })).status).toBe(401)
    vi.useRealTimers()
  })
  it('quem nunca entrou recebe uma resposta normal ao perguntar pela sessão', async () => {
    const resposta = await chamar('/api/sessao')
    expect([resposta.status, await resposta.json()]).toEqual([200, { semSessao: true }])
  })
  it('sair encerra só a sessão deste aparelho', async () => {
    const [um, dois] = [await entrar(), await entrar()]
    expect((await chamar('/api/sessao', 'DELETE', { cookie: um.cookie })).status).toBe(200)
    expect((await chamar('/api/sessao', 'GET', { cookie: um.cookie })).status).toBe(401)
    expect((await chamar('/api/sessao', 'GET', { cookie: dois.cookie })).status).toBe(200)
  })
})

describe('modo de testes', () => {
  it('só libera e-mails confirmados que estão no segredo', async () => {
    expect(await (await entrar({ email: 'dona@Exemplo.com' })).resposta.json()).toEqual({ testes: true })
    expect(await (await entrar({ email: 'dona@exemplo.com', email_verified: false })).resposta.json()).toEqual({ testes: false })
    expect(podeUsarTestes('ana@exemplo.com', undefined)).toBe(false)
    expect(podeUsarTestes('', ' , ')).toBe(false)
  })
})

describe('personagens na conta', () => {
  it('guarda, devolve e isola uma conta da outra', async () => {
    const [ana, beto] = [await entrar(), await entrar({ sub: '456' })]
    expect(await (await guardar(ana.cookie, 0, 'a')).json()).toEqual({ versao: 1 })
    expect(await (await chamar('/api/partidas', 'GET', { cookie: ana.cookie })).json()).toEqual({ partidas: [{ id: 'p1', versao: 1, conteudo: 'a' }] })
    expect(await (await chamar('/api/partidas', 'GET', { cookie: beto.cookie })).json()).toEqual({ partidas: [] })
  })
  it('não deixa um aparelho atrasado apagar o avanço de outro', async () => {
    const { cookie } = await entrar()
    await guardar(cookie, 0, 'a')
    expect((await guardar(cookie, 1, 'b')).status).toBe(200)
    expect((await guardar(cookie, 1, 'atrasado')).status).toBe(409)
    expect(await (await guardar(cookie, 1, 'b')).json()).toEqual({ versao: 2 })
  })
  it('limita tamanho, quantidade e formato', async () => {
    const { cookie } = await entrar()
    expect((await guardar(cookie, 0, 'x'.repeat(1_000_001))).status).toBe(413)
    expect((await guardar(cookie, -1, 'a')).status).toBe(400)
    expect((await guardar(cookie, 0, 'a', '..%2Fsessoes')).status).toBe(404)
    for (let i = 0; i < 30; i++) await guardar(cookie, 0, 'a', `p${i}`)
    expect((await guardar(cookie, 0, 'a', 'mais-um')).status).toBe(422)
    expect((await chamar('/api/partidas', 'POST', { cookie })).status).toBe(405)
  })
  it('exclui só o personagem pedido, da própria conta, sem encerrar a sessão', async () => {
    const [ana, beto] = [await entrar(), await entrar({ sub: '456' })]
    for (const { cookie } of [ana, beto]) for (const id of ['p1', 'p2']) await guardar(cookie, 0, 'a', id)
    expect((await chamar('/api/partidas/p1', 'DELETE', { cookie: ana.cookie, origem: 'https://outro.exemplo' })).status).toBe(403)
    expect((await chamar('/api/partidas/p1', 'DELETE')).status).toBe(401)
    const resposta = await chamar('/api/partidas/p1', 'DELETE', { cookie: ana.cookie })
    expect(resposta.status).toBe(200)
    expect(resposta.headers.get('Set-Cookie')).toBeNull()
    const ids = async (cookie: string) => (await (await chamar('/api/partidas', 'GET', { cookie })).json() as { partidas: { id: string }[] }).partidas.map(item => item.id)
    expect(await ids(ana.cookie)).toEqual(['p2'])
    expect(await ids(beto.cookie)).toEqual(['p1', 'p2'])
  })
  it('apagar a conta remove personagens e sessões, mas o login já usado segue sem valer', async () => {
    const comprovante = await assinar()
    const abrir = () => chamar('/api/sessao', 'POST', { corpo: { comprovante, nonce: 'n1' } })
    const cookie = (await abrir()).headers.get('Set-Cookie')!.split(';')[0]!
    await guardar(cookie, 0, 'a')
    expect((await chamar('/api/conta', 'DELETE', { cookie })).status).toBe(200)
    expect([...bancos.values()].map(banco => [...banco.keys()])).toEqual([['comprovantes']])
    expect((await abrir()).status).toBe(401)
  })
})

describe('contagem de uso', () => {
  const envio = { visita: 'a'.repeat(16), tela: 'atividades', aparelho: 'celular', conta: false, versao: '0.33', chegou: true, primeiraDoDia: true, novo: true,
    retornos: [], tutorial: [0], telas: { atividades: [120, 2] }, erros: {} }
  const medir = (ajustes: object = {}, opcoes: object = {}) => chamar('/api/medicao', 'POST', { corpo: { ...envio, ...ajustes }, ...opcoes })
  const dona = async () => (await entrar({ sub: 'dona', email: 'dona@exemplo.com' })).cookie
  const verPainel = async () => await (await chamar('/api/painel', 'GET', { cookie: await dona() })).json() as DadosDoPainel
  const hoje = () => obterDia(Date.now())

  it('soma os envios do dia e sabe quem está online', async () => {
    expect(await (await medir()).json()).toEqual({ parar: false })
    await medir({ visita: 'b'.repeat(16), tela: 'cartas', conta: true, novo: false, tutorial: [], retornos: [7], telas: { atividades: [30, 1], cartas: [10, 1] } })
    await medir({ chegou: false, primeiraDoDia: false, novo: false, tutorial: [1], erros: { cartas: 2 } })
    const painel = await verPainel()
    expect(painel.online).toEqual({ total: 2, telas: { atividades: 1, cartas: 1 } })
    expect(painel.dias[hoje()]).toEqual({ envios: 3, visitas: 2, pessoas: 2, novos: 1, comConta: 1, aparelhos: { celular: 2 }, versoes: { '0.33': 2 },
      retornos: { 7: 1 }, tutorial: { 0: 1, 1: 1 }, telas: { atividades: [270, 5], cartas: [10, 1] }, erros: { cartas: 2 } })
  })
  it('o painel só abre para o e-mail do segredo', async () => {
    await medir()
    const { cookie } = await entrar()
    expect((await chamar('/api/painel', 'GET', { cookie })).status).toBe(404)
    expect((await chamar('/api/painel')).status).toBe(401)
    expect((await chamar('/api/painel', 'GET', { cookie: `__Host-paralaxe=${'a'.repeat(64)}.${'b'.repeat(64)}` })).status).toBe(401)
    ambiente.EMAILS_DO_MODO_DE_TESTES = ''
    expect((await chamar('/api/painel', 'GET', { cookie: await dona() })).status).toBe(404)
  })
  it('quem sai deixa de contar como online, e o código da visita é apagado', async () => {
    await medir()
    await medir({ tela: null, chegou: false })
    expect((await verPainel()).online.total).toBe(0)
    expect(JSON.stringify([...medicoes])).not.toContain(envio.visita)
    await medir({ chegou: false })
    expect(alarme).toBeGreaterThan(Date.now())
    vi.useFakeTimers({ now: Date.now() + 7 * 60_000, toFake: ['Date'] })
    await new MedicoesDoJogo({ storage: criarArmazenamento(medicoes) }).alarm()
    vi.useRealTimers()
    expect(JSON.stringify([...medicoes])).not.toContain(envio.visita)
  })
  it('recusa o que não conhece e corta exageros', async () => {
    for (const ruim of [{ visita: 'x' }, { tela: 'inventada' }, { aparelho: 'geladeira' }, { versao: '<b>' }]) expect((await medir(ruim)).status).toBe(400)
    expect((await chamar('/api/medicao', 'POST', { corpo: 'texto' })).status).toBe(400)
    expect((await medir({ lixo: 'x'.repeat(6_000) })).status).toBe(400)
    expect(medicoes.size).toBe(0)
    await medir({ telas: { atividades: [9e9, -5], cartas: [100, 1e9], inventada: [1, 1], __proto__: [1, 1] }, tutorial: [9, 0, 0], retornos: [2], email: 'ana@exemplo.com' })
    const dia = (await verPainel()).dias[hoje()]!
    expect([dia.telas, dia.tutorial, dia.retornos]).toEqual([{ atividades: [900, 0], cartas: [0, 200] }, { 0: 1 }, {}])
    expect(JSON.stringify([...medicoes])).not.toContain('ana@')
  })
  it('aceita o site e o aplicativo, e mais ninguém', async () => {
    expect((await medir({}, { origem: 'https://outro.exemplo' })).status).toBe(403)
    const doAplicativo = { origem: 'https://localhost' }
    const aviso = await chamar('/api/medicao', 'OPTIONS', doAplicativo)
    expect([aviso.status, aviso.headers.get('Access-Control-Allow-Origin')]).toEqual([204, 'https://localhost'])
    expect((await medir({}, doAplicativo)).headers.get('Access-Control-Allow-Origin')).toBe('https://localhost')
    // A permissão vale só para a contagem: a conta segue fechada para outras origens.
    expect((await chamar('/api/conta', 'DELETE', doAplicativo)).status).toBe(403)
    expect((await chamar('/api/painel', 'GET', { ...doAplicativo, cookie: await dona() })).headers.get('Access-Control-Allow-Origin')).toBeNull()
  })
  it('esquece dias antigos e para no limite diário sem gastar mais armazenamento', async () => {
    await medir()
    const dia = medicoes.get(`dia:${hoje()}`) as DiaDaMedicao
    medicoes = new Map([[`dia:${somarDias(hoje(), -121)}`, dia], [`dia:${somarDias(hoje(), -119)}`, dia]])
    await medir()
    expect([...medicoes.keys()].filter(chave => chave.startsWith('dia:'))).toEqual([`dia:${somarDias(hoje(), -119)}`, `dia:${hoje()}`])
    medicoes.set(`dia:${hoje()}`, { ...dia, envios: LIMITE_DE_ENVIOS_POR_DIA })
    expect(await (await medir()).json()).toEqual({ parar: true })
    expect((await verPainel()).cheio).toBe(true)
    const buscar = vi.spyOn(ambiente.MEDICOES, 'get')
    expect(await (await medir()).json()).toEqual({ parar: true })
    expect(buscar).not.toHaveBeenCalled()
  })
})
