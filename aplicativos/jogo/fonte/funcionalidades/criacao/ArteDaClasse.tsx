/** @file O herói de cada classe, animado. A ampliação é sempre inteira: fora dela, os pixels saem desiguais ou somem. */
import type { CSSProperties } from 'react'
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { HEROIS } from '@/funcionalidades/aventura/duelo/lutadores'
import estilos from './ArteDaClasse.module.css'

/** `quadros` não conta o primeiro repetido no fim de algumas folhas. As escalas deixam os seis com altura parecida. */
export const EXIBICAO_DAS_CLASSES: Record<IdDaClasseDoPersonagem, { escala: number; quadros: number }> = {
  guerreiro: { escala: 3, quadros: 7 },
  mago: { escala: 1, quadros: 6 },
  cacador: { escala: 2, quadros: 6 },
  acolito: { escala: 2, quadros: 4 },
  ladino: { escala: 2, quadros: 2 },
  errante: { escala: 3, quadros: 4 },
}
const TEMPO_DO_QUADRO = 120
const CICLO_MINIMO = 720

export default function ArteDaClasse({ classe }: { classe: IdDaClasseDoPersonagem }) {
  const { largura, altura, centro, pes, parado } = HEROIS[classe]
  const { escala, quadros } = EXIBICAO_DAS_CLASSES[classe]
  const estilo = {
    inlineSize: largura * escala, blockSize: altura * escala,
    insetInlineStart: `calc(50% - ${centro * escala}px)`, insetBlockEnd: (pes - altura) * escala,
    backgroundImage: `url("${parado.arquivo}")`, backgroundSize: `${largura * escala * parado.quadros}px ${altura * escala}px`,
    animationDuration: `${Math.max(CICLO_MINIMO, quadros * TEMPO_DO_QUADRO)}ms`, animationTimingFunction: `steps(${quadros})`,
    '--fim-da-folha': `${-largura * escala * quadros}px`,
  } as CSSProperties
  return <span className={estilos.arte} data-classe={classe} aria-hidden="true"><span className={estilos.quadro} style={estilo} /></span>
}
