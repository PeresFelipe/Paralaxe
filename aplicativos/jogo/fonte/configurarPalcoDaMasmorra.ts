import type Phaser from 'phaser'
import type { Room } from '@/terceiros/dungeonCrawlerNow/DungeonGenerator'
import { TILE_SIZE } from '@/terceiros/dungeonCrawlerNow/AssetGenerator'

/** Subconjunto do motor necessário para configurar o palco, injetável nos testes. */
export type MotorDoPalco = Pick<typeof Phaser, 'AUTO' | 'Scale'>

type OpcoesDoPalco = Pick<
  Phaser.Types.Core.GameConfig,
  'type' | 'parent' | 'width' | 'height' | 'scale' | 'pixelArt' | 'audio' | 'input' | 'banner'
>

/**
 * Configura a cena para dispositivos variados sem alterar sua resolução lógica.
 * WebGL é preferido pelo motor e Canvas permanece como fallback automático.
 */
export function criarOpcoesDoPalco(
  motor: MotorDoPalco,
  parent: HTMLElement,
  room: Pick<Room, 'width' | 'height'>,
): OpcoesDoPalco {
  return {
    type: motor.AUTO,
    parent,
    width: (room.width + 2) * TILE_SIZE,
    height: (room.height + 2) * TILE_SIZE,
    scale: {
      mode: motor.Scale.FIT,
      autoCenter: motor.Scale.CENTER_BOTH,
      autoRound: true,
    },
    pixelArt: true,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    banner: false,
  }
}
