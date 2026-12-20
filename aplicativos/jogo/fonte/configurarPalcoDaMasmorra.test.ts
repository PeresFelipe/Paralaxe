import { describe, expect, it } from 'vitest'
import { criarOpcoesDoPalco, type MotorDoPalco } from './configurarPalcoDaMasmorra'
import type { Room } from '@/terceiros/dungeonCrawlerNow/DungeonGenerator'

describe('configuração do palco Phaser', () => {
  const motor = {
    AUTO: 0,
    Scale: { FIT: 1, CENTER_BOTH: 2 },
  } as unknown as MotorDoPalco

  it('prioriza WebGL com fallback automático, ajusta a cena ao container e mantém pixels inteiros', () => {
    const parent = {} as HTMLElement
    const room = { width: 10, height: 8 } as Room

    expect(criarOpcoesDoPalco(motor, parent, room)).toEqual({
      type: motor.AUTO,
      parent,
      width: 192,
      height: 160,
      scale: {
        mode: motor.Scale.FIT,
        autoCenter: motor.Scale.CENTER_BOTH,
        autoRound: true,
      },
      pixelArt: true,
      audio: { noAudio: true },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      banner: false,
    })
  })

  it('calcula a resolução lógica a partir das dimensões da sala e não do tamanho do celular', () => {
    const parent = {} as HTMLElement
    const room = { width: 16, height: 12 } as Room
    const opcoes = criarOpcoesDoPalco(motor, parent, room)

    expect(opcoes.width).toBe(288)
    expect(opcoes.height).toBe(224)
  })
})
