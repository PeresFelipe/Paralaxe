/**
 * @file O que o herói sabe sobre Dún Liath: a descrição da fortaleza muda com as descobertas (GDD §32).
 * Sai do Códice e da decisão sobre o Protetor, sem guardar nada novo na partida.
 */
import type { PartidaLocal } from '@paralaxe/dominio'
import { ID_DA_DESCOBERTA_DO_ARQUIVO } from '../personagem/codiceEConquistas'

/** Do primeiro boato ao Arquivo Selado. Nenhum estágio diz quem rompeu o acordo. */
export const ESTAGIOS_DO_CONHECIMENTO = [
  'Uma fortaleza antiga, abandonada desde a guerra. Dizem que monstros tomaram o lugar.',
  'Uma fortaleza antiga que virou casa. Há abrigos, cobertores e comida guardada por quem vive lá.',
  'Antes da guerra, humanos e monstros assinaram um acordo dentro destas muralhas. A guarnição guardou um pedaço dele.',
  'O Arquivo Selado conta outra história: os dois povos cuidavam juntos desta passagem, e alguém escondeu isso.',
] as const

export function obterConhecimentoDeDunLiath(partida: PartidaLocal): string {
  const conhece = (id: string) => partida.codice.idsDescobertos.includes(id)
  const estagio = conhece(ID_DA_DESCOBERTA_DO_ARQUIVO) ? 3
    : conhece('sala.sala.tratado') ? 2
      : partida.masmorra.dunLiathProtetor !== null || conhece('sala.sala.protetor') ? 1 : 0
  return ESTAGIOS_DO_CONHECIMENTO[estagio]
}
