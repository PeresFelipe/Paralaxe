/** @file Diz às telas se o jogador ou o sistema pediu menos movimento, assim que isso muda. */
import { useSyncExternalStore } from 'react'
import { lerPreferenciaDeMovimento } from '@/compartilhado/preferencias/preferenciaMovimentoReduzido'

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
