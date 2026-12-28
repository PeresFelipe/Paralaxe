/**
 * @file Aplica a recompensa do combate introdutório contra o lobo da estrada.
 * Reaproveita o resultado do motor e acrescenta o bônus do primeiro serviço uma única vez.
 */
import type { PartidaLocal } from './personagem'
import { aplicarResultadoDeCombate } from '../combate/combate'
import type { ResultadoDeCombate } from '../combate/tiposDeCombate'
import { concederXpGeral } from './progressao'

/** Repetir o lobo é treino: sem isto, segundos de luta fácil renderiam mais que uma expedição. */
export const XP_DO_LOBO_REPETIDO = 5

/** Somado ao prêmio comum, só na primeira vitória. */
export const PREMIO_DA_PRIMEIRA_ESTRADA = { moedas: 40, xp: 25 } as const

/** Recompensa que vale para esta partida; aplicar duas vezes dá o mesmo resultado. */
export function ajustarRecompensaDaEstrada(partida: PartidaLocal, resultado: ResultadoDeCombate): ResultadoDeCombate {
  if (!partida.combate.loboDerrotado || resultado.xpConcedido <= XP_DO_LOBO_REPETIDO) return resultado
  return { ...resultado, xpConcedido: XP_DO_LOBO_REPETIDO,
    registro: resultado.registro.map(entrada => ({ ...entrada,
      mensagem: entrada.mensagem.replace(`+${resultado.xpConcedido} XP`, `+${XP_DO_LOBO_REPETIDO} XP`) })) }
}

/** Concede 40 moedas e 25 XP extras apenas na primeira vitória; as vitórias seguintes valem o treino. */
export function aplicarResultadoDoCombateNaEstrada(
  partida: PartidaLocal,
  original: ResultadoDeCombate,
  agora: string,
): PartidaLocal {
  const resultado = ajustarRecompensaDaEstrada(partida, original)
  const primeiroServicoConcluir = resultado.desfecho === "vitoria" && !partida.combate.loboDerrotado
  // A condição de primeira vitória usa a partida anterior, antes que o motor marque loboDerrotado.
  let proximo = aplicarResultadoDeCombate(partida, "inimigo.estrada-lobo", resultado, agora)

  // A aplicação básica já somou XP. Recuperar a base antes de concederXpGeral evita somar duas vezes
  // e permite que a função de progressão calcule níveis e pontos de atributo.
  if (!primeiroServicoConcluir) {
    return concederXpGeral(
      { ...proximo, personagem: { ...proximo.personagem, xp: partida.personagem.xp } },
      resultado.xpConcedido,
      agora,
    )
  }

  proximo = {
    ...proximo,
    personagem: {
      ...proximo.personagem,
      xp: partida.personagem.xp,
      ouro: proximo.personagem.ouro + PREMIO_DA_PRIMEIRA_ESTRADA.moedas,
    },
  }

  return concederXpGeral(proximo, resultado.xpConcedido + PREMIO_DA_PRIMEIRA_ESTRADA.xp, agora)
}
