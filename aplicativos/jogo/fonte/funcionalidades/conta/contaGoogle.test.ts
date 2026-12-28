import { beforeAll, describe, expect, it } from 'vitest'
import {
  CHAVE_DA_CONTA, CHAVE_DO_PEDIDO, confirmarContaGoogle, criarMemoriaDaConta, lerRetornoDoGoogle, obterDisponibilidadeDoGoogle,
  prepararEntradaComGoogle, type Armazenamento,
} from './contaGoogle'

const CLIENTE = 'cliente-de-teste.apps.googleusercontent.com'
const AGORA = Date.parse('2026-12-23T12:00:00Z')
const FOTO = 'https://lh3.googleusercontent.com/a/foto=s96-c'
const algoritmo = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
let par: CryptoKeyPair
let outroPar: CryptoKeyPair
let chaves: string

function criarArmazenamento(): Armazenamento & { itens: Map<string, string> } {
  const itens = new Map<string, string>()
  return { itens, getItem: chave => itens.get(chave) ?? null, setItem: (chave, valor) => { itens.set(chave, valor) }, removeItem: chave => { itens.delete(chave) } }
}
const base64 = (dados: Uint8Array) => btoa(String.fromCharCode(...dados)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const codificar = (dados: object) => base64(new TextEncoder().encode(JSON.stringify(dados)))
const buscar = (async () => new Response(chaves)) as typeof fetch

async function assinar(ajustes: object = {}, { chave = par.privateKey, cabecalho = {} }: { chave?: CryptoKey; cabecalho?: object } = {}) {
  const conteudo = `${codificar({ alg: 'RS256', kid: 'um', ...cabecalho })}.${codificar({
    iss: 'https://accounts.google.com', aud: CLIENTE, sub: '123', nonce: 'n1', exp: AGORA / 1000 + 3600,
    name: 'João Viajante', email: 'joao@exemplo.com', email_verified: true, picture: FOTO, ...ajustes })}`
  return `${conteudo}.${base64(new Uint8Array(await crypto.subtle.sign(algoritmo, chave, new TextEncoder().encode(conteudo))))}`
}

beforeAll(async () => {
  const gerar = () => crypto.subtle.generateKey({ ...algoritmo, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify'])
  ;[par, outroPar] = await Promise.all([gerar(), gerar()])
  chaves = JSON.stringify({ keys: [{ ...await crypto.subtle.exportKey('jwk', par.publicKey), kid: 'um' }] })
})

describe('pedido ao Google', () => {
  it('pede só o perfil e volta para a origem do jogo', () => {
    const sessao = criarArmazenamento()
    const endereco = new URL(prepararEntradaComGoogle(CLIENTE, 'https://jogo.exemplo', sessao, AGORA))
    expect(endereco.origin + endereco.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth')
    expect(endereco.searchParams.get('scope')).toBe('openid email profile')
    expect(endereco.searchParams.get('response_type')).toBe('id_token')
    expect(endereco.searchParams.get('redirect_uri')).toBe('https://jogo.exemplo/')
    const pedido = JSON.parse(sessao.itens.get(CHAVE_DO_PEDIDO)!)
    expect(endereco.searchParams.get('state')).toBe(pedido.estado)
    expect(endereco.searchParams.get('nonce')).toBe(pedido.nonce)
  })

  it('aceita a resposta do próprio pedido uma única vez', () => {
    const sessao = criarArmazenamento()
    const estado = new URL(prepararEntradaComGoogle(CLIENTE, 'https://jogo.exemplo', sessao, AGORA)).searchParams.get('state')!
    const fragmento = `#state=${estado}&id_token=abc`
    expect(lerRetornoDoGoogle(fragmento, () => sessao, AGORA)).toMatchObject({ tipo: 'comprovante', comprovante: 'abc' })
    expect(lerRetornoDoGoogle(fragmento, () => sessao, AGORA)).toMatchObject({ tipo: 'erro' })
  })

  it('recusa resposta forjada, vencida ou cancelada e ignora endereços comuns', () => {
    const sessao = criarArmazenamento()
    const pedir = () => new URL(prepararEntradaComGoogle(CLIENTE, 'https://jogo.exemplo', sessao, AGORA)).searchParams.get('state')!
    pedir()
    expect(lerRetornoDoGoogle('#state=outro&id_token=abc', () => sessao, AGORA)).toMatchObject({ tipo: 'erro' })
    expect(lerRetornoDoGoogle(`#state=${pedir()}&id_token=abc`, () => sessao, AGORA + 11 * 60_000)).toMatchObject({ tipo: 'erro' })
    expect(lerRetornoDoGoogle(`#state=${pedir()}&error=access_denied`, () => sessao, AGORA)).toEqual({ tipo: 'erro', mensagem: 'Você cancelou a entrada com Google.' })
    expect(lerRetornoDoGoogle('#acesso-formulario', () => sessao, AGORA)).toBeNull()
    expect(lerRetornoDoGoogle('', () => sessao, AGORA)).toBeNull()
  })
})

describe('comprovante do Google', () => {
  it('aceita um comprovante válido e devolve só o perfil', async () => {
    await expect(confirmarContaGoogle(await assinar(), 'n1', CLIENTE, buscar, AGORA)).resolves
      .toEqual({ id: '123', nome: 'João Viajante', email: 'joao@exemplo.com', foto: FOTO })
  })

  it.each([
    ['outro jogo', { aud: 'outro' }], ['outro emissor', { iss: 'https://malicioso.exemplo' }], ['outro pedido', { nonce: 'n2' }],
    ['prazo vencido', { exp: AGORA / 1000 - 3600 }], ['sem prazo', { exp: undefined }], ['sem dono', { sub: undefined }],
  ])('recusa comprovante de %s', async (_, ajustes) => {
    await expect(confirmarContaGoogle(await assinar(ajustes), 'n1', CLIENTE, buscar, AGORA)).rejects.toThrow('Não foi possível confirmar')
  })

  it('recusa assinatura falsa, conteúdo trocado e algoritmo sem assinatura', async () => {
    const [cabecalho, , assinatura] = (await assinar()).split('.')
    const [, corpoTrocado] = (await assinar({ email: 'outro@exemplo.com' })).split('.')
    for (const falso of [
      await assinar({}, { chave: outroPar.privateKey }), `${cabecalho}.${corpoTrocado}.${assinatura}`,
      await assinar({}, { cabecalho: { alg: 'none' } }), await assinar({}, { cabecalho: { kid: 'dois' } }), 'lixo', '',
    ]) await expect(confirmarContaGoogle(falso, 'n1', CLIENTE, buscar, AGORA)).rejects.toThrow('Não foi possível confirmar')
  })

  it('não aceita e-mail que o Google não confirmou', async () => {
    await expect(confirmarContaGoogle(await assinar({ email_verified: false }), 'n1', CLIENTE, buscar, AGORA)).resolves.toMatchObject({ email: '' })
  })

  it('explica a falta de internet e descarta foto de fora do Google', async () => {
    const semRede = (async () => { throw new TypeError('rede') }) as typeof fetch
    await expect(confirmarContaGoogle(await assinar(), 'n1', CLIENTE, semRede, AGORA)).rejects.toThrow('Confira sua internet')
    const conta = await confirmarContaGoogle(await assinar({ picture: 'https://malicioso.exemplo/x.png' }), 'n1', CLIENTE, buscar, AGORA)
    expect(conta.foto).toBeNull()
  })
})

describe('conta lembrada', () => {
  it('guarda, lê e esquece o perfil, e apaga o nome da entrada antiga', () => {
    const local = criarArmazenamento()
    local.setItem('paralaxe.usuario-lembrado', 'alguem@exemplo.com')
    const memoria = criarMemoriaDaConta(() => local)
    const conta = { id: '123', nome: 'João', email: 'joao@exemplo.com', foto: FOTO }
    expect(memoria.ler()).toBeNull()
    memoria.guardar(conta)
    expect(memoria.ler()).toEqual(conta)
    memoria.esquecer()
    expect(local.itens.size).toBe(0)
  })

  it('ignora conteúdo estragado e navegador sem armazenamento', () => {
    const local = criarArmazenamento()
    for (const ruim of ['{', '[]', '"texto"', '{"id":1}']) {
      local.setItem(CHAVE_DA_CONTA, ruim)
      expect(criarMemoriaDaConta(() => local).ler()).toBeNull()
    }
    const bloqueada = criarMemoriaDaConta(() => { throw new Error('bloqueado') })
    expect(bloqueada.ler()).toBeNull()
    expect(() => { bloqueada.guardar({ id: '1', nome: 'a', email: '', foto: null }); bloqueada.esquecer() }).not.toThrow()
  })

  it('só oferece o Google onde ele funciona', () => {
    expect(obterDisponibilidadeDoGoogle('', {})).toBe('sem-configuracao')
    expect(obterDisponibilidadeDoGoogle(CLIENTE, { Capacitor: { isNativePlatform: () => true } })).toBe('aplicativo')
    // No navegador, a vibração também cria esta ponte: o Google continua disponível.
    expect(obterDisponibilidadeDoGoogle(CLIENTE, { Capacitor: { isNativePlatform: () => false } })).toBe('pronto')
    expect(obterDisponibilidadeDoGoogle(CLIENTE, {})).toBe('pronto')
  })
})
