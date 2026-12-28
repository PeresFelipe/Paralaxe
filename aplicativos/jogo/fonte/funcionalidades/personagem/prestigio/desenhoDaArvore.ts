/**
 * @file Onde cada nó aparece no desenho da árvore, em porcentagem da largura e da altura.
 * Os quatro ramos saem do centro para os cantos; cada combinação fica entre os dois ramos que ela une.
 */
import { NOS_DE_PRESTIGIO, type RamoPuroDePrestigio } from '@paralaxe/dominio'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'

export interface PontoDoDesenho { x: number; y: number }
export const CENTRO: PontoDoDesenho = { x: 50, y: 50 }
/** Sentido horizontal e vertical de cada ramo. */
const CANTOS: Readonly<Record<RamoPuroDePrestigio, readonly [number, number]>> = { corpo: [-1, -1], arcano: [1, -1], espirito: [-1, 1], tecnica: [1, 1] }
/** Do centro para o canto: início, segundo nó, os dois lados da bifurcação, o reencontro e o último. */
const PASSOS: readonly PontoDoDesenho[] = [{ x: 10, y: 10 }, { x: 19, y: 19 }, { x: 34, y: 20 }, { x: 19, y: 33.5 }, { x: 34, y: 34 }, { x: 43, y: 43 }]
const COMBINACOES: Readonly<Record<string, readonly [PontoDoDesenho, PontoDoDesenho]>> = {
  'corpo-arcano': [{ x: 50, y: 26 }, { x: 50, y: 9 }], 'tecnica-espirito': [{ x: 50, y: 74 }, { x: 50, y: 91 }],
  'corpo-espirito': [{ x: 25, y: 50 }, { x: 8, y: 50 }], 'tecnica-arcano': [{ x: 75, y: 50 }, { x: 92, y: 50 }],
}

export const ICONES_DOS_NOS: Readonly<Record<string, NomeDoIconeDoJogo>> = {
  'corpo.constituicao': 'coracao', 'corpo.folego-de-guerra': 'pulmoes', 'corpo.impeto': 'espada-longa', 'corpo.inabalavel': 'escudo-madeira', 'corpo.segundo-folego': 'pocao-vermelho', 'corpo.ultimo-resistenciaFinal': 'armadura-ferro',
  'arcano.mental-reserva': 'orbe-azul', 'arcano.fluxo-arcano': 'pocao-verde', 'arcano.canalizacao': 'cajado-mago', 'arcano.ressonancia': 'cristal-bruto', 'arcano.arcano-reserva': 'frasco-vermelho', 'arcano.sobrecarga': 'caldeirao-fogo',
  'espirito.conviccao': 'pedraRunica', 'espirito.restauradora-graca': 'erva', 'espirito.espiritual-resistencia': 'capa', 'espirito.intercessao': 'broquel', 'espirito.companhia-laco': 'equipe', 'espirito.comunhao': 'sacrario',
  'tecnica.firme-mao': 'manopla-couro', 'tecnica.preciso-golpe': 'arco', 'tecnica.combate-ritmo': 'botas-couro', 'tecnica.oportunismo': 'adaga', 'tecnica.execucao': 'machado', 'tecnica.ritmo-mestre': 'lanca',
  'hibrido.corpo-arcano.encantada-arma': 'espada-gladio', 'hibrido.corpo-arcano.arcano-guerreiro': 'armadura-sobreposta', 'hibrido.corpo-espirito.zelo': 'clava', 'hibrido.corpo-espirito.sagrado-bastiao': 'escudo-quadriculado',
  'hibrido.tecnica-arcano.arcano-lamina': 'cajado-verde', 'hibrido.tecnica-arcano.rapido-conjuracao': 'livro-abrir', 'hibrido.tecnica-espirito.conviccao-golpe': 'ferreiro', 'hibrido.tecnica-espirito.inquisidor': 'elmo-barbuta',
}

export const POSICOES_DOS_NOS: Readonly<Record<string, PontoDoDesenho>> = Object.fromEntries(NOS_DE_PRESTIGIO.map(no => {
  if (no.grupo === 'hibrido') return [no.id, COMBINACOES[no.caminhoHibrido!]![no.camada - 1]!]
  const [h, v] = CANTOS[no.grupo]
  const passo = PASSOS[NOS_DE_PRESTIGIO.filter(({ grupo }) => grupo === no.grupo).indexOf(no)]!
  return [no.id, { x: CENTRO.x + h * passo.x, y: CENTRO.y + v * passo.y }]
}))

export interface LinhaDaArvore { de: PontoDoDesenho; ate: PontoDoDesenho; acesa: boolean; combinacao: boolean }

/** Uma linha por exigência. A das combinações é tracejada, porque pede uma quantidade de nós do ramo e não um nó certo. */
export function montarLinhas(idsDesbloqueados: readonly string[]): LinhaDaArvore[] {
  const possui = new Set(idsDesbloqueados)
  return NOS_DE_PRESTIGIO.flatMap(no => {
    const ate = POSICOES_DOS_NOS[no.id]!
    const anteriores = [...no.preRequisitos, ...(no.basta ?? [])]
    const linhas = anteriores.map(id => ({ de: POSICOES_DOS_NOS[id]!, ate, acesa: possui.has(id) && possui.has(no.id), combinacao: false }))
    if (no.grupo !== 'hibrido') return anteriores.length ? linhas : [{ de: CENTRO, ate, acesa: possui.has(no.id), combinacao: false }]
    if (anteriores.length) return linhas
    return (no.requisitosDeRamo ?? []).map(({ ramo, contagem }) => {
      const doRamo = NOS_DE_PRESTIGIO.filter(({ grupo }) => grupo === ramo)
      return { de: POSICOES_DOS_NOS[doRamo[1]!.id]!, ate, acesa: doRamo.filter(({ id }) => possui.has(id)).length >= contagem, combinacao: true }
    })
  })
}
