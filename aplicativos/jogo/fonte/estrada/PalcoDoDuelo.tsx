/** @file Canvas do duelo nos caminhos. A luta é contada também pelas barras e pelo relato em texto. */
import { useEffect, useRef, type RefObject } from 'react'
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { obterDesenhoDaCriatura } from '@/caminhos/criaturas'
import { useMovimentoReduzido } from '@/vida/useMovimentoReduzido'
import { ALTURA_DO_PALCO, criarPalcoDoDuelo, LARGURA_DO_PALCO, type ControleDoDuelo } from './motorDoDuelo'
import estilos from './estrada.module.css'

export default function PalcoDoDuelo({ classe, idDoInimigo, fundo, controle }: {
  classe: IdDaClasseDoPersonagem; idDoInimigo: string; fundo: string; controle: RefObject<ControleDoDuelo | null>
}) {
  const tela = useRef<HTMLCanvasElement>(null)
  const reduzido = useMovimentoReduzido()
  useEffect(() => {
    if (!tela.current) return
    const palco = criarPalcoDoDuelo(tela.current, classe, obterDesenhoDaCriatura(idDoInimigo), fundo, reduzido)
    controle.current = palco
    return () => { palco.destruir(); controle.current = null }
  }, [classe, controle, fundo, idDoInimigo, reduzido])
  return <canvas ref={tela} className={estilos.palco} width={LARGURA_DO_PALCO} height={ALTURA_DO_PALCO} aria-hidden="true" />
}
