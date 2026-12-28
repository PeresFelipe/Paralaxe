/** @file O que se pode contar na Vida Real e para onde vai o XP de cada atividade. */
import { IDS_DAS_PROFISSOES, type DestinoDaVidaReal } from '@paralaxe/dominio'

export const DURACOES_DA_VIDA_REAL = [10, 20, 40] as const

export interface AtividadeDaVidaReal {
  id: 'caminhada' | 'treino' | 'corrida' | 'cozinha' | 'estudo' | 'casa'
  nome: string
  /** O primeiro já vem escolhido. */
  destinos: readonly [DestinoDaVidaReal, ...DestinoDaVidaReal[]]
}

export const ATIVIDADES_DA_VIDA_REAL: readonly AtividadeDaVidaReal[] = [
  { id: 'caminhada', nome: 'Caminhada', destinos: ['lenhador', 'herbologia', 'pesca'] },
  { id: 'corrida', nome: 'Corrida ou bike', destinos: ['heroi'] },
  { id: 'treino', nome: 'Treino', destinos: ['mineracao', 'forja'] },
  { id: 'cozinha', nome: 'Cozinhar', destinos: ['culinaria'] },
  { id: 'casa', nome: 'Arrumar a casa', destinos: ['metalurgia', 'herbologia'] },
  { id: 'estudo', nome: 'Ler ou estudar', destinos: IDS_DAS_PROFISSOES },
]
