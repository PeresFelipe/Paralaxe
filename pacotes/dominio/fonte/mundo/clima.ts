/**
 * @file Clima da Cidade Livre. Sai só do relógio, então vale igual com o jogo aberto ou fechado e não ocupa espaço na partida.
 * Cada tempo favorece um ofício de coleta, com um bônus pequeno: ninguém precisa entrar numa hora certa.
 */
import type { IdDaProfissao } from '../oficios/ocioso'

export const CLIMAS = ['sol', 'chuva', 'neblina', 'vento'] as const
export type IdDoClima = (typeof CLIMAS)[number]

export const HORAS_DE_CADA_CLIMA = 4
export const ITENS_A_MAIS_COM_O_CLIMA = 5
export const OFICIO_DO_CLIMA: Readonly<Record<IdDoClima, IdDaProfissao>> = {
  sol: 'lenhador', chuva: 'pesca', neblina: 'herbologia', vento: 'mineracao',
}

const DURACAO = HORAS_DE_CADA_CLIMA * 3_600_000

/** A cada quatro mudanças, os quatro climas aparecem uma vez, em ordem que varia: nenhum ofício fica para trás. */
function obterClimaDoPeriodo(periodo: number): IdDoClima {
  const volta = Math.floor(periodo / CLIMAS.length)
  const restantes: IdDoClima[] = [...CLIMAS]
  let acaso = Math.imul(volta + 1, 2654435761) >>> 0
  let escolhido: IdDoClima = 'sol'
  for (let i = 0; i <= periodo - volta * CLIMAS.length; i += 1) {
    acaso = Math.imul(acaso ^ (acaso >>> 15), 2246822519) >>> 0
    escolhido = restantes.splice(acaso % restantes.length, 1)[0]!
  }
  return escolhido
}

export function obterClima(instanteMs: number): { id: IdDoClima; mudaEm: number } {
  const periodo = Math.floor(instanteMs / DURACAO)
  return { id: obterClimaDoPeriodo(periodo), mudaEm: (periodo + 1) * DURACAO }
}

/** De quantas ações do intervalo o clima ajudou, em proporção ao tempo de cada um. */
export function contarAcoesComClima(oficio: IdDaProfissao, inicioMs: number, segundos: number, acoes: number): number {
  if (acoes <= 0 || segundos <= 0) return 0
  const fim = inicioMs + segundos * 1000
  let favoravel = 0
  for (let instante = inicioMs; instante < fim;) {
    const { id, mudaEm } = obterClima(instante)
    const ate = Math.min(fim, mudaEm)
    if (OFICIO_DO_CLIMA[id] === oficio) favoravel += ate - instante
    instante = ate
  }
  return Math.round(acoes * favoravel / (fim - inicioMs))
}
