/** @file Percentual de ocupação da bolsa para feedback visual; não participa das regras do domínio. */
export function obterPercentualDeOcupacao(ocupados: number, limite: number): number {
  if (!Number.isFinite(ocupados) || !Number.isFinite(limite) || limite <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((ocupados / limite) * 100)))
}
