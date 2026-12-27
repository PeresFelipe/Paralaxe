/** @file Opções da cena em Phaser: tamanho, escala e pixels nítidos. */
import type Phaser from 'phaser'
import { CASA, COLUNAS, LINHAS } from './disposicaoDaSala'

/** Quatro pixels de tela por pixel de arte: texto e câmera se movem entre os pixels do desenho. */
const DENSIDADE = 4

/** Subconjunto do motor necessário para configurar o palco, injetável nos testes. */
export type MotorDoPalco = Pick<typeof Phaser, 'AUTO' | 'Scale'>

/**
 * Configura a cena para dispositivos variados sem alterar sua resolução lógica.
 * WebGL é preferido pelo motor e Canvas permanece como fallback automático.
 * O toque não é capturado: arrastar sobre a sala continua rolando a página.
 */
export function criarOpcoesDoPalco(motor: MotorDoPalco, parent: HTMLElement) {
  return {
    type: motor.AUTO,
    parent,
    width: COLUNAS * CASA * DENSIDADE,
    height: LINHAS * CASA * DENSIDADE,
    scale: { mode: motor.Scale.FIT, autoCenter: motor.Scale.CENTER_BOTH, autoRound: true },
    pixelArt: true,
    audio: { noAudio: true },
    input: { keyboard: false, gamepad: false, mouse: { preventDefaultWheel: false, preventDefaultDown: false, preventDefaultUp: false, preventDefaultMove: false }, touch: { capture: false } },
    banner: false,
  } satisfies Phaser.Types.Core.GameConfig
}
