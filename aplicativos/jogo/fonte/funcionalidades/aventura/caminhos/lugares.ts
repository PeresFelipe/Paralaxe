/** @file Cenário de cada caminho: fundo e objetos que reagem ao toque. Nenhum objeto dá prêmio. */

/** A ordem é a mesma de OBJETOS em ferramentas/arte/montarCaminhos.py: cada nome é uma linha da folha. */
const LINHAS = [
  'barril', 'caixote', 'vaso', 'cristal', 'bau', 'bauDourado', 'alavanca', 'tocha', 'fogueira', 'bandeira',
  'carvalho', 'pinheiro', 'arbusto', 'flores', 'toco', 'pedras', 'rochedo', 'feno', 'placa',
] as const
export type NomeDoObjeto = (typeof LINHAS)[number]
/**
 * quebra: parte e volta depois; abre: tampa que alterna; alavanca: apaga e acende o fogo do lugar;
 * fogo: chama que apaga e acende; vento: balança sem parar, mais forte ao toque; balanca: sacode e solta pedacinhos.
 */
export type ReacaoDoObjeto = 'quebra' | 'abre' | 'alavanca' | 'fogo' | 'vento' | 'balanca'
interface DefinicaoDoObjeto { linha: number; reacao: ReacaoDoObjeto; escala: number; cor: string }

export const FOLHA_DOS_OBJETOS = '/arte/caminhos/objetos.png'
const definir = (nome: NomeDoObjeto, reacao: ReacaoDoObjeto, cor: string, escala = 3): DefinicaoDoObjeto => ({ linha: LINHAS.indexOf(nome), reacao, escala, cor })
export const OBJETOS: Readonly<Record<NomeDoObjeto, DefinicaoDoObjeto>> = {
  barril: definir('barril', 'quebra', '#c9803f'), caixote: definir('caixote', 'quebra', '#dd9145'), vaso: definir('vaso', 'quebra', '#d8783c'), cristal: definir('cristal', 'quebra', '#b06be8'),
  bau: definir('bau', 'abre', '#ffd45e'), bauDourado: definir('bauDourado', 'abre', '#ffd45e'),
  alavanca: definir('alavanca', 'alavanca', '#b4bda9'), tocha: definir('tocha', 'fogo', '#ff9a3c'), fogueira: definir('fogueira', 'fogo', '#ff9a3c'), bandeira: definir('bandeira', 'vento', '#c73535', 4),
  carvalho: definir('carvalho', 'balanca', '#5cb04c', 5), pinheiro: definir('pinheiro', 'balanca', '#3f8f5f', 5), arbusto: definir('arbusto', 'balanca', '#6fbf52'),
  flores: definir('flores', 'balanca', '#f08fb0'), toco: definir('toco', 'balanca', '#c99a5b'), pedras: definir('pedras', 'balanca', '#a9a6b4'), rochedo: definir('rochedo', 'balanca', '#a9a6b4', 4),
  feno: definir('feno', 'balanca', '#f0b84a', 4), placa: definir('placa', 'balanca', '#dd9145'),
}

export interface ObjetoNoLugar { nome: NomeDoObjeto; x: number; y: number }
/** `chao` é a linha mais ao fundo em que se anda. */
export interface CenarioDoCaminho { fundo: string; chao: number; objetos: readonly ObjetoNoLugar[] }
const objeto = (nome: NomeDoObjeto, x: number, y: number): ObjetoNoLugar => ({ nome, x, y })

/** Posições na cena de 800 x 448. */
export const CENARIOS: Readonly<Record<string, CenarioDoCaminho>> = {
  estrada: { fundo: '/arte/estrada/fundo.png', chao: 300, objetos: [objeto('placa', 330, 262), objeto('feno', 690, 246), objeto('barril', 596, 262), objeto('flores', 60, 330), objeto('caixote', 748, 440), objeto('arbusto', 50, 444)] },
  bosque: { fundo: '/arte/caminhos/fundos/bosque.png', chao: 362, objetos: [objeto('carvalho', 130, 346), objeto('pinheiro', 420, 344), objeto('carvalho', 726, 348), objeto('flores', 280, 350), objeto('toco', 566, 356), objeto('arbusto', 44, 444), objeto('pedras', 752, 446)] },
  castelo: { fundo: '/arte/caminhos/fundos/castelo.png', chao: 362, objetos: [objeto('tocha', 80, 322), objeto('tocha', 516, 322), objeto('alavanca', 330, 326), objeto('bandeira', 640, 346), objeto('vaso', 226, 352), objeto('bau', 742, 356), objeto('barril', 46, 442), objeto('caixote', 756, 446)] },
  gruta: { fundo: '/arte/caminhos/fundos/gruta.png', chao: 362, objetos: [objeto('cristal', 90, 350), objeto('rochedo', 250, 346), objeto('fogueira', 430, 356), objeto('bauDourado', 728, 354), objeto('cristal', 596, 348), objeto('pedras', 52, 446), objeto('cristal', 756, 444)] },
}
/** Só onde há céu o clima aparece. */
export const ficaAoArLivre = (idDoCaminho: string) => idDoCaminho === 'estrada' || idDoCaminho === 'bosque'

export function obterCenario(idDoCaminho: string): CenarioDoCaminho {
  const cenario = Object.hasOwn(CENARIOS, idDoCaminho) ? CENARIOS[idDoCaminho] : undefined
  if (!cenario) throw new Error('Este caminho não tem cenário.')
  return cenario
}
