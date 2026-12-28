/**
 * @file Sentido das cores de texto do jogo. A cor reforça uma informação que já está escrita; nunca a substitui.
 * perigo (vermelho): perda, dano, falta ou erro. atencao (amarelo): requisito, risco próximo ou crítico.
 * ganho (verde): cura, conquista ou pronto. raro (azul), epico (roxo) e lendario (laranja): raridade. Sem tom: texto comum.
 */
import type { EntradaDoRegistroDeCombate, RaridadeDoEquipamento } from '@paralaxe/dominio'

export type Tom = 'perigo' | 'atencao' | 'ganho' | 'raro' | 'epico' | 'lendario'

/** Acontecimentos rotineiros da luta ficam neutros, para que dano sofrido, avisos e curas se destaquem. */
export function obterTomDoRegistro(entrada: Pick<EntradaDoRegistroDeCombate, 'agente' | 'tipo' | 'mensagem' | 'dano' | 'critico'>): Tom | undefined {
  if (entrada.tipo === 'avisoDeAtaque') return 'atencao'
  if (entrada.agente !== 'jogador' && entrada.agente !== 'parceira' && entrada.dano) return 'perigo'
  if (entrada.critico) return 'atencao'
  if (entrada.tipo === 'consumivel' || entrada.tipo === 'interromper') return 'ganho'
  if (entrada.agente === 'jogador' && /\b(recupera|restaura)\b/.test(entrada.mensagem)) return 'ganho'
  return undefined
}

export function obterTomDoDesfecho(desfecho: string): Tom {
  return desfecho === 'vitoria' ? 'ganho' : desfecho === 'derrota' ? 'perigo' : 'atencao'
}

/** Vida só ganha cor quando pede uma decisão: metade ou menos avisa, um quarto ou menos alarma. */
export function obterTomDaVida(vida: number, maximo: number): Tom | undefined {
  const fracao = vida / Math.max(1, maximo)
  return fracao <= 0.25 ? 'perigo' : fracao <= 0.5 ? 'atencao' : undefined
}

export function obterTomDaOcupacao(usados: number, limite: number): Tom | undefined {
  const fracao = usados / Math.max(1, limite)
  return fracao >= 1 ? 'perigo' : fracao >= 0.85 ? 'atencao' : undefined
}

export function obterTomDaChance(chance: number): Tom {
  return chance >= 0.75 ? 'ganho' : chance >= 0.6 ? 'atencao' : 'perigo'
}

export function obterTomDaRaridade(raridade: RaridadeDoEquipamento | undefined): Tom | undefined {
  if (!raridade || raridade === 'comum') return undefined
  return raridade === 'incomum' ? 'ganho' : raridade === 'reliquia' ? 'lendario' : raridade
}
