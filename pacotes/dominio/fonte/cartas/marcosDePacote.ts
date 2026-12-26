/**
 * @file De onde vêm os pacotes de cartas: níveis dos ofícios, chefes dos caminhos e dificuldades de Dún Liath.
 * Cada marco paga uma vez e fica registrado na partida. Marcos já alcançados em partidas antigas são pagos na primeira verificação.
 */
import { contarVitorias } from '../combate/caminhos'
import { DIFICULDADES_DE_DUN_LIATH } from '../masmorra/tiposDaMasmorra'
import { IDS_DAS_PROFISSOES } from '../oficios/ocioso'
import type { PartidaLocal } from '../personagem/personagem'

/** Até o 80: o que o nível 90 pagava agora vem das lutas. Quem já recebeu o do 90 continua com ele. */
export const NIVEIS_QUE_DAO_PACOTE = [10, 20, 30, 40, 50, 60, 70, 80] as const
export const CHEFES_QUE_DAO_PACOTE = ['inimigo.estrada-lobo', 'inimigo.rei-gosma', 'inimigo.rei-esquecido', 'inimigo.dragao'] as const

function listarMarcosAlcancados(partida: PartidaLocal): string[] {
  const { dunLiathFacilConquistado, dificuldadesConcluidas = [] } = partida.masmorra
  return [
    ...IDS_DAS_PROFISSOES.flatMap(oficio => NIVEIS_QUE_DAO_PACOTE.filter(nivel => (partida.profissoes[oficio]?.nivel ?? 1) >= nivel).map(nivel => `${oficio}:${nivel}`)),
    ...CHEFES_QUE_DAO_PACOTE.filter(id => contarVitorias(partida, id) > 0).map(id => `chefe:${id}`),
    ...DIFICULDADES_DE_DUN_LIATH.filter(dificuldade => dificuldadesConcluidas.includes(dificuldade) || (dificuldade === 'facil' && dunLiathFacilConquistado)).map(dificuldade => `dun-liath:${dificuldade}`),
  ]
}

/** Entrega um pacote por marco alcançado e ainda não registrado; sem novidade, devolve a mesma partida. */
export function concederPacotesPorMarcos(partida: PartidaLocal): PartidaLocal {
  const registrados = new Set(partida.cartas.marcosDePacoteConcedidos)
  const novos = listarMarcosAlcancados(partida).filter(marco => !registrados.has(marco))
  if (novos.length === 0) return partida
  return {
    ...partida,
    cartas: {
      ...partida.cartas,
      pacotesDisponiveis: partida.cartas.pacotesDisponiveis + novos.length,
      marcosDePacoteConcedidos: [...registrados, ...novos].sort(),
    },
  }
}
