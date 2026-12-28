/** @file Faz os itens de uma lista deslizarem ao entrar, sair ou mudar de lugar. */
import { useCallback } from 'react'
import autoAnimate from '@formkit/auto-animate'
import { useMovimentoReduzido } from './useMovimentoReduzido'

/** Medir e mover cada item custa caro: numa bolsa enorme, um celular simples engasgaria. */
const MAXIMO_DE_ITENS = 60

/** Vai no `ref` do elemento que contém os itens. Com movimento reduzido, nada desliza. */
export function useListaAnimada() {
  const reduzido = useMovimentoReduzido()
  return useCallback((lista: HTMLElement | null) => {
    if (!lista || reduzido || lista.childElementCount > MAXIMO_DE_ITENS) return undefined
    // A escolha do jogador já foi lida acima e vale mais que a do sistema.
    const controle = autoAnimate(lista, { duration: 180, easing: 'ease-out', disrespectUserMotionPreference: true })
    return () => controle.destroy?.()
  }, [reduzido])
}
