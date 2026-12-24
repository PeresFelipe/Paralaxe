/** @file Faixa única que diz o que fazer agora. Substitui os quatro avisos que competiam na tela. */
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui'
import { celebrar } from '@/vida/eventosDeVida'
import { TOTAL_DE_PASSOS_DO_TUTORIAL, type DestinoDoPasso, type ProximoPasso } from './proximoPasso'
import estilos from './GuiaDoJogador.module.css'

export default function GuiaDoJogador({ passo, noLugar, aoIr, aoOcultar }: {
  passo: ProximoPasso
  /** Verdadeiro quando a tela atual já é a do passo: o botão some e o texto vira instrução. */
  noLugar: boolean
  aoIr: (destino: DestinoDoPasso) => void
  aoOcultar: () => void
}) {
  const raizRef = useRef<HTMLElement>(null)
  const anterior = useRef(passo.id)
  useEffect(() => {
    if (anterior.current !== passo.id) celebrar(raizRef.current, 'conquista')
    anterior.current = passo.id
  }, [passo.id])

  if (noLugar && !passo.textoNoLugar) return null
  const { numero } = passo
  return (
    <section ref={raizRef} className={estilos.raiz} aria-label="Próximo passo" data-no-lugar={noLugar ? 'sim' : undefined} data-guia-do-jogador={passo.id}>
      <p className={estilos.texto} aria-live="polite">
        {numero ? <span className={estilos.etapa}>{numero} de {TOTAL_DE_PASSOS_DO_TUTORIAL}</span> : null}
        <strong key={passo.id}>{passo.titulo}.</strong> <span className={estilos.explicacao}>{noLugar ? passo.textoNoLugar : passo.texto}</span>
      </p>
      {noLugar ? null : <Button variant="secondary" size="sm" onClick={() => aoIr(passo.destino)}>{passo.acao}</Button>}
      <Button variant="ghost" size="sm" onClick={aoOcultar} aria-label={numero ? 'Pular tutorial' : 'Ocultar dicas'}>×</Button>
    </section>
  )
}
