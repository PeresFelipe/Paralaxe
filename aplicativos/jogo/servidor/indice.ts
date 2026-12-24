/**
 * @file Servidor da conta. O Cloudflare entrega os arquivos do jogo sozinho; só /api/ chega aqui.
 * Quem prova a identidade é o Google: o comprovante é conferido de novo neste lado e trocado por uma
 * sessão em cookie que o código da página não consegue ler.
 */
import { confirmarContaGoogle } from '../fonte/conta/contaGoogle'
import { ID_PUBLICO_DO_CLIENTE } from '../fonte/conta/idDoCliente'
import { DURACAO_DA_SESSAO_EM_SEGUNDOS, LIMITE_DA_PARTIDA, responder } from './contaDoJogador'
import type { Ambiente } from './contratos'

export { ContaDoJogador } from './contaDoJogador'

const COOKIE = '__Host-paralaxe'
const LIMITE_DO_CORPO = LIMITE_DA_PARTIDA * 2
const PARTIDA = /^\/api\/partidas\/([\w-]{1,80})$/
const ROTAS: Record<string, readonly string[]> = {
  '/api/sessao': ['GET', 'POST', 'DELETE'], '/api/partidas': ['GET'], '/api/conta': ['DELETE'],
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

async function lerCorpo(pedido: Request): Promise<Record<string, unknown> | null> {
  if (!pedido.headers.get('Content-Type')?.startsWith('application/json')) return null
  if (Number(pedido.headers.get('Content-Length') ?? 0) > LIMITE_DO_CORPO) return null
  try {
    const corpo: unknown = await pedido.json()
    return corpo && typeof corpo === 'object' ? { ...corpo } : null
  } catch { return null }
}

const chamarConta = (ambiente: Ambiente, conta: string, segredo: string, caminho: string, metodo: string, corpo?: unknown) =>
  ambiente.CONTAS.get(ambiente.CONTAS.idFromString(conta)).fetch(new Request(`https://conta${caminho}`, {
    method: metodo, headers: { 'x-sessao': segredo }, ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
  }))

async function abrirSessao(pedido: Request, ambiente: Ambiente) {
  const corpo = await lerCorpo(pedido)
  if (typeof corpo?.comprovante !== 'string' || typeof corpo.nonce !== 'string') return responder({ erro: 'Pedido inválido.' }, 400)
  let conta
  try { conta = await confirmarContaGoogle(corpo.comprovante, corpo.nonce, ID_PUBLICO_DO_CLIENTE) }
  catch { return responder({ erro: 'Não foi possível confirmar sua conta Google.' }, 401) }
  const id = ambiente.CONTAS.idFromName(`google:${conta.id}`).toString()
  const segredo = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('')
  const testes = podeUsarTestes(conta.email, ambiente.EMAILS_DO_MODO_DE_TESTES)
  await chamarConta(ambiente, id, segredo, '/abrir', 'POST', { testes })
  return responder({ testes }, 200, { 'Set-Cookie': criarCookie(`${id}.${segredo}`, DURACAO_DA_SESSAO_EM_SEGUNDOS) })
}

async function atender(pedido: Request, ambiente: Ambiente): Promise<Response> {
  const { pathname, origin } = new URL(pedido.url)
  const partida = PARTIDA.exec(pathname)?.[1]
  const metodos = partida ? ['PUT'] : ROTAS[pathname]
  if (!metodos) return responder({ erro: 'Endereço não encontrado.' }, 404)
  if (!metodos.includes(pedido.method)) return responder({ erro: 'Método não aceito.' }, 405, { Allow: metodos.join(', ') })
  // Além do SameSite: nenhuma outra página pode mudar algo em nome de quem está conectado.
  if (pedido.method !== 'GET' && pedido.headers.get('Origin') !== origin) return responder({ erro: 'Origem não aceita.' }, 403)
  if (pathname === '/api/sessao' && pedido.method === 'POST') return abrirSessao(pedido, ambiente)

  const sessao = lerCookie(pedido)
  if (!sessao) return responder({ erro: 'Entre com o Google.' }, 401)
  let corpo: Record<string, unknown> | undefined
  if (partida) {
    const lido = await lerCorpo(pedido)
    if (!lido || !Number.isSafeInteger(lido.versaoBase) || Number(lido.versaoBase) < 0 || typeof lido.conteudo !== 'string') return responder({ erro: 'Pedido inválido.' }, 400)
    if (lido.conteudo.length > LIMITE_DA_PARTIDA) return responder({ erro: 'Este personagem é grande demais para a conta.' }, 413)
    corpo = { versaoBase: lido.versaoBase, conteudo: lido.conteudo }
  }
  let resposta
  try { resposta = await chamarConta(ambiente, sessao.conta, sessao.segredo, pathname.slice('/api'.length), pedido.method, corpo) }
  catch (falha) {
    // Cookie adulterado: o ID não pertence a este espaço de contas.
    if (falha instanceof TypeError) return responder({ erro: 'Entre com o Google.' }, 401, { 'Set-Cookie': criarCookie('', 0) })
    throw falha
  }
  const encerrou = pedido.method === 'DELETE' || resposta.status === 401
  return responder(await resposta.json(), resposta.status, encerrou ? { 'Set-Cookie': criarCookie('', 0) } : {})
}

export default {
  async fetch(pedido: Request, ambiente: Ambiente): Promise<Response> {
    try { return await atender(pedido, ambiente) }
    catch { return responder({ erro: 'O servidor falhou. Tente de novo.' }, 500) }
  },
}
