/** @file Travessia da armadilha: pare o marcador na faixa segura ou aceite passar devagar pela metade do dano. */
import { useEffect, useMemo, useRef } from 'react'
import { avaliarTravessia, obterMargemDaTravessia, type DesempenhoNaTravessia } from '@paralaxe/dominio'
import { Button } from '@/compartilhado/componentes/interface'
import { useMovimentoReduzido } from '@/compartilhado/animacao/useMovimentoReduzido'
import estilos from '@/funcionalidades/aventura/masmorra/masmorra.module.css'

const PERIODO = 1900

/** Vai e volta entre 0 e 1 em velocidade constante. */
export const posicaoDoMarcador = (ms: number, periodo = PERIODO) => { const f = (ms % periodo) / periodo; return f < 0.5 ? f * 2 : 2 - f * 2 }

export default function TravessiaDaArmadilha({ destreza, semente, ocupado, aoAtravessar }: {
  destreza: number; semente: number; ocupado: boolean; aoAtravessar: (desempenho: DesempenhoNaTravessia) => void
}) {
  const reduzido = useMovimentoReduzido()
  const periodo = reduzido ? PERIODO * 2 : PERIODO
  const marcador = useRef<HTMLSpanElement>(null)
  const posicao = useRef(0)
  const centro = useMemo(() => 0.3 + (Math.abs(semente) % 41) / 100, [semente])
  const margem = obterMargemDaTravessia(destreza)

  useEffect(() => {
    if (ocupado) return
    const inicio = performance.now()
    let quadro = requestAnimationFrame(function mover(agora) {
      posicao.current = posicaoDoMarcador(Math.max(0, agora - inicio), periodo)
      if (marcador.current) marcador.current.style.insetInlineStart = `${posicao.current * 100}%`
      quadro = requestAnimationFrame(mover)
    })
    return () => cancelAnimationFrame(quadro)
  }, [ocupado, periodo])

  const faixa = (m: number) => ({ insetInlineStart: `${(centro - m) * 100}%`, inlineSize: `${m * 200}%` })
  return (
    <div className={estilos.travessia}>
      <p className="atenuado">As estacas sobem e descem. Atravesse com o marcador na faixa clara para sair ileso; na faixa ao redor, o dano cai pela metade.</p>
      <div className={estilos.trilho} aria-hidden="true">
        <span className={estilos.faixaParcial} style={faixa(margem * 2)} />
        <span className={estilos.faixaSegura} style={faixa(margem)} />
        <span ref={marcador} className={estilos.marcador} />
      </div>
      <div className="botao-linhaDeDados">
        <Button variant="primary" disabled={ocupado} onClick={() => aoAtravessar(avaliarTravessia(posicao.current, centro, destreza))}>Atravessar agora</Button>
        <Button variant="secondary" disabled={ocupado} onClick={() => aoAtravessar('parcial')}>Passar devagar (metade do dano)</Button>
      </div>
    </div>
  )
}
