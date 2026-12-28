/**
 * @file Pedra Sem Nome (GDD §8): memórias de Dún Liath, ouvidas com a pedra na bolsa.
 * É história opcional. Ouvir devolve um pouco de Mana e Fôlego naquela expedição e nada além disso.
 * As memórias ficam no Códice, então continuam ouvidas mesmo depois de uma derrota.
 */
import type { EscolhaDoEvento, IdDoEventoDaMasmorra } from './eventosDaMasmorra'
import type { PartidaLocal } from '../personagem/personagem'

export const ID_DA_PEDRA_SEM_NOME = 'item.missao.semNome-pedra'
export const ID_DA_ESCOLHA_DA_PEDRA = 'pedra'
/** Descoberta final do Códice, concedida quando todas as memórias já foram ouvidas. */
export const NOME_DA_PEDRA = {
  id: 'memoria.nome', nome: 'Cloch na Síochána',
  texto: 'A Pedra da Paz. Era com a mão sobre ela que os dois povos juravam.',
} as const

export interface MemoriaDaPedra {
  /** Também é o ID da descoberta no Códice. */
  id: `memoria.${string}`
  /** Evento em que a memória é ouvida; sem evento, ela vem sozinha no Arquivo Partido. */
  evento: IdDoEventoDaMasmorra | null
  nome: string
  texto: string
}

/** Nenhuma memória conta quem rompeu o acordo nem quem estava certo: o GDD §27 deixa isso em aberto. */
export const MEMORIAS_DA_PEDRA: readonly MemoriaDaPedra[] = [
  { id: 'memoria.tratado', evento: null, nome: 'Duas vozes',
    texto: 'Duas vozes leem o mesmo acordo em voz alta. Uma é humana, a outra não. A pedra está na mesa, entre elas.' },
  { id: 'memoria.barricada', evento: 'barricada', nome: 'A fresta',
    texto: 'Muita gente empilha móveis às pressas. Alguém pede que deixem uma fresta, para o caso de os outros voltarem.' },
  { id: 'memoria.deposito', evento: 'deposito', nome: 'Duas pilhas iguais',
    texto: 'Sacos de grão divididos em duas pilhas iguais. Cada povo confere a conta do outro, e as duas batem.' },
  { id: 'memoria.ferido', evento: 'ferido', nome: 'Mãos pequenas',
    texto: 'Mãos pequenas, com garras, enrolam uma atadura no braço de um soldado. Eles não falam a mesma língua.' },
  { id: 'memoria.vozes', evento: 'vozes', nome: 'A mesma canção',
    texto: 'Uma canção de ninar. A pedra já a ouviu antes, cantada dos dois lados da parede.' },
  { id: 'memoria.soldado', evento: 'soldado', nome: 'O juramento',
    texto: 'Este soldado jurou guardar a passagem com a mão sobre a pedra. Ao lado dele, uma criatura jurou o mesmo.' },
  { id: 'memoria.suprimentos', evento: 'suprimentos', nome: 'O nome raspado',
    texto: 'Alguém raspa o nome gravado na pedra e a esconde entre os potes. "Sem nome, ninguém vai procurar por você."' },
]

/** A pedra precisa estar com o herói: guardada no banco, ela não ouve nada. */
export function levaPedraSemNome(partida: PartidaLocal): boolean {
  return [...partida.personagem.inventario, ...(partida.masmorra.expedicaoAtiva?.bolsaDaExpedicao ?? [])]
    .some(item => item.idDaDefinicao === ID_DA_PEDRA_SEM_NOME && item.quantidade > 0)
}
export function possuiPedraSemNome(partida: PartidaLocal): boolean {
  return levaPedraSemNome(partida)
    || partida.personagem.banco.inventario.some(item => item.idDaDefinicao === ID_DA_PEDRA_SEM_NOME && item.quantidade > 0)
}

export const contarMemoriasOuvidas = (idsDescobertos: readonly string[]) =>
  MEMORIAS_DA_PEDRA.filter(({ id }) => idsDescobertos.includes(id)).length

/** Eventos com memória ainda não ouvida; vazio para quem não leva a pedra. */
export function obterEventosQueAPedraProcura(partida: PartidaLocal): IdDoEventoDaMasmorra[] {
  if (!levaPedraSemNome(partida)) return []
  return MEMORIAS_DA_PEDRA.flatMap(({ id, evento }) => evento && !partida.codice.idsDescobertos.includes(id) ? [evento] : [])
}

/** Terceira escolha do evento, ou nulo para quem não leva a pedra. */
export function obterEscolhaDaPedra(partida: PartidaLocal, evento: IdDoEventoDaMasmorra): EscolhaDoEvento | null {
  const memoria = levaPedraSemNome(partida) ? MEMORIAS_DA_PEDRA.find(item => item.evento === evento) : undefined
  if (!memoria) return null
  return {
    id: ID_DA_ESCOLHA_DA_PEDRA, titulo: 'Escutar a pedra',
    detalhe: partida.codice.idsDescobertos.includes(memoria.id) ? 'Você já conhece esta memória, mas ouvi-la acalma.' : 'A Pedra Sem Nome está morna. Ela lembra deste lugar.',
    relato: memoria.texto, recursos: { mana: 0.2, folego: 0.2 },
  }
}

/** Guarda a memória no Códice. Devolve a mesma partida quando ela já era conhecida. */
export function guardarMemoria(partida: PartidaLocal, evento: IdDoEventoDaMasmorra | null): { partida: PartidaLocal; memoria: MemoriaDaPedra | null } {
  const memoria = levaPedraSemNome(partida) ? MEMORIAS_DA_PEDRA.find(item => item.evento === evento) : undefined
  if (!memoria || partida.codice.idsDescobertos.includes(memoria.id)) return { partida, memoria: null }
  return { partida: { ...partida, codice: { ...partida.codice, idsDescobertos: [...partida.codice.idsDescobertos, memoria.id] } }, memoria }
}
