/** @file Cartão que diz o que fazer agora: a cena do passo, uma frase, um botão e o caminho até o fim do tutorial. */
import { useEffect, useRef } from 'react'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button } from '@/compartilhado/componentes/interface'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import CenaDoGuia, { type AssuntoDoGuia } from './CenaDoGuia'
import type { DestinoDoPasso, ProximoPasso } from './proximoPasso'
import estilos from './GuiaDoJogador.module.css'

const TRILHA: readonly { icone: NomeDoIconeDoJogo; rotulo: string }[] = [
  { icone: 'picareta', rotulo: 'Minerar' },
  { icone: 'livro-abrir', rotulo: 'Cartas' },
  { icone: 'ferreiro', rotulo: 'Lapidar' },
  { icone: 'espada-longa', rotulo: 'Lutar' },
]

function obterCena({ destino }: ProximoPasso): AssuntoDoGuia {
  if (destino.tipo === 'oficio') return destino.profissao
  if (destino.tipo === 'reconstrucao' || destino.tipo === 'equipamento') return 'obras'
  if (destino.tipo === 'pedidos') return 'taverna'
  return destino.tipo === 'servico' ? 'lutar' : destino.tipo
}

/** Traz o botão do passo para a vista; ele já está pulsando. */
export function mostrarAlvo(alvo: string) {
  const elemento = document.querySelector<HTMLElement>(`[data-alvo="${alvo}"]`)
  elemento?.scrollIntoView({ block: 'center' })
  elemento?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
}

export default function GuiaDoJogador({ passo, noLugar, destacado, aoIr, aoOcultar }: {
  passo: ProximoPasso
  /** Verdadeiro quando a tela atual já é a do passo: o texto vira instrução e o botão mostra onde tocar. */
  noLugar: boolean
  /** Falso onde a tela já tem a própria ação dourada. */
  destacado: boolean
  aoIr: (destino: DestinoDoPasso) => void
  aoOcultar: () => void
}) {
  const raizRef = useRef<HTMLElement>(null)
  const anterior = useRef(passo.id)
  useEffect(() => {
    if (anterior.current !== passo.id) {
      // O passo anterior costuma terminar com a tela rolada até o botão; o novo começa pelo cartão.
      raizRef.current?.scrollIntoView({ block: 'center' })
      celebrar(raizRef.current, 'conquista')
    }
    anterior.current = passo.id
  }, [passo.id])

  if (noLugar && !passo.textoNoLugar) return null
  const { numero, alvo } = passo
  return (
    <section ref={raizRef} className={estilos.raiz} aria-label="Próximo passo" data-guia-do-jogador={passo.id}>
      <div className={estilos.cena}><CenaDoGuia assunto={obterCena(passo)} /></div>
      <div className={estilos.corpo}>
        <div className={estilos.topo}>
          <p className={estilos.etapa}>{numero ? `Primeiros passos · ${numero} de ${TRILHA.length}` : 'Próximo passo'}</p>
          <Button variant="ghost" size="sm" onClick={aoOcultar} aria-label={numero ? 'Pular tutorial' : 'Ocultar dicas'}>{numero ? 'Pular' : 'Ocultar'}</Button>
        </div>
        <div className={estilos.texto} aria-live="polite">
          <h2 key={passo.id}>{passo.titulo}</h2>
          <p>{noLugar ? passo.textoNoLugar : passo.texto}</p>
        </div>
        {noLugar
          ? alvo ? <Button variant="secondary" onClick={() => mostrarAlvo(alvo)}>Mostrar onde</Button> : null
          : <Button variant={destacado ? 'primary' : 'secondary'} onClick={() => aoIr(passo.destino)}>{passo.acao}</Button>}
      </div>
      {numero ? (
        <ol className={estilos.trilha} aria-hidden="true">
          {TRILHA.map(({ icone, rotulo }, indice) => {
            const estado = indice + 1 < numero ? 'feito' : indice + 1 === numero ? 'atual' : 'depois'
            return <li key={rotulo} data-estado={estado}><IconeDoJogo icone={icone} tamanho={24} /><span>{rotulo}{estado === 'feito' ? ' ✓' : ''}</span></li>
          })}
        </ol>
      ) : null}
    </section>
  )
}
