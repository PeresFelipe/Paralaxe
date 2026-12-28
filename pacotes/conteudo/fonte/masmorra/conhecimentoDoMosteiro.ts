/** @file O que o herói sabe sobre Cill Bháite: a descrição muda com as descobertas e nunca diz quem fechou as comportas. */
import type { IdDoLugar, PartidaLocal } from '@paralaxe/dominio'
import { obterConhecimentoDeDunLiath } from './conhecimentoDeDunLiath'

export const ESTAGIOS_DO_MOSTEIRO = [
  'Um mosteiro debaixo da água. Quem passa por perto à noite jura que o sino ainda toca.',
  'Humanos e monstros moravam aqui e copiavam livros juntos, até a água subir numa noite só.',
  'Os copistas guardavam uma parte do tratado. Na margem da página, alguém deixou uma pergunta sem resposta.',
  'O Sineiro tocou todas as noites para guiar quem fugia da água. Ninguém sabe quem fechou as comportas.',
] as const

export function obterConhecimentoDoLugar(partida: PartidaLocal, lugar: IdDoLugar): string {
  if (lugar === 'dun-liath') return obterConhecimentoDeDunLiath(partida)
  const conhece = (sala: string) => partida.codice.idsDescobertos.includes(`sala.sala.mosteiro.${sala}`)
  return ESTAGIOS_DO_MOSTEIRO[partida.masmorra.dificuldadesDoMosteiro?.length ? 3 : conhece('scriptorium') ? 2 : conhece('claustro') ? 1 : 0]
}
