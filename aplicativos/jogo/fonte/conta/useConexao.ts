/** @file Diz, na entrada, se dá para usar a conta agora. Internet ligada não basta: o servidor da conta precisa responder. */
import { useEffect, useState } from 'react'
import { FalhaDaConta, type ServidorDaConta } from './servidorDaConta'

export type Conexao = 'verificando' | 'online' | 'sem-internet' | 'sem-servidor'
const INTERVALO_PARA_TENTAR_DE_NOVO_EM_MS = 20_000

export async function verificarConexao(servidor: Pick<ServidorDaConta, 'verificar'>, temInternet = navigator.onLine): Promise<Conexao> {
  if (!temInternet) return 'sem-internet'
  try { await servidor.verificar(); return 'online' }
  catch (falha) {
    const motivo = falha instanceof FalhaDaConta ? falha.motivo : 'indisponivel'
    if (motivo === 'sem-conexao') return 'sem-internet'
    // Pedir login já é uma resposta: o servidor está de pé.
    return motivo === 'indisponivel' ? 'sem-servidor' : 'online'
  }
}

/** Confere ao abrir, quando a rede muda e ao voltar para a aba; fora do ar, tenta sozinho. */
export function useConexao(servidor: Pick<ServidorDaConta, 'verificar'>, ativo: boolean): Conexao {
  const [conexao, definirConexao] = useState<Conexao>('verificando')
  useEffect(() => {
    if (!ativo) return
    let pedido = 0
    let espera: number | undefined
    const conferir = async () => {
      const atual = ++pedido
      window.clearTimeout(espera)
      const resultado = await verificarConexao(servidor)
      if (atual !== pedido) return
      definirConexao(resultado)
      if (resultado !== 'online') espera = window.setTimeout(() => void conferir(), INTERVALO_PARA_TENTAR_DE_NOVO_EM_MS)
    }
    const aoMudar = () => void conferir()
    const aoVoltar = () => { if (document.visibilityState === 'visible') aoMudar() }
    aoMudar()
    window.addEventListener('online', aoMudar)
    window.addEventListener('offline', aoMudar)
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      pedido = -1
      window.clearTimeout(espera)
      window.removeEventListener('online', aoMudar)
      window.removeEventListener('offline', aoMudar)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [servidor, ativo])
  return conexao
}
