/** @file Aviso no alto da tela quando algo é liberado. Várias de uma vez, como num personagem antigo, cabem no mesmo aviso. */
import { useEffect, useRef } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import { obterDuracaoDoAviso } from '@/compartilhado/preferencias/preferenciasDeLeitura'
import { tocar } from '@/compartilhado/som/tocador'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import { obterConquistas, somarMoedas } from './conquistasLiberadas'
import DesenhoDaConquista from './DesenhoDaConquista'
import estilos from './conquistas.module.css'

const DESENHOS_NO_AVISO = 5

export default function AvisoDeConquista({ ids, aoVer, aoDispensar }: { ids: readonly string[]; aoVer: () => void; aoDispensar: () => void }) {
  const desenhos = useRef<HTMLDivElement>(null)
  const quantas = ids.length
  useEffect(() => {
    tocar('conquista')
    celebrar(desenhos.current, 'conquista')
    const duracao = obterDuracaoDoAviso()
    if (duracao === null) return
    const espera = window.setTimeout(aoDispensar, duracao)
    return () => window.clearTimeout(espera)
  }, [quantas, aoDispensar])

  const conquistas = obterConquistas(ids)
  const unica = conquistas.length === 1 ? conquistas[0]! : null
  const restantes = conquistas.length - DESENHOS_NO_AVISO
  return (
    <section className={estilos.aviso} aria-label="Conquista liberada">
      <div ref={desenhos} className={estilos.desenhos}>
        {conquistas.slice(0, DESENHOS_NO_AVISO).map(({ id }) => <DesenhoDaConquista key={id} id={id} feita />)}
        {restantes > 0 ? <strong aria-hidden="true">+{restantes}</strong> : null}
      </div>
      <div className={estilos.textoDoAviso} role="status">
        <p>{unica ? 'Conquista liberada' : 'Conquistas liberadas'}</p>
        <h2>{unica ? unica.nome : `${conquistas.length} de uma vez`}</h2>
        {unica ? <p>{unica.descricao}</p> : null}
        <p data-tom="ganho">+{somarMoedas(conquistas).toLocaleString('pt-BR')} moedas</p>
      </div>
      <div className={estilos.acoesDoAviso}>
        <Button variant="secondary" size="sm" onClick={aoVer}>Ver conquistas</Button>
        <Button variant="ghost" size="sm" onClick={aoDispensar}>Fechar</Button>
      </div>
    </section>
  )
}
