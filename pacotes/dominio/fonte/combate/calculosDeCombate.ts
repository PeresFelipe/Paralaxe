/**
 * @file Contas puras do combate: escalonamento, defesa, acerto e dano. Uso interno do domínio.
 */
import type { GrauDeEscalonamento } from '../personagem/equipamento'
import type { AtributosDoPersonagem } from '../personagem/personagem'
import type { NivelDeResistencia } from './tiposDeCombate'

/** Converte os graus de escalonamento da arma ou magia em pesos aplicados aos atributos. */
const ESCALONAMENTO: Record<GrauDeEscalonamento, number> = { S: 1, A: 0.85, B: 0.7, C: 0.5, D: 0.3, E: 0.15 }

export const RESISTENCIA_A_DANO: Record<NivelDeResistencia, number> = {
  fraco: 1.25,
  normal: 1,
  resistente: 0.8,
  "muito-resistente": 0.6,
  imune: 0,
}

/** Tolerância para comparar instantes calculados com números fracionários sem perder ações simultâneas. */
export const EPSILON = 0.000001

export function limitar(valor: number, minimo: number, maximo: number) {
  return Math.max(minimo, Math.min(maximo, valor))
}

/** Soma a contribuição de cada atributo multiplicada pelo peso do grau de escalonamento. */
export function escalonamentoContribuicao(
  atributos: AtributosDoPersonagem,
  escalonamento: Partial<Record<keyof AtributosDoPersonagem, GrauDeEscalonamento>>,
) {
  return Object.entries(escalonamento).reduce((total, [atributo, grau]) => {
    if (!grau) return total
    return total + atributos[atributo as keyof AtributosDoPersonagem] * ESCALONAMENTO[grau]
  }, 0)
}

/** Converte defesa em redução de dano com teto de 75%, levando o nível do atacante em conta. */
export function mitigacao(defesa: number, atacanteNivel: number) {
  return Math.min(0.75, defesa / (defesa + 100 + 5 * atacanteNivel))
}

/** Transforma precisão, evasão e bônus em probabilidade, limitada entre 70% e 99%. */
export function acertoChance(precisao: number, evasao: number, bonus = 0) {
  return limitar(0.9 + (precisao - evasao) * 0.0025 + bonus / 100, 0.7, 0.99)
}

/** Sorteia crítico e aplica multiplicadores e mitigação, arredondando com dano mínimo de 1 nesta versão. */
export function sortearDano(
  bruto: number,
  defesa: number,
  nivel: number,
  chanceDeCritico: number,
  aleatorio: () => number,
  multiplicador = 1,
) {
  const critico = aleatorio() < chanceDeCritico
  const dano = bruto * (critico ? 1.5 : 1) * multiplicador * (1 - mitigacao(defesa, nivel))
  return { dano: Math.max(1, Math.round(dano)), critico }
}
