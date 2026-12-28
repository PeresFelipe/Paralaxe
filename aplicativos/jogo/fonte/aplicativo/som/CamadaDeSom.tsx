/** @file Liga o som ao primeiro toque e dá voz a todos os botões, sem que cada tela precise saber disso. */
import { useEffect } from 'react'
import { obterSomDoBotao } from '@/compartilhado/som/sons'
import { acompanharVisibilidade, liberarSom, tocar } from '@/compartilhado/som/tocador'

export default function CamadaDeSom() {
  useEffect(() => {
    const aoTocar = (evento: Event) => {
      liberarSom()
      if (evento.type !== 'click' || !(evento.target instanceof Element)) return
      const controle = evento.target.closest<HTMLElement>('button, input[type="checkbox"]')
      // `data-som="proprio"`: o controle já toca o som do que acontece.
      if (controle && !controle.closest('[data-som="proprio"]')) tocar(obterSomDoBotao(controle.dataset.variant))
    }
    // Na captura: um botão que se desmonta ao ser tocado ainda soa.
    for (const tipo of ['pointerup', 'keydown', 'click']) window.addEventListener(tipo, aoTocar, true)
    document.addEventListener('visibilitychange', acompanharVisibilidade)
    return () => {
      for (const tipo of ['pointerup', 'keydown', 'click']) window.removeEventListener(tipo, aoTocar, true)
      document.removeEventListener('visibilitychange', acompanharVisibilidade)
    }
  }, [])
  return null
}
