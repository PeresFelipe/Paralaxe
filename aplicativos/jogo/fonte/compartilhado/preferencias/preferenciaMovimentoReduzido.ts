/** @file Lê e guarda a escolha de movimento reduzido. No primeiro uso, segue o sistema. */
import { useEffect, useState } from 'react'

export const CHAVE_DA_PREFERENCIA_DE_MOVIMENTO = 'paralaxe-preferencia-movimento-reduzido'
const CONSULTA_DE_MOVIMENTO_REDUZIDO = '(prefers-reduced-motion: reduce)'

function obterArmazenamento(): Pick<Storage, 'getItem' | 'setItem'> | null {
  try { return typeof window === 'undefined' ? null : window.localStorage }
  catch { return null }
}

function obterConsultaDoSistema(): MediaQueryList | null {
  try { return typeof window === 'undefined' ? null : window.matchMedia(CONSULTA_DE_MOVIMENTO_REDUZIDO) }
  catch { return null }
}

/** Preferência explícita tem prioridade; no primeiro uso, acompanha a configuração do sistema. */
export function lerPreferenciaDeMovimento(
  armazenamento: Pick<Storage, 'getItem'> | null = obterArmazenamento(),
  prefereMovimentoDoSistema?: boolean,
): boolean {
  try {
    const salva = armazenamento?.getItem(CHAVE_DA_PREFERENCIA_DE_MOVIMENTO)
    if (salva === 'sim') return true
    if (salva === 'nao') return false
  } catch {
    // Se o armazenamento estiver bloqueado, ainda tentamos respeitar a preferência do sistema.
  }
  if (prefereMovimentoDoSistema !== undefined) return prefereMovimentoDoSistema
  return obterConsultaDoSistema()?.matches ?? false
}

/** A escolha de acessibilidade vive no navegador, nunca no save; modo sistema acompanha mudanças do SO. */
export function usePreferenciaDeMovimentoReduzido() {
  const [movimentoReduzido, definirEstado] = useState(lerPreferenciaDeMovimento)

  function definirMovimentoReduzido(valor: boolean) {
    definirEstado(valor)
    try { obterArmazenamento()?.setItem(CHAVE_DA_PREFERENCIA_DE_MOVIMENTO, valor ? 'sim' : 'nao') }
    catch {
      // A escolha segue aplicada em memória mesmo em modo privado ou armazenamento bloqueado.
    }
  }

  useEffect(() => {
    document.documentElement.dataset.preferenciaMovimento = movimentoReduzido ? 'reduzido' : 'normal'
    window.dispatchEvent(new CustomEvent('paralaxe-preferencia-movimento', { detail: movimentoReduzido }))
  }, [movimentoReduzido])

  useEffect(() => {
    const consulta = obterConsultaDoSistema()
    if (!consulta) return
    const sincronizar = () => {
      try {
        const salva = obterArmazenamento()?.getItem(CHAVE_DA_PREFERENCIA_DE_MOVIMENTO)
        if (salva === 'sim' || salva === 'nao') return
      } catch {
        // Sem preferência explícita acessível, seguir a consulta do sistema.
      }
      definirEstado(consulta.matches)
    }
    consulta.addEventListener?.('change', sincronizar)
    if (!consulta.addEventListener) consulta.addListener(sincronizar)
    return () => {
      consulta.removeEventListener?.('change', sincronizar)
      if (!consulta.removeEventListener) consulta.removeListener(sincronizar)
    }
  }, [])

  return { movimentoReduzido, definirMovimentoReduzido }
}
