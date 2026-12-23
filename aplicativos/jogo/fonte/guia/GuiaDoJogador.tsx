/** @file Faixa única que diz o que fazer agora. Substitui os quatro avisos que competiam na tela. */
import { useEffect, useRef } from 'react'
import { IconeDoJogo } from '@/components/jogo'
import { Button } from '@/components/ui'
import type { NomeDoIconeDoJogo } from '@/iconesDosRecursos'
import { celebrar } from '@/vida/eventosDeVida'
import { TOTAL_DE_PASSOS_DO_TUTORIAL, type DestinoDoPasso, type ProximoPasso } from './proximoPasso'
import estilos from './GuiaDoJogador.module.css'

const ICONES: Record<DestinoDoPasso['tipo'], NomeDoIconeDoJogo> = {
  oficio: 'picareta', cartas: 'livro-abrir', servico: 'espada-longa', masmorra: 'torre', taverna: 'caneca',
}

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
      <span className={estilos.icone} aria-hidden="true"><IconeDoJogo icone={ICONES[passo.destino.tipo]} tamanho={36} /></span>
      <div className={estilos.texto} aria-live="polite">
        <p className={estilos.etapa}>{numero ? `Primeiros passos · ${numero} de ${TOTAL_DE_PASSOS_DO_TUTORIAL}` : 'Próximo passo'}</p>
        <h2 key={passo.id}>{passo.titulo}</h2>
        <p>{noLugar ? passo.textoNoLugar : passo.texto}</p>
      </div>
      <div className={estilos.acoes}>
        {noLugar ? null : <Button variant="primary" onClick={() => aoIr(passo.destino)}>{passo.acao}</Button>}
        <Button variant="ghost" size="sm" onClick={aoOcultar} aria-label={numero ? 'Pular tutorial' : 'Ocultar dicas'}>{numero ? noLugar ? 'Pular' : 'Pular tutorial' : 'Ocultar'}</Button>
      </div>
      {numero ? (
        <span className={estilos.trilha} aria-hidden="true">
          {Array.from({ length: TOTAL_DE_PASSOS_DO_TUTORIAL }, (_, indice) => (
            <i key={indice} data-estado={indice + 1 < numero ? 'feito' : indice + 1 === numero ? 'atual' : 'depois'} />
          ))}
        </span>
      ) : null}
    </section>
  )
}
