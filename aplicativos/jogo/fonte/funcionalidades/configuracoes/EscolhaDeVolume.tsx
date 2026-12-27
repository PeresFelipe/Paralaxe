/** @file Volume dos efeitos e da música em Configurações. */
import { useState } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import type { CanalDeSom, Volume } from '@/compartilhado/som/preferenciasDeSom'
import { definirVolume, liberarSom, obterVolume, tocar } from '@/compartilhado/som/tocador'

const ESCOLHAS: readonly [Volume, string][] = [['desligado', 'Desligado'], ['baixo', 'Baixo'], ['medio', 'Médio'], ['alto', 'Alto']]

export default function EscolhaDeVolume({ canal, rotuladoPor, className }: { canal: CanalDeSom; rotuladoPor: string; className?: string | undefined }) {
  const [atual, definirAtual] = useState(() => obterVolume(canal))
  return (
    <div className={className} role="group" aria-labelledby={rotuladoPor} data-som="proprio">
      {ESCOLHAS.map(([volume, rotulo]) => (
        <Button key={volume} variant="tab" aria-pressed={atual === volume} onClick={() => {
          definirAtual(volume)
          liberarSom()
          definirVolume(canal, volume)
          // Amostra do volume escolhido.
          if (canal === 'efeitos') tocar('moeda')
        }}>{rotulo}</Button>
      ))}
    </div>
  )
}
