import { version } from '../package.json'

/** Versão pública do jogo: vem do package.json do aplicativo, sem o último número quando ele é zero (0.5.0 → 0.5). */
export const VERSAO_DO_JOGO = version.replace(/\.0$/, '')
