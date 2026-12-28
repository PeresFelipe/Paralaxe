/** @file Conversa com o servidor da conta (/api). Toda falha vira um motivo que a tela sabe explicar. */
import type { DadosDoPainel } from '@/funcionalidades/medicao/contratoDaMedicao'

export type MotivoDaFalha = 'sem-sessao' | 'sem-conexao' | 'indisponivel' | 'conflito' | 'recusado'

export class FalhaDaConta extends Error {
  readonly motivo: MotivoDaFalha
  constructor(motivo: MotivoDaFalha, mensagem: string) { super(mensagem); this.motivo = motivo }
}
export interface PartidaDoServidor { id: string; versao: number; conteudo: string }
export type ServidorDaConta = ReturnType<typeof criarServidorDaConta>

const FORA_DO_AR = 'O servidor da conta não respondeu.'

export function criarServidorDaConta(buscar: typeof fetch = (...pedido) => fetch(...pedido)) {
  async function pedir<T>(caminho: string, metodo = 'GET', corpo?: unknown): Promise<T> {
    let resposta: Response
    try {
      resposta = await buscar(`/api/${caminho}`, { method: metodo, credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(15_000),
        ...(corpo === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }) })
    } catch { throw new FalhaDaConta('sem-conexao', FORA_DO_AR) }
    // Um endereço sem servidor devolve a própria página do jogo no lugar dos dados.
    if (!resposta.headers.get('Content-Type')?.includes('application/json')) throw new FalhaDaConta('indisponivel', FORA_DO_AR)
    const dados = await resposta.json() as T & { erro?: string }
    if (resposta.ok) return dados
    const motivo = resposta.status === 401 ? 'sem-sessao' : resposta.status === 409 ? 'conflito' : resposta.status >= 500 || resposta.status === 404 ? 'indisponivel' : 'recusado'
    throw new FalhaDaConta(motivo, dados.erro ?? FORA_DO_AR)
  }
  return {
    abrir: (comprovante: string, nonce: string) => pedir<{ testes: boolean }>('sessao', 'POST', { comprovante, nonce }),
    verificar: async () => {
      const sessao = await pedir<{ testes: boolean } | { semSessao: true }>('sessao')
      if ('semSessao' in sessao) throw new FalhaDaConta('sem-sessao', 'Entre com o Google.')
      return sessao
    },
    sair: () => pedir('sessao', 'DELETE'),
    listar: async () => (await pedir<{ partidas: PartidaDoServidor[] }>('partidas')).partidas,
    guardar: async (id: string, versaoBase: number, conteudo: string) => (await pedir<{ versao: number }>(`partidas/${id}`, 'PUT', { versaoBase, conteudo })).versao,
    excluir: (id: string) => pedir(`partidas/${id}`, 'DELETE'),
    /** Uso do jogo; só responde para a conta autorizada. */
    painel: () => pedir<DadosDoPainel>('painel'),
    apagarConta: () => pedir('conta', 'DELETE'),
  }
}
