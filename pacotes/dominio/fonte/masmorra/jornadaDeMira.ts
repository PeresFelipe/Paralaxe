/**
 * @file Encontro com Mira em Cill Bháite (GDD §22): em que sala cada cena espera, quando ela luta ao lado do herói e o reencontro na Taverna.
 * As cenas têm sala fixa e avançam uma a uma. Uma expedição perdida não apaga o que já aconteceu entre os dois.
 */
import type { DefinicaoDeInimigo, DefinicaoDeParceiro, ParceiroNaLuta, ResultadoDeCombate } from '../combate/tiposDeCombate'
import { configurarFormacaoDoGrupo, ID_DE_MIRA, recrutarMira, registrarMarcoDeMira, type MarcoDeMira } from '../combate/grupo'
import type { PartidaLocal } from '../personagem/personagem'
import { obterLugarDaExpedicao } from './lugaresDaMasmorra'
import type { ExpedicaoNaMasmorra } from './tiposDaMasmorra'

export type IdDaCenaDeMira = 'rastros' | 'encontro' | 'divergencia' | 'chefe'
type MarcoRegistravel = Exclude<MarcoDeMira, 'desconhecida'>
interface CenaDeMira { id: IdDaCenaDeMira; idDaSala: string; depoisDaLuta?: true; exige: MarcoDeMira; registra: readonly MarcoRegistravel[] }

const CENAS_DE_MIRA: readonly CenaDeMira[] = [
  { id: 'rastros', idDaSala: 'sala.mosteiro.copistas', exige: 'desconhecida', registra: ['rastros-na-segunda-masmorra'] },
  { id: 'encontro', idDaSala: 'sala.mosteiro.enfermaria', exige: 'rastros-na-segunda-masmorra', registra: ['encontro-em-combate', 'cooperacao-temporaria'] },
  { id: 'divergencia', idDaSala: 'sala.mosteiro.lavatorio', exige: 'cooperacao-temporaria', registra: ['divergencia-sobre-monstros'] },
  { id: 'chefe', idDaSala: 'sala.mosteiro.campanario', depoisDaLuta: true, exige: 'divergencia-sobre-monstros', registra: ['chefe-em-dupla'] },
]

/** Contra dois, os inimigos se preparam melhor; medido para a dupla ajudar sem dispensar o preparo. */
const REFORCO_CONTRA_DUPLA = { vida: 1.25, poder: 1.1 }
const FRACAO_RECUPERADA_POR_LUTA = 0.25
const FRACAO_MINIMA_APOS_RECUAR = 0.5

/** Cena que espera na sala atual. As conversas vêm antes da luta; a do chefe, depois da vitória. */
export function obterCenaDeMira(partida: PartidaLocal): IdDaCenaDeMira | null {
  const { expedicaoAtiva } = partida.masmorra
  if (!expedicaoAtiva || obterLugarDaExpedicao(partida.masmorra).id !== 'cill-bhaite') return null
  const cena = CENAS_DE_MIRA.find(({ exige }) => exige === partida.grupo.marcoDeMira)
  if (!cena || cena.idDaSala !== expedicaoAtiva.idDaSalaAtual) return null
  return expedicaoAtiva.idsDasSalasResolvidas.includes(cena.idDaSala) === Boolean(cena.depoisDaLuta) ? cena.id : null
}

export function concluirCenaDeMira(partida: PartidaLocal, agora: string): PartidaLocal {
  const id = obterCenaDeMira(partida)
  if (!id) throw new Error('Não há conversa com Mira nesta sala.')
  return CENAS_DE_MIRA.find(cena => cena.id === id)!.registra.reduce((atual, marco) => registrarMarcoDeMira(atual, marco, agora), partida)
}

/** Depois do chefe, ela bebe na Taverna até a pessoa decidir; a conversa nunca expira. */
export function obterReencontroComMira({ grupo, masmorra }: PartidaLocal): 'primeira' | 'espera' | null {
  if (masmorra.expedicaoAtiva || masmorra.incursaoAutomaticaAtiva || grupo.parceiros[ID_DE_MIRA]?.recrutado) return null
  return grupo.marcoDeMira === 'chefe-em-dupla' ? 'primeira' : grupo.marcoDeMira === 'reencontro-na-taverna' || grupo.marcoDeMira === 'recrutavel' ? 'espera' : null
}

/** `aceitar` já a coloca na formação: quem a chama quer lutar com ela. */
export function conversarComMiraNaTaverna(partida: PartidaLocal, aceitar: boolean, agora: string): PartidaLocal {
  if (!obterReencontroComMira(partida)) throw new Error('Mira não está na Taverna agora.')
  let atual = partida
  if (atual.grupo.marcoDeMira === 'chefe-em-dupla') atual = registrarMarcoDeMira(atual, 'reencontro-na-taverna', agora)
  if (atual.grupo.marcoDeMira === 'reencontro-na-taverna') atual = registrarMarcoDeMira(atual, 'recrutavel', agora)
  return aceitar ? configurarFormacaoDoGrupo(recrutarMira(atual, agora), [...atual.grupo.idsDosParceirosAtivos, ID_DE_MIRA], agora) : atual
}

/** Dún Liath é uma masmorra solo (GDD); em Cill Bháite, luta quem está na formação. */
export function miraAcompanhaEm(partida: PartidaLocal, idDoLugar: string) {
  return idDoLugar === 'cill-bhaite' && partida.grupo.idsDosParceirosAtivos.includes(ID_DE_MIRA)
}

export function obterParceiroNaLuta(
  partida: PartidaLocal, execucao: ExpedicaoNaMasmorra, obterDefinicao: ((id: string) => DefinicaoDeParceiro | null) | undefined,
): ParceiroNaLuta | undefined {
  const definicao = miraAcompanhaEm(partida, obterLugarDaExpedicao(partida.masmorra).id) ? obterDefinicao?.(ID_DE_MIRA) : null
  return definicao ? { definicao, fracaoDeVida: execucao.vidaDaParceira ?? 1 } : undefined
}

export function reforcarInimigoContraDupla(inimigo: DefinicaoDeInimigo): DefinicaoDeInimigo {
  return { ...inimigo, vidaMaxima: Math.round(inimigo.vidaMaxima * REFORCO_CONTRA_DUPLA.vida), poder: inimigo.poder * REFORCO_CONTRA_DUPLA.poder }
}

/** Ela não usa as poções do herói: recupera o fôlego sozinha entre as salas, mesmo depois de recuar. */
export function recuperarParceira(execucao: ExpedicaoNaMasmorra, { parceira }: ResultadoDeCombate): ExpedicaoNaMasmorra {
  if (!parceira) return execucao
  const fracao = parceira.vida / parceira.vidaMaxima + FRACAO_RECUPERADA_POR_LUTA
  return { ...execucao, vidaDaParceira: Number(Math.min(1, Math.max(FRACAO_MINIMA_APOS_RECUAR, fracao)).toFixed(2)) }
}
