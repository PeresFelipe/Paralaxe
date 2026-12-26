/**
 * @file Vida Real: o que a pessoa fez fora do jogo vira XP, medido em tempo de trabalho.
 * O registro é de confiança, por isso tem um limite por dia. A partida guarda só quanto do limite foi usado:
 * o que a pessoa fez não é gravado, porque o save pode ir para a conta.
 */
import { ANIMO_MAXIMO, obterAnimo } from './animo'
import { IDS_DAS_PROFISSOES, aplicarXpDeProfissao, converterXpDeProfissaoEmXpGeral, type IdDaProfissao } from './ocioso'
import type { PartidaLocal } from '../personagem/personagem'

/** Minutos reais aceitos por dia. */
export const MINUTOS_DE_VIDA_REAL_POR_DIA = 40
/** Dois minutos reais valem um de trabalho: o limite do dia equivale a 20 minutos de ofício. */
export const SEGUNDOS_DE_TRABALHO_POR_MINUTO_REAL = 30
/** O que todo ofício rende, no mínimo, por segundo de coleta. Vale o mesmo do nível 1 ao 99. */
export const XP_DE_OFICIO_POR_SEGUNDO = 2
/** Direto para o herói: o dobro do que ele aprenderia pelo ofício, já que nenhum ofício ganha. */
export const XP_DO_HEROI_POR_SEGUNDO = 1
export const ANIMO_DE_UMA_NOITE_DE_SONO = 2

export type DestinoDaVidaReal = IdDaProfissao | 'heroi'

export interface EstadoDaVidaReal {
  /** Dia no fuso da pessoa, AAAA-MM-DD. */
  dia: string
  minutos: number
  /** O Ânimo da noite de sono já foi recebido neste dia. */
  animoRecebido: boolean
}

/** Dia no relógio da pessoa: o limite renova à meia-noite dela. */
export function obterDiaLocal(data: Date): string {
  return `${String(data.getFullYear()).padStart(4, '0')}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`
}

/** Uso do dia. Um dia anterior ao último usado não renova o limite. */
export function obterVidaReal({ vidaReal }: Pick<PartidaLocal, 'vidaReal'>, dia: string): EstadoDaVidaReal {
  return vidaReal && dia <= vidaReal.dia ? vidaReal : { dia, minutos: 0, animoRecebido: false }
}

export const obterMinutosRestantes = (partida: Pick<PartidaLocal, 'vidaReal'>, dia: string) => MINUTOS_DE_VIDA_REAL_POR_DIA - obterVidaReal(partida, dia).minutos

export function obterXpDaVidaReal(destino: DestinoDaVidaReal, minutos: number) {
  return minutos * SEGUNDOS_DE_TRABALHO_POR_MINUTO_REAL * (destino === 'heroi' ? XP_DO_HEROI_POR_SEGUNDO : XP_DE_OFICIO_POR_SEGUNDO)
}

function exigirForaDaMasmorra(partida: PartidaLocal) {
  if (partida.masmorra.expedicaoAtiva) throw new Error('Termine a expedição antes de receber.')
}

/** Credita até o limite do dia. O nível geral é acertado pela gravação, como nos outros ganhos de XP. */
export function registrarVidaReal(partida: PartidaLocal, destino: DestinoDaVidaReal, minutos: number, dia: string, agora: string): PartidaLocal {
  exigirForaDaMasmorra(partida)
  if (!Number.isInteger(minutos) || minutos <= 0) throw new Error('Escolha quanto tempo você fez.')
  if (destino !== 'heroi' && !IDS_DAS_PROFISSOES.includes(destino)) throw new Error('Escolha para onde vai o XP.')
  const uso = obterVidaReal(partida, dia)
  const aceitos = Math.min(minutos, MINUTOS_DE_VIDA_REAL_POR_DIA - uso.minutos)
  if (aceitos <= 0) throw new Error('Você já recebeu tudo por hoje.')
  const xp = obterXpDaVidaReal(destino, aceitos)
  const xpGeral = destino === 'heroi' ? xp : converterXpDeProfissaoEmXpGeral(partida.profissoes[destino], xp)
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: { ...partida.personagem, xp: partida.personagem.xp + xpGeral },
    profissoes: destino === 'heroi' ? partida.profissoes : { ...partida.profissoes, [destino]: aplicarXpDeProfissao(partida.profissoes[destino], xp).progresso },
    vidaReal: { ...uso, minutos: uso.minutos + aceitos },
  }
}

/** Uma vez por dia. Com o Ânimo cheio não há o que receber, e a vez continua guardada. */
export function registrarSono(partida: PartidaLocal, dia: string, agora: string): PartidaLocal {
  exigirForaDaMasmorra(partida)
  const uso = obterVidaReal(partida, dia)
  if (uso.animoRecebido) throw new Error('Você já recebeu o Ânimo de hoje.')
  const animo = obterAnimo(partida)
  if (animo.pontos >= ANIMO_MAXIMO) throw new Error('Seu Ânimo já está cheio.')
  const pontos = Math.min(ANIMO_MAXIMO, animo.pontos + ANIMO_DE_UMA_NOITE_DE_SONO)
  return {
    ...partida,
    atualizadoEm: agora,
    animo: { pontos, segundos: pontos === ANIMO_MAXIMO ? 0 : animo.segundos },
    vidaReal: { ...uso, animoRecebido: true },
  }
}
