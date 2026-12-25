/**
 * @file Progressão geral e distribuição confirmada de atributos.
 * A experiência geral é acumulada ao longo da partida; cada nível ganho concede um ponto.
 */
import { CHAVES_DOS_ATRIBUTOS, type AtributosDoPersonagem, type ChaveDeAtributo, type PartidaLocal } from './personagem'

/** Custos por transição, não acumulados. Os nove primeiros preservam o balanceamento histórico. */
export const XP_GERAL_PARA_PROXIMO_NIVEL = [
  100,
  150,
  225,
  325,
  450,
  600,
  775,
  975,
  1200,
  ...Array.from({ length: 89 }, (_, indice) => {
    const faixa = indice + 1
    return Math.round(1200 + faixa * 155 + Math.pow(faixa, 1.6) * 22)
  }),
] as const

/** Regra canônica: níveis gerais 1–99. Os custos novos são valores provisórios. */
export const NIVEL_GERAL_MAXIMO = 99
/** Alias legado para evitar quebra de importações antigas, mantendo o limite efetivo atualizado. */
export const NIVEL_GERAL_MAXIMO_V01 = NIVEL_GERAL_MAXIMO

export type DistribuicaoDeAtributos = Partial<Record<ChaveDeAtributo, number>>

/** Soma os custos até localizar o nível correspondente à experiência total, respeitando o teto da versão. */
export function obterNivelGeralPorXp(totalXp: number) {
  let nivel = 1
  let acumulado = 0

  for (const exigido of XP_GERAL_PARA_PROXIMO_NIVEL) {
    acumulado += exigido
    if (totalXp < acumulado) break
    nivel += 1
  }

  return Math.min(nivel, NIVEL_GERAL_MAXIMO)
}

/**
 * Concede experiência não negativa e contabiliza todos os níveis atravessados de uma vez.
 * Preserva níveis de partidas já avançadas, mesmo se a tabela de experiência mudar.
 */
export function concederXpGeral(
  partida: PartidaLocal,
  quantidadeTotal: number,
  agora: string,
): PartidaLocal {
  if (!Number.isFinite(quantidadeTotal) || quantidadeTotal < 0) {
    throw new Error('XP Geral concedido precisa ser um valor não negativo.')
  }

  if (quantidadeTotal === 0) return partida

  const xp = partida.personagem.xp + quantidadeTotal
  const nivel = Math.max(partida.personagem.nivel, obterNivelGeralPorXp(xp))
  const niveisGanhos = Math.max(0, nivel - partida.personagem.nivel)

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      xp,
      nivel,
      pontosDeAtributoDisponiveis: partida.personagem.pontosDeAtributoDisponiveis + niveisGanhos,
    },
  }
}

/**
 * Acerta o nível geral pelo XP que a partida já tem. Ofícios e masmorra apenas somam XP;
 * sem este passo, o personagem ficaria no nível antigo. Devolve a mesma partida se nada mudou.
 */
export function atualizarNivelGeral(partida: PartidaLocal): PartidaLocal {
  const { personagem } = partida
  const nivel = Math.max(personagem.nivel, obterNivelGeralPorXp(personagem.xp))
  if (nivel === personagem.nivel) return partida
  return {
    ...partida,
    personagem: {
      ...personagem,
      nivel,
      pontosDeAtributoDisponiveis: personagem.pontosDeAtributoDisponiveis + nivel - personagem.nivel,
    },
  }
}

/** Valida toda a proposta antes de devolver os atributos alterados e descontar os pontos usados. */
export function distribuirPontosDeAtributo(
  partida: PartidaLocal,
  distribuicao: DistribuicaoDeAtributos,
  agora: string,
): PartidaLocal {
  let gastoPontos = 0
  const atributos = { ...partida.personagem.atributos }

  for (const chave of CHAVES_DOS_ATRIBUTOS) {
    const quantidadeTotal = distribuicao[chave] ?? 0
    if (!Number.isInteger(quantidadeTotal) || quantidadeTotal < 0) {
      throw new Error('A distribuição de atributos precisa usar valores inteiros não negativos.')
    }
    gastoPontos += quantidadeTotal
    atributos[chave] += quantidadeTotal
  }

  if (gastoPontos <= 0) {
    throw new Error('Distribua pelo menos um ponto de atributo antes de confirmar.')
  }

  if (gastoPontos > partida.personagem.pontosDeAtributoDisponiveis) {
    throw new Error('A distribuição excede os pontos de atributo disponíveis.')
  }

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      atributos,
      pontosDeAtributoDisponiveis: partida.personagem.pontosDeAtributoDisponiveis - gastoPontos,
    },
  }
}

/** Moedas por ponto devolvido ao refazer os atributos. */
export const PRECO_POR_PONTO_REFEITO = 10

/** Pontos que a pessoa colocou além dos atributos iniciais da classe, e o preço para tê-los de volta. */
export function obterCustoParaRefazerAtributos(partida: PartidaLocal, daClasse: AtributosDoPersonagem) {
  const pontos = CHAVES_DOS_ATRIBUTOS.reduce(
    (total, chave) => total + Math.max(0, partida.personagem.atributos[chave] - daClasse[chave]), 0)
  return { pontos, preco: pontos * PRECO_POR_PONTO_REFEITO }
}

/** Devolve todos os pontos distribuídos. Bônus de peças e Prestígio são somados à parte e não mudam. */
export function refazerAtributos(partida: PartidaLocal, daClasse: AtributosDoPersonagem, agora: string): PartidaLocal {
  if (partida.masmorra.expedicaoAtiva) throw new Error('Termine a expedição antes de refazer os atributos.')
  const { pontos, preco } = obterCustoParaRefazerAtributos(partida, daClasse)
  if (pontos === 0) throw new Error('Você ainda não distribuiu nenhum ponto.')
  if (partida.personagem.ouro < preco) throw new Error('Moedas insuficientes para refazer os atributos.')
  const atributos = { ...partida.personagem.atributos }
  for (const chave of CHAVES_DOS_ATRIBUTOS) atributos[chave] = Math.min(atributos[chave], daClasse[chave])
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      atributos,
      ouro: partida.personagem.ouro - preco,
      pontosDeAtributoDisponiveis: partida.personagem.pontosDeAtributoDisponiveis + pontos,
    },
  }
}
