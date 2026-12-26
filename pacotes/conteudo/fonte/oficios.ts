/** @file Nomes dos sete ofícios como aparecem no jogo. Os identificadores ficam no save e não mudam. */
import type { IdDaProfissao } from '@paralaxe/dominio'

export const NOMES_DOS_OFICIOS: Record<IdDaProfissao, string> = {
  mineracao: 'Mineração', lenhador: 'Lenhador', pesca: 'Pesca', herbologia: 'Herbologia',
  metalurgia: 'Metalurgia', forja: 'Forja', culinaria: 'Culinária',
}

/** O que se faz em cada ofício: o verbo dos botões e dos avisos. */
export const VERBOS_DOS_OFICIOS: Record<IdDaProfissao, string> = {
  mineracao: 'Minerar', lenhador: 'Cortar', pesca: 'Pescar', herbologia: 'Colher',
  metalurgia: 'Fundir', forja: 'Forjar', culinaria: 'Cozinhar',
}
