/**
 * @file Entrada com Google por OpenID Connect, só com redirecionamento: nenhum script de fora roda no jogo.
 * O Google devolve um comprovante assinado no endereço; aqui ele é conferido e descartado. Fica guardado
 * apenas o perfil (nome, e-mail e foto). Isso mostra quem joga, mas não dá acesso a nada: o servidor confere
 * o mesmo comprovante por conta própria antes de abrir a sessão.
 */
import { estaNoAplicativo } from '../../compartilhado/aparelho/aplicativoAndroid'
export interface ContaGoogle { id: string; nome: string; email: string; foto: string | null }
export type DisponibilidadeDoGoogle = 'pronto' | 'sem-configuracao' | 'aplicativo' | 'sem-suporte'
export type RetornoDoGoogle =
  | { tipo: 'comprovante'; comprovante: string; nonce: string }
  | { tipo: 'erro'; mensagem: string }
export type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export const CHAVE_DA_CONTA = 'paralaxe.conta-google'
export const CHAVE_DO_PEDIDO = 'paralaxe.pedido-google'
/** Preferência da antiga entrada por nome, que podia conter um e-mail digitado. */
const CHAVE_ANTIGA = 'paralaxe.usuario-lembrado'
const ENDERECO_DE_ENTRADA = 'https://accounts.google.com/o/oauth2/v2/auth'
const ENDERECO_DAS_CHAVES = 'https://www.googleapis.com/oauth2/v3/certs'
const EMISSORES = ['https://accounts.google.com', 'accounts.google.com']
const VALIDADE_DO_PEDIDO_EM_MS = 10 * 60 * 1000
/** Relógios de celular e computador costumam ter algum atraso. */
const TOLERANCIA_EM_SEGUNDOS = 300
const NAO_CONFIRMADO = 'Não foi possível confirmar sua conta Google. Tente de novo.'

const texto = (valor: unknown, limite: number) => typeof valor === 'string'
  ? valor.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, limite) : ''

function lerFoto(valor: unknown): string | null {
  try {
    const endereco = new URL(texto(valor, 500))
    return endereco.protocol === 'https:' && endereco.hostname.endsWith('.googleusercontent.com') ? endereco.href : null
  } catch { return null }
}

function lerPerfil(dados: Record<string, unknown>): ContaGoogle | null {
  const id = texto(dados.id ?? dados.sub, 255)
  const email = texto(dados.email, 254)
  const nome = texto(dados.nome ?? dados.name, 120) || email
  return id && nome ? { id, nome, email, foto: lerFoto(dados.foto ?? dados.picture) } : null
}

/** Guarda só o perfil. Sem armazenamento no navegador, a conta vale até fechar a página. */
export function criarMemoriaDaConta(armazenamento: () => Armazenamento) {
  return {
    ler(): ContaGoogle | null {
      try {
        armazenamento().removeItem(CHAVE_ANTIGA)
        const dados: unknown = JSON.parse(armazenamento().getItem(CHAVE_DA_CONTA) ?? 'null')
        return dados && typeof dados === 'object' ? lerPerfil({ ...dados }) : null
      } catch { return null }
    },
    guardar(conta: ContaGoogle) { try { armazenamento().setItem(CHAVE_DA_CONTA, JSON.stringify(conta)) } catch { /* Segue em memória. */ } },
    esquecer() { try { armazenamento().removeItem(CHAVE_DA_CONTA) } catch { /* Não havia o que apagar. */ } },
  }
}

export function obterDisponibilidadeDoGoogle(idDoCliente: string, janela: object = globalThis): DisponibilidadeDoGoogle {
  // O Google recusa a entrada dentro de aplicativos que embutem o site.
  if (estaNoAplicativo(janela)) return 'aplicativo'
  if (!idDoCliente) return 'sem-configuracao'
  return globalThis.crypto?.subtle ? 'pronto' : 'sem-suporte'
}

const sortear = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), byte => byte.toString(16).padStart(2, '0')).join('')

/** Monta o endereço do Google e anota o pedido, para reconhecer a resposta quando ela voltar. */
export function prepararEntradaComGoogle(idDoCliente: string, origem: string, sessao: Armazenamento, agora = Date.now()): string {
  const pedido = { estado: sortear(), nonce: sortear(), criadoEm: agora }
  sessao.setItem(CHAVE_DO_PEDIDO, JSON.stringify(pedido))
  return `${ENDERECO_DE_ENTRADA}?${new URLSearchParams({
    client_id: idDoCliente, redirect_uri: `${origem}/`, response_type: 'id_token', response_mode: 'fragment',
    scope: 'openid email profile', state: pedido.estado, nonce: pedido.nonce, prompt: 'select_account', hl: 'pt-BR',
  })}`
}

/** Lê a resposta do Google no endereço. Cada pedido vale uma vez; resposta sem pedido é recusada. */
export function lerRetornoDoGoogle(fragmento: string, sessao: () => Armazenamento, agora = Date.now()): RetornoDoGoogle | null {
  const resposta = new URLSearchParams(fragmento.replace(/^#/, ''))
  if (!resposta.has('state') || !(resposta.has('id_token') || resposta.has('error'))) return null
  try {
    const pedido = JSON.parse(sessao().getItem(CHAVE_DO_PEDIDO) ?? 'null') as { estado?: unknown; nonce?: unknown; criadoEm?: unknown } | null
    sessao().removeItem(CHAVE_DO_PEDIDO)
    if (!pedido || typeof pedido.nonce !== 'string' || typeof pedido.criadoEm !== 'number'
      || pedido.estado !== resposta.get('state') || agora - pedido.criadoEm > VALIDADE_DO_PEDIDO_EM_MS) return { tipo: 'erro', mensagem: 'A entrada com Google demorou demais. Tente de novo.' }
    const comprovante = resposta.get('id_token')
    if (comprovante) return { tipo: 'comprovante', comprovante, nonce: pedido.nonce }
    return { tipo: 'erro', mensagem: resposta.get('error') === 'access_denied' ? 'Você cancelou a entrada com Google.' : NAO_CONFIRMADO }
  } catch { return { tipo: 'erro', mensagem: NAO_CONFIRMADO } }
}

const decodificar = (parte: string) => Uint8Array.from(atob(parte.replace(/-/g, '+').replace(/_/g, '/')), letra => letra.charCodeAt(0))
const lerParte = (parte: string) => JSON.parse(new TextDecoder().decode(decodificar(parte))) as Record<string, unknown>

/** Confere assinatura, emissor, destinatário, validade e nonce antes de aceitar o perfil. Usada no navegador e no servidor. */
export async function confirmarContaGoogle(comprovante: string, nonce: string, idDoCliente: string,
  buscar: typeof fetch = fetch, agora = Date.now()): Promise<ContaGoogle> {
  // Primeiro o que dá para conferir sem rede: pedido inventado não gera consulta ao Google.
  let conta: ContaGoogle | null
  try {
    const { alg } = lerParte(comprovante.split('.')[0] ?? '')
    const dados = lerParte(comprovante.split('.')[1] ?? '')
    conta = lerPerfil({ sub: dados.sub, email: dados.email_verified === true ? dados.email : '', name: dados.name, picture: dados.picture })
    if (alg !== 'RS256' || !conta || !EMISSORES.includes(String(dados.iss)) || dados.aud !== idDoCliente || dados.nonce !== nonce
      || typeof dados.exp !== 'number' || dados.exp + TOLERANCIA_EM_SEGUNDOS < agora / 1000) throw new Error()
  } catch { throw new Error(NAO_CONFIRMADO) }
  let chaves: (JsonWebKey & { kid?: string })[]
  try {
    const resposta = await buscar(ENDERECO_DAS_CHAVES, { credentials: 'omit' })
    if (!resposta.ok) throw new Error()
    chaves = (await resposta.json() as { keys: typeof chaves }).keys
  } catch { throw new Error('Sem resposta do Google. Confira sua internet e tente de novo.') }
  try {
    const [cabecalho = '', corpo = '', assinatura = ''] = comprovante.split('.')
    const { kid } = lerParte(cabecalho)
    const chave = chaves.find(item => item.kid === kid)
    if (!chave) throw new Error()
    const algoritmo = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }
    const publica = await crypto.subtle.importKey('jwk', chave, algoritmo, false, ['verify'])
    if (!await crypto.subtle.verify(algoritmo, publica, decodificar(assinatura), new TextEncoder().encode(`${cabecalho}.${corpo}`))) throw new Error()
    return conta
  } catch { throw new Error(NAO_CONFIRMADO) }
}

/** Quando um comprovante já conferido deixa de ser aceito, em milissegundos. */
export const lerFimDoComprovante = (comprovante: string) => (Number(lerParte(comprovante.split('.')[1] ?? '').exp) + TOLERANCIA_EM_SEGUNDOS) * 1000

/** Tira o comprovante do endereço assim que a página abre, antes de qualquer outra coisa poder lê-lo. */
export function receberRetornoDoGoogle(): RetornoDoGoogle | null {
  const retorno = lerRetornoDoGoogle(window.location.hash, () => window.sessionStorage)
  if (retorno) window.history.replaceState(null, '', window.location.pathname + window.location.search)
  return retorno
}
