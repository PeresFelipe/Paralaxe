/** @file Botão Voltar no topo das telas internas, igual em todo o jogo. */
import { useEffect } from 'react'
import { Button } from '@/compartilhado/componentes/interface'

/** `para` diz ao leitor de tela, e a quem para o cursor em cima, qual tela vai abrir. */
export default function BotaoVoltar({ para, aoVoltar, autoFocus = false }: { para: string; aoVoltar: () => void; autoFocus?: boolean }) {
  const destino = `Voltar para ${para}`
  // Quem abriu a tela lá de baixo começa pelo topo, com o botão à vista.
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [])
  return (
    <nav className="trilha-navegacao" aria-label="Voltar">
      <Button variant="secondary" autoFocus={autoFocus} aria-label={destino} title={destino} onClick={aoVoltar}><span aria-hidden="true">←</span> Voltar</Button>
    </nav>
  )
}
