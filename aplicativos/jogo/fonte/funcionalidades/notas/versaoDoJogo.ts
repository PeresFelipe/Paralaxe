/** @file Versão do jogo lida do package.json, como aparece em Configurações. */
import { version } from '../../../package.json'

/** Tira o último número quando ele é zero (0.5.0 → 0.5). */
export const encurtarVersao = (versao: string) => versao.replace(/^(\d+\.\d+)\.0$/, '$1')

/** Versão pública do jogo: vem do package.json do aplicativo. */
export const VERSAO_DO_JOGO = encurtarVersao(version)
