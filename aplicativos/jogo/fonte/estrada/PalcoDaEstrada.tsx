/** @file Canvas do duelo da Estrada Baixa. A luta é contada também pelas barras e pelo relato em texto. */
import { useEffect, useRef, type RefObject } from 'react'
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { useMovimentoReduzido } from '@/vida/useMovimentoReduzido'
import { ALTURA_DO_PALCO, criarPalcoDaEstrada, LARGURA_DO_PALCO, type ControleDaEstrada } from './motorDoDuelo'
import estilos from './estrada.module.css'

export default function PalcoDaEstrada({ classe, controle }: { classe: IdDaClasseDoPersonagem; controle: RefObject<ControleDaEstrada | null> }) {
  const tela = useRef<HTMLCanvasElement>(null)
  const reduzido = useMovimentoReduzido()
  useEffect(() => {
    if (!tela.current) return
    const palco = criarPalcoDaEstrada(tela.current, classe, reduzido)
    controle.current = palco
    return () => { palco.destruir(); controle.current = null }
  }, [classe, controle, reduzido])
  return <canvas ref={tela} className={estilos.palco} width={LARGURA_DO_PALCO} height={ALTURA_DO_PALCO} aria-hidden="true" />
}
