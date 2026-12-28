/** @file Esconde o topo, o menu e o guia enquanto uma cena ocupa a tela inteira. */
import { useLayoutEffect } from 'react'

export function useTelaCheia(ativa: boolean) {
  useLayoutEffect(() => {
    if (!ativa) return
    const { dataset } = document.documentElement
    dataset.telaCheia = 'sim'
    return () => { delete dataset.telaCheia }
  }, [ativa])
}
