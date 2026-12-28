/** @file Volume dos efeitos e da música. São do navegador, como as outras preferências de tela. */
import { guardarOpcao, lerOpcao } from '@/compartilhado/preferencias/preferenciasDeLeitura'

/** O primeiro é o valor de quem nunca escolheu. */
export const VOLUMES = ['medio', 'desligado', 'baixo', 'alto'] as const
export type Volume = (typeof VOLUMES)[number]
export type CanalDeSom = 'efeitos' | 'musica'
export const GANHO_DO_VOLUME: Record<Volume, number> = { desligado: 0, baixo: 0.3, medio: 0.6, alto: 1 }
const chave = (canal: CanalDeSom) => `paralaxe.ui.som.${canal}`

export const lerVolume = (canal: CanalDeSom, ...origem: [Pick<Storage, 'getItem'> | null] | []) => lerOpcao(chave(canal), VOLUMES, ...origem)
export const guardarVolume = (canal: CanalDeSom, volume: Volume) => guardarOpcao(chave(canal), volume)
