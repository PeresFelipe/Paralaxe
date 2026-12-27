/** @file Sugere como repartir os pontos, na mesma proporção em que a classe começa o jogo. */
import { CHAVES_DOS_ATRIBUTOS, type AtributosDoPersonagem, type DistribuicaoDeAtributos } from '@paralaxe/dominio'

/** Reparte os pontos na mesma proporção em que a classe começa o jogo; as sobras vão para as maiores frações. */
export function sugerirDistribuicao(perfil: AtributosDoPersonagem, pontos: number): DistribuicaoDeAtributos {
  const total = CHAVES_DOS_ATRIBUTOS.reduce((soma, chave) => soma + perfil[chave], 0)
  const partes = CHAVES_DOS_ATRIBUTOS.map(chave => ({ chave, exato: total ? pontos * perfil[chave] / total : 0 }))
  const distribuicao: DistribuicaoDeAtributos = Object.fromEntries(partes.map(({ chave, exato }) => [chave, Math.floor(exato)]))
  const sobras = pontos - partes.reduce((soma, { exato }) => soma + Math.floor(exato), 0)
  for (const { chave } of partes.toSorted((a, b) => (b.exato % 1) - (a.exato % 1)).slice(0, sobras)) distribuicao[chave] = (distribuicao[chave] ?? 0) + 1
  return distribuicao
}
