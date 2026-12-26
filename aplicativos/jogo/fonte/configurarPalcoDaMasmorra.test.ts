import { describe, expect, it } from 'vitest'
import { criarOpcoesDoPalco, type MotorDoPalco } from './configurarPalcoDaMasmorra'

describe('configuração do palco Phaser', () => {
  const motor = { AUTO: 0, Scale: { FIT: 1, CENTER_BOTH: 2 } } as unknown as MotorDoPalco

  it('prioriza WebGL com fallback automático, ajusta a cena ao container e mantém pixels inteiros', () => {
    const parent = {} as HTMLElement
    expect(criarOpcoesDoPalco(motor, parent)).toMatchObject({
      type: motor.AUTO, parent, width: 960, height: 576, pixelArt: true, audio: { noAudio: true }, banner: false,
      scale: { mode: motor.Scale.FIT, autoCenter: motor.Scale.CENTER_BOTH, autoRound: true },
    })
  })

  it('aceita toque sem impedir a rolagem da página e deixa o teclado para os botões', () => {
    const { input } = criarOpcoesDoPalco(motor, {} as HTMLElement)
    expect(input).toMatchObject({ keyboard: false, gamepad: false, touch: { capture: false }, mouse: { preventDefaultWheel: false } })
  })
})
