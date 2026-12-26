/** @file Compara dois momentos da mesma partida e resume o que foi liberado entre eles. */
import { CONQUISTAS, type Conquista } from '@paralaxe/conteudo'
import type { PartidaLocal } from '@paralaxe/dominio'

const conquistaPorId = new Map(CONQUISTAS.map(conquista => [conquista.id, conquista]))
export const obterConquistas = (ids: readonly string[]): Conquista[] => ids.flatMap(id => conquistaPorId.get(id) ?? [])

/** Usa as já pagas, e não as concluídas, porque o aviso conta as moedas que acabaram de chegar. */
export function obterConquistasLiberadas(antes: PartidaLocal, depois: PartidaLocal): string[] {
  if (antes.idDaPartida !== depois.idDaPartida || antes.desafios === depois.desafios) return []
  const anteriores = new Set(antes.desafios.idsPremiados)
  return obterConquistas(depois.desafios.idsPremiados ?? []).filter(({ id }) => !anteriores.has(id)).map(({ id }) => id)
}

export const somarMoedas = (conquistas: readonly Conquista[]) => conquistas.reduce((soma, { moedas }) => soma + moedas, 0)

/** Uma linha para a lista de avisos recentes. */
export function descreverLiberadas(ids: readonly string[]): string | null {
  const conquistas = obterConquistas(ids)
  if (!conquistas.length) return null
  const moedas = `Você recebeu ${somarMoedas(conquistas).toLocaleString('pt-BR')} moedas.`
  return conquistas.length === 1 ? `Conquista liberada: ${conquistas[0]!.nome}. ${moedas}` : `${conquistas.length} conquistas liberadas. ${moedas}`
}

/** As que mais avançaram entre as que faltam. Sem nenhum avanço, não há o que sugerir. */
export function obterMaisProximas(partida: PartidaLocal, quantas = 3): Conquista[] {
  const feitas = new Set(partida.desafios.idsConcluidos)
  return CONQUISTAS.filter(({ id }) => !feitas.has(id))
    .map(conquista => ({ conquista, parte: conquista.progresso(partida) / conquista.alvo }))
    .filter(({ parte }) => parte > 0)
    .sort((a, b) => b.parte - a.parte)
    .slice(0, quantas)
    .map(({ conquista }) => conquista)
}
