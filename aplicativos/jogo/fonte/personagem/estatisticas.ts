/** @file Texto e tom das mudanças de estatística, iguais na ficha, na bolsa e na fabricação. */
import type { ChaveComparada, LinhaDeComparacao } from '@paralaxe/conteudo'
import type { Tom } from '@/tons/tons'

export function formatarEstatistica(chave: ChaveComparada, valor: number) {
  if (chave === 'chanceDeCritico') return `${Number((valor * 100).toFixed(2)).toLocaleString('pt-BR')}%`
  return Number(valor.toFixed(2)).toLocaleString('pt-BR')
}

/** No tempo entre golpes, menos é melhor. */
export function ehGanho({ chave, diferenca }: Pick<LinhaDeComparacao, 'chave' | 'diferenca'>) {
  return diferenca > 0 === (chave !== 'intervaloDeAcaoEmSegundos')
}

export function obterTomDaMudanca(linha: Pick<LinhaDeComparacao, 'chave' | 'diferenca'>): Tom | undefined {
  return linha.diferenca ? (ehGanho(linha) ? 'ganho' : 'perigo') : undefined
}
