/** @file Canvas do duelo nos caminhos. A luta é contada também pelas barras e pelo relato em texto. */
import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { obterDesenhoDaCriatura } from '@/funcionalidades/aventura/caminhos/criaturas'
import estilosDoClima from '@/funcionalidades/clima/clima.module.css'
import { useMovimentoReduzido } from '@/compartilhado/animacao/useMovimentoReduzido'
import { ALTURA_DO_PALCO, criarPalcoDoDuelo, LARGURA_DO_PALCO, type ControleDoDuelo } from './motorDoDuelo'
import estilos from './estrada.module.css'

export default function PalcoDoDuelo({ classe, idDoInimigo, fundo, controle, children }: {
  classe: IdDaClasseDoPersonagem; idDoInimigo: string; fundo: string; controle: RefObject<ControleDoDuelo | null>
  /** O que cai por cima da cena, como o clima. */
  children?: ReactNode
}) {
  const tela = useRef<HTMLCanvasElement>(null)
  const reduzido = useMovimentoReduzido()
  useEffect(() => {
    if (!tela.current) return
    const palco = criarPalcoDoDuelo(tela.current, classe, obterDesenhoDaCriatura(idDoInimigo), fundo, reduzido)
    controle.current = palco
    return () => { palco.destruir(); controle.current = null }
  }, [classe, controle, fundo, idDoInimigo, reduzido])
  return (
    <div className={estilosDoClima.cena}>
      <canvas ref={tela} className={estilos.palco} width={LARGURA_DO_PALCO} height={ALTURA_DO_PALCO} aria-hidden="true" />
      {children}
    </div>
  )
}
