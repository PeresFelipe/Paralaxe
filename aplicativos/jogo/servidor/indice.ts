/**
 * @file Servidor da conta. O Cloudflare entrega os arquivos do jogo sozinho; só /api/ chega aqui.
 * Quem prova a identidade é o Google: o comprovante é conferido de novo neste lado e trocado por uma
 * sessão em cookie que o código da página não consegue ler.
 */
import { confirmarContaGoogle, lerFimDoComprovante } from '../fonte/funcionalidades/conta/contaGoogle'
import { ID_PUBLICO_DO_CLIENTE } from '../fonte/funcionalidades/conta/idDoCliente'
import { DURACAO_DA_SESSAO_EM_SEGUNDOS, LIMITE_DA_PARTIDA, responder } from './contaDoJogador'
import type { Ambiente } from './contratos'
import { lerEnvio } from './medicoes'

export { ContaDoJogador } from './contaDoJogador'
export { MedicoesDoJogo } from './medicoes'

const COOKIE = '__Host-paralaxe'
const LIMITE_DO_CORPO = LIMITE_DA_PARTIDA * 2
const LIMITE_DO_LOGIN = 10_000
const LIMITE_DA_MEDICAO = 5_000
/** Endereço de onde o aplicativo Android abre o jogo. Só a contagem de uso aceita pedidos dele. */
const ORIGEM_DO_APLICATIVO = 'https://localhost'
const VALIDADE_DAS_CHAVES_EM_MS = 10 * 60 * 1000
const PARTIDA = /^\/api\/partidas\/([\w-]{1,80})$/
const ROTAS: Record<string, readonly string[]> = {
  '/api/sessao': ['GET', 'POST', 'DELETE'], '/api/partidas': ['GET'], '/api/conta': ['DELETE'],
  '/api/medicao': ['POST', 'OPTIONS'], '/api/painel': ['GET'],
}

const criarCookie = (valor: string, segundos: number) =>
  `${COOKIE}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Strict`

function lerCookie(pedido: Request) {
  const valor = pedido.headers.get('Cookie')?.split(/;\s*/).find(item => item.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
  const partes = /^([0-9a-f]{64})\.([0-9a-f]{64})$/.exec(valor ?? '')
  return partes ? { conta: partes[1]!, segredo: partes[2]! } : null
}

/** A lista vem do segredo do painel. Sem ele, ninguém tem o modo de testes. */
export function podeUsarTestes(email: string, lista: string | undefined) {
  const permitidos = (lista ?? '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean)
  return email !== '' && permitidos.includes(email.toLowerCase())
}

/** Para de ler assim que passa do limite; o tamanho declarado pode faltar ou ser falso. */
async function lerAte(limite: number, pedido: Request): Promise<string | null> {
  const leitor = pedido.body?.getReader()
  if (!leitor) return null
  const texto = new TextDecoder()
  let lido = ''
  for (let total = 0; ;) {
    const { done, value } = await leitor.read()
    if (done) return lido + texto.decode()
    total += value.byteLength
    if (total > limite) { await leitor.cancel(); return null }
    lido += texto.decode(value, { stream: true })
  }
}

async function lerCorpo(pedido: Request, limite: number): Promise<Record<string, unknown> | null> {
  if (!pedido.headers.get('Content-Type')?.startsWith('application/json')) return null
  if (Number(pedido.headers.get('Content-Length') ?? 0) > limite) return null
  try {
    const corpo: unknown = JSON.parse(await lerAte(limite, pedido) ?? 'null')
    return corpo && typeof corpo === 'object' ? { ...corpo } : null
  } catch { return null }
}

/** As chaves do Google são públicas e iguais para todos: podem ficar guardadas entre pedidos. */
let chavesDoGoogle: { texto: string; ate: number } | null = null
const buscarChaves: typeof fetch = async (...pedido) => {
  if (!chavesDoGoogle || chavesDoGoogle.ate < Date.now()) {
    const resposta = await fetch(...pedido)
    if (!resposta.ok) return resposta
    chavesDoGoogle = { texto: await resposta.text(), ate: Date.now() + VALIDADE_DAS_CHAVES_EM_MS }
  }
  return new Response(chavesDoGoogle.texto)
}

const chamarConta = (ambiente: Ambiente, conta: string, segredo: string, caminho: string, metodo: string, corpo?: unknown) =>
  ambiente.CONTAS.get(ambiente.CONTAS.idFromString(conta)).fetch(new Request(`https://conta${caminho}`, {
    method: metodo, headers: { 'x-sessao': segredo }, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
  }))

async function abrirSessao(pedido: Request, ambiente: Ambiente) {
  const corpo = await lerCorpo(pedido, LIMITE_DO_LOGIN)
  if (typeof corpo?.comprovante !== 'string' || typeof corpo.nonce !== 'string') return responder({ erro: 'Pedido inválido.' }, 400)
  let conta
  try { conta = await confirmarContaGoogle(corpo.comprovante, corpo.nonce, ID_PUBLICO_DO_CLIENTE, buscarChaves) }
  catch { return responder({ erro: 'Não foi possível confirmar sua conta Google.' }, 401) }
  const id = ambiente.CONTAS.idFromName(`google:${conta.id}`).toString()
  const segredo = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('')
  const testes = podeUsarTestes(conta.email, ambiente.EMAILS_DO_MODO_DE_TESTES)
  // Só a parte assinada identifica o comprovante: a assinatura aceita mais de uma escrita.
  const comprovante = { assinado: corpo.comprovante.split('.').slice(0, 2).join('.'), ate: lerFimDoComprovante(corpo.comprovante) }
  const abertura = await chamarConta(ambiente, id, segredo, '/abrir', 'POST', { testes, comprovante })
  if (!abertura.ok) return responder(await abertura.json(), abertura.status)
  return responder({ testes }, 200, { 'Set-Cookie': criarCookie(`${id}.${segredo}`, DURACAO_DA_SESSAO_EM_SEGUNDOS) })
}

const chamarMedicoes = (ambiente: Ambiente, metodo: string, corpo?: unknown) =>
  ambiente.MEDICOES.get(ambiente.MEDICOES.idFromName('geral')).fetch(new Request('https://medicoes/', { method: metodo, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }) }))

/** Depois do limite do dia, o servidor responde sozinho por um tempo, sem gastar a cota que o save usa. */
let medicaoParadaAte = 0
const PAUSA_DA_MEDICAO_EM_MS = 10 * 60 * 1000

/** Contagem de uso, sem conta e sem cookie. */
async function medir(pedido: Request, ambiente: Ambiente, origem: string) {
  const daqui = pedido.headers.get('Origin')
  if (daqui !== origem && daqui !== ORIGEM_DO_APLICATIVO) return responder({ erro: 'Origem não aceita.' }, 403)
  const liberar: Record<string, string> = daqui === ORIGEM_DO_APLICATIVO ? { 'Access-Control-Allow-Origin': ORIGEM_DO_APLICATIVO, Vary: 'Origin' } : {}
  if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...liberar, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } })
  const envio = lerEnvio(await lerCorpo(pedido, LIMITE_DA_MEDICAO) ?? {})
  if (!envio) return responder({ erro: 'Pedido inválido.' }, 400, liberar)
  if (medicaoParadaAte > Date.now()) return responder({ parar: true }, 200, liberar)
  const { parar } = await (await chamarMedicoes(ambiente, 'POST', envio)).json() as { parar: boolean }
  if (parar) medicaoParadaAte = Date.now() + PAUSA_DA_MEDICAO_EM_MS
  return responder({ parar }, 200, liberar)
}

async function atender(pedido: Request, ambiente: Ambiente): Promise<Response> {
  const { pathname, origin } = new URL(pedido.url)
  const partida = PARTIDA.exec(pathname)?.[1]
  const metodos = partida ? ['PUT', 'DELETE'] : ROTAS[pathname]
  if (!metodos) return responder({ erro: 'Endereço não encontrado.' }, 404)
  if (!metodos.includes(pedido.method)) return responder({ erro: 'Método não aceito.' }, 405, { Allow: metodos.join(', ') })
  if (pathname === '/api/medicao') return medir(pedido, ambiente, origin)
  // Além do SameSite: nenhuma outra página pode mudar algo em nome de quem está conectado.
  if (pedido.method !== 'GET' && pedido.headers.get('Origin') !== origin) return responder({ erro: 'Origem não aceita.' }, 403)
  if (pathname === '/api/sessao' && pedido.method === 'POST') return abrirSessao(pedido, ambiente)

  const sessao = lerCookie(pedido)
  // Perguntar se há sessão é comum em quem joga sem conta; a resposta normal evita um erro no console a cada visita.
  if (!sessao && pathname === '/api/sessao' && pedido.method === 'GET') return responder({ semSessao: true })
  if (!sessao) return responder({ erro: 'Entre com o Google.' }, 401)
  // O painel é de quem está na lista do segredo; para os outros, é como se não existisse.
  const abrindoPainel = pathname === '/api/painel'
  let corpo: Record<string, unknown> | undefined
  if (partida && pedido.method === 'PUT') {
    const lido = await lerCorpo(pedido, LIMITE_DO_CORPO)
    if (!lido || !Number.isSafeInteger(lido.versaoBase) || Number(lido.versaoBase) < 0 || typeof lido.conteudo !== 'string') return responder({ erro: 'Pedido inválido.' }, 400)
    if (lido.conteudo.length > LIMITE_DA_PARTIDA) return responder({ erro: 'Este personagem é grande demais para a conta.' }, 413)
    corpo = { versaoBase: lido.versaoBase, conteudo: lido.conteudo }
  }
  let resposta
  try { resposta = await chamarConta(ambiente, sessao.conta, sessao.segredo, abrindoPainel ? '/sessao' : pathname.slice('/api'.length), pedido.method, corpo) }
  catch (falha) {
    // Cookie adulterado: o ID não pertence a este espaço de contas.
    if (falha instanceof TypeError) return responder({ erro: 'Entre com o Google.' }, 401, { 'Set-Cookie': criarCookie('', 0) })
    throw falha
  }
  if (abrindoPainel && resposta.ok) {
    const { testes } = await resposta.json() as { testes: boolean }
    return testes ? responder(await (await chamarMedicoes(ambiente, 'GET')).json()) : responder({ erro: 'Endereço não encontrado.' }, 404)
  }
  // Excluir um personagem mantém a sessão; sair e apagar a conta, não.
  const encerrou = (pedido.method === 'DELETE' && !partida) || resposta.status === 401
  return responder(await resposta.json(), resposta.status, encerrou ? { 'Set-Cookie': criarCookie('', 0) } : {})
}

export default {
  async fetch(pedido: Request, ambiente: Ambiente): Promise<Response> {
    try { return await atender(pedido, ambiente) }
    catch { return responder({ erro: 'O servidor falhou. Tente de novo.' }, 500) }
  },
}
