/** @file Nome, ícone e efeito de cada clima, como a pessoa lê. */
import { ITENS_A_MAIS_COM_O_CLIMA, OFICIO_DO_CLIMA, type IdDoClima } from '@paralaxe/dominio'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'

export const TEXTOS_DO_CLIMA: Readonly<Record<IdDoClima, { nome: string; icone: NomeDoIconeDoJogo }>> = {
  sol: { nome: 'Sol', icone: 'clima-sol' },
  chuva: { nome: 'Chuva', icone: 'clima-chuva' },
  neblina: { nome: 'Neblina', icone: 'clima-neblina' },
  vento: { nome: 'Vento', icone: 'clima-vento' },
}

export const descreverEfeitoDoClima = (clima: IdDoClima) =>
  `${rotulosDasProfissoes[OFICIO_DO_CLIMA[clima]]} rende ${ITENS_A_MAIS_COM_O_CLIMA}% a mais.`
