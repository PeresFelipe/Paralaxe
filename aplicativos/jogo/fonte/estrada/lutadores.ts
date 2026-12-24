/** @file Desenhos do duelo: folhas de quadros de cada classe e do lobo. Todos olham para a direita, salvo aviso. */
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'

export interface Folha { arquivo: string; quadros: number }
export type Alcance = 'perto' | 'flecha' | 'magia'
export interface DesenhoDoHeroi {
  /** Medidas de um quadro no arquivo original. */
  largura: number
  altura: number
  /** Ponto do corpo e linha dos pés dentro do quadro. */
  centro: number
  pes: number
  /** Ampliação inteira na tela de 800 x 448; deixa as seis classes com altura parecida, sem borrar. */
  escala: number
  espelhado?: boolean
  alcance: Alcance
  parado: Folha
  /** Sem a folha, o movimento é feito com o quadro parado. */
  golpe?: Folha
  dano?: Folha
  guarda?: Folha
  queda?: Folha
}

const GUERREIRO = '/arte/classes/guerreiro/MattzArt/Sprites/with_outline'
const MAGO = '/arte/classes/mago/LuizMelo/Wizard Pack'

export const HEROIS: Record<IdDaClasseDoPersonagem, DesenhoDoHeroi> = {
  guerreiro: {
    largura: 96, altura: 84, centro: 47, pes: 62, escala: 4, alcance: 'perto',
    parado: { arquivo: `${GUERREIRO}/IDLE.png`, quadros: 7 }, golpe: { arquivo: `${GUERREIRO}/ATTACK 1.png`, quadros: 6 },
    dano: { arquivo: `${GUERREIRO}/HURT.png`, quadros: 4 }, guarda: { arquivo: `${GUERREIRO}/DEFEND.png`, quadros: 6 }, queda: { arquivo: `${GUERREIRO}/DEATH.png`, quadros: 12 },
  },
  mago: {
    largura: 231, altura: 190, centro: 107, pes: 141, escala: 2, alcance: 'magia',
    parado: { arquivo: `${MAGO}/Idle.png`, quadros: 6 }, golpe: { arquivo: `${MAGO}/Attack1.png`, quadros: 8 },
    dano: { arquivo: `${MAGO}/Hit.png`, quadros: 4 }, queda: { arquivo: `${MAGO}/Death.png`, quadros: 7 },
  },
  cacador: { largura: 64, altura: 64, centro: 34, pes: 53, escala: 4, alcance: 'flecha', parado: { arquivo: '/arte/classes/cacador/Otsoga/joanna-idle-strip.png?v=2', quadros: 7 } },
  acolito: { largura: 68, altura: 68, centro: 34, pes: 60, escala: 3, alcance: 'magia', parado: { arquivo: '/arte/classes/acolito/tattuattor/acolito-idle.png', quadros: 5 } },
  ladino: { largura: 85, altura: 64, centro: 53, pes: 63, escala: 3, espelhado: true, alcance: 'perto', parado: { arquivo: '/arte/classes/ladino/SpriteForge/ladino-idle.png', quadros: 3 } },
  errante: { largura: 50, altura: 37, centro: 24, pes: 36, escala: 5, alcance: 'perto', parado: { arquivo: '/arte/classes/errante/rvros/errante-idle.png', quadros: 5 } },
}

/** Quadros: 0-4 corrida, 5 e 6 dano, 7 preparo do Bote, 8 salto. Montado por ferramentas/montarDueloDaEstrada.py. */
export const LOBO = { arquivo: '/arte/estrada/lobo.png', largura: 66, altura: 46, escala: 4, parado: 2, corrida: [0, 1, 2, 3, 4], dano: 5, preparo: 7, salto: 8, topoDoSalto: 18 } as const
export const FUNDO_DA_ESTRADA = '/arte/estrada/fundo.png'
