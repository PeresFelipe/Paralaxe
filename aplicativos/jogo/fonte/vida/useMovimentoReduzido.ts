import { useSyncExternalStore } from 'react'
import { lerPreferenciaDeMovimento } from '@/configuracoes/TelaDeConfiguracoes/preferenciaMovimentoReduzido'

function assinar(avisar: () => void) {
  const consulta = window.matchMedia('(prefers-reduced-motion: reduce)')
  window.addEventListener('paralaxe-preferencia-movimento', avisar)
  consulta.addEventListener('change', avisar)
  return () => {
    window.removeEventListener('paralaxe-preferencia-movimento', avisar)
    consulta.removeEventListener('change', avisar)
  }
}

/** Escolha do jogador ou do sistema, atualizada em todas as telas assim que muda. */
export function useMovimentoReduzido() {
  return useSyncExternalStore(assinar, () => lerPreferenciaDeMovimento(), () => false)
}
