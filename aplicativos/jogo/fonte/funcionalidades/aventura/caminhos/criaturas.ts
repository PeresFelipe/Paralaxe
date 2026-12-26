/** @file Desenho de cada criatura dos caminhos. As folhas saem de ferramentas/arte/montarCaminhos.py; a do lobo, de montarDueloDaEstrada.py. */
import type { Alcance } from '@/funcionalidades/aventura/duelo/lutadores'

export interface DesenhoDaCriatura {
  arquivo: string
  /** Medidas de um quadro. */
  largura: number
  altura: number
  /** Primeira linha desenhada quando parada: ali ficam o nome e o aviso. */
  topo: number
  pes: number
  olhaPara: 'direita' | 'esquerda'
  alcance: Alcance
  /** Vermelho, verde e azul do disparo; sem isso, cor de fogo. */
  corDaMagia?: string
  /** Altura do voo, em pontos do desenho original. */
  voo: number
  parado: readonly number[]
  andar: readonly number[]
  preparo: number
  golpe: readonly number[]
  dano: number
  queda: readonly number[]
  /** Sem quadros de queda próprios, a criatura vira de barriga para cima a partir desta linha. */
  topoAoTombar?: number
}

const folha = (nome: string, topo: number, resto: Partial<DesenhoDaCriatura> = {}): DesenhoDaCriatura => ({
  arquivo: `/arte/caminhos/criaturas/${nome}.png`, largura: 32, altura: 32, topo, pes: 31, olhaPara: 'direita', alcance: 'perto', voo: 0,
  parado: [0, 1, 2, 3], andar: [0, 1, 2, 3], preparo: 4, golpe: [4, 5, 6, 7], dano: 8, queda: [12, 13, 14, 15], ...resto,
})
const chefe = (nome: string, topo: number, resto: Partial<DesenhoDaCriatura> = {}) => folha(nome, topo, { largura: 64, altura: 64, pes: 63, ...resto })

const DESENHOS: Readonly<Record<string, DesenhoDaCriatura>> = {
  'inimigo.galinha': folha('galinha', 2, { andar: [4, 0, 6, 0] }),
  'inimigo.rato': folha('rato', 13),
  'inimigo.porco': folha('porco', 7, { andar: [4, 0, 6, 0] }),
  // Quadros do lobo: 0-4 corrida, 5 e 6 dano, 7 preparo do Bote, 8 salto.
  'inimigo.estrada-lobo': {
    arquivo: '/arte/estrada/lobo.png', largura: 66, altura: 46, topo: 12, pes: 44, olhaPara: 'esquerda', alcance: 'perto', voo: 0,
    parado: [2], andar: [0, 1, 2, 3, 4], preparo: 7, golpe: [8, 8, 8, 0, 1], dano: 5, queda: [8], topoAoTombar: 18,
  },
  'inimigo.cogumelo': folha('cogumelo', 5),
  'inimigo.gosma': folha('gosma', 10),
  'inimigo.aranha': folha('aranha', 10),
  'inimigo.tronco': folha('tronco', 4),
  'inimigo.rei-gosma': chefe('rei-gosma', 3),
  'inimigo.morcego': folha('morcego', 8, { voo: 9 }),
  'inimigo.esqueleto': folha('esqueleto', 3),
  'inimigo.fantasma': folha('fantasma', 6, { voo: 4 }),
  'inimigo.bau': folha('bau', 8),
  'inimigo.cavaleiro': folha('cavaleiro', 5),
  'inimigo.rei-esquecido': chefe('rei-esquecido', 9, { alcance: 'magia', corDaMagia: '150, 240, 120' }),
  'inimigo.duende': folha('duende', 5),
  'inimigo.ogro': folha('ogro', 5),
  'inimigo.chama': folha('chama', 4, { alcance: 'magia', voo: 2 }),
  'inimigo.golem': folha('golem', 5),
  'inimigo.dragao-jovem': folha('dragao-jovem', 6, { alcance: 'magia' }),
  'inimigo.dragao': chefe('dragao', 14, { alcance: 'magia' }),
}

export function obterDesenhoDaCriatura(idDoInimigo: string): DesenhoDaCriatura {
  const desenho = Object.hasOwn(DESENHOS, idDoInimigo) ? DESENHOS[idDoInimigo] : undefined
  if (!desenho) throw new Error('Esta criatura não tem desenho.')
  return desenho
}
