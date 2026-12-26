/**
 * @file Armazenamento de uma conta: sessões abertas e personagens. Cada conta Google tem o seu, isolado dos demais.
 * Nome, e-mail e foto não ficam aqui. O conteúdo das partidas é do jogador e volta para ele sem ser interpretado.
 */
import type { EstadoDoObjeto } from './contratos'

export const DURACAO_DA_SESSAO_EM_SEGUNDOS = 90 * 24 * 60 * 60
export const LIMITE_DA_PARTIDA = 1_000_000
const LIMITE_DE_PARTIDAS = 30
const LIMITE_DE_SESSOES = 10
const PREFIXO = 'partida:'

interface Sessao { resumo: string; expiraEm: number; testes: boolean }
interface ComprovanteUsado { resumo: string; ate: number }
export interface PartidaGuardada { versao: number; conteudo: string }

export const responder = (dados: unknown, status = 200, cabecalhos: Record<string, string> = {}) => Response.json(dados, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cabecalhos },
})

/** No armazenamento fica só o resumo: quem lesse os dados não conseguiria entrar com ele. */
async function resumir(segredo: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segredo))
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('')
}

export class ContaDoJogador {
  private readonly dados: EstadoDoObjeto['storage']
  constructor(estado: EstadoDoObjeto) { this.dados = estado.storage }

  /** Só o servidor chega aqui, por endereços internos; o segredo da sessão vem no cabeçalho. */
  async fetch(pedido: Request): Promise<Response> {
    const { pathname } = new URL(pedido.url)
    const resumo = await resumir(pedido.headers.get('x-sessao') ?? '')
    const corpo: unknown = pedido.method === 'POST' || pedido.method === 'PUT' ? await pedido.json() : null
    const sessoes = (await this.dados.get<Sessao[]>('sessoes') ?? []).filter(sessao => sessao.expiraEm > Date.now())

    if (pathname === '/abrir') {
      const { testes, comprovante } = corpo as { testes: boolean; comprovante: { assinado: string; ate: number } }
      const usado = { resumo: await resumir(comprovante.assinado), ate: comprovante.ate }
      // Cada comprovante do Google abre uma sessão só; copiado, não serve de novo.
      const usados = (await this.dados.get<ComprovanteUsado[]>('comprovantes') ?? []).filter(item => item.ate > Date.now())
      if (usados.some(item => item.resumo === usado.resumo)) return responder({ erro: 'Entre de novo com o Google.' }, 401)
      await this.dados.put('comprovantes', [...usados, usado])
      const nova = { resumo, testes, expiraEm: Date.now() + DURACAO_DA_SESSAO_EM_SEGUNDOS * 1000 }
      await this.dados.put('sessoes', [...sessoes, nova].slice(-LIMITE_DE_SESSOES))
      return responder({ testes })
    }

    const sessao = sessoes.find(item => item.resumo === resumo)
    if (!sessao) return responder({ erro: 'Entre de novo com o Google.' }, 401)

    if (pathname === '/sessao') {
      if (pedido.method === 'DELETE') await this.dados.put('sessoes', sessoes.filter(item => item !== sessao))
      return responder({ testes: sessao.testes })
    }
    if (pathname === '/conta' && pedido.method === 'DELETE') {
      const usados = await this.dados.get<ComprovanteUsado[]>('comprovantes')
      await this.dados.deleteAll()
      // Um login copiado antes de apagar a conta não pode abrir outra sessão depois. São só resumos, sem dado do jogador.
      if (usados) await this.dados.put('comprovantes', usados)
      return responder({ apagada: true })
    }
    const guardadas = await this.dados.list<PartidaGuardada>({ prefix: PREFIXO })
    if (pathname === '/partidas') {
      return responder({ partidas: Array.from(guardadas, ([chave, partida]) => ({ id: chave.slice(PREFIXO.length), ...partida })) })
    }
    if (pedido.method === 'DELETE') {
      await this.dados.delete(PREFIXO + pathname.slice('/partidas/'.length))
      return responder({ apagada: true })
    }
    return this.guardar(PREFIXO + pathname.slice('/partidas/'.length), corpo as { versaoBase: number; conteudo: string }, guardadas)
  }

  /** Só grava por cima da versão que o aparelho conhecia. Assim um aparelho nunca apaga o avanço de outro em silêncio. */
  private async guardar(chave: string, { versaoBase, conteudo }: { versaoBase: number; conteudo: string }, guardadas: Map<string, PartidaGuardada>) {
    const atual = guardadas.get(chave)
    // Repetição de um envio cuja resposta se perdeu.
    if (atual?.conteudo === conteudo) return responder({ versao: atual.versao })
    if ((atual?.versao ?? 0) !== versaoBase) return responder({ erro: 'Este personagem avançou em outro aparelho.' }, 409)
    if (!atual && guardadas.size >= LIMITE_DE_PARTIDAS) return responder({ erro: `A conta guarda até ${LIMITE_DE_PARTIDAS} personagens.` }, 422)
    const versao = versaoBase + 1
    await this.dados.put(chave, { versao, conteudo })
    return responder({ versao })
  }
}
