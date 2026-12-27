/** @file Mira, a primeira parceira. Os números acompanham o herói; provisórios até o balanceamento final (GDD §22). */
import { ID_DE_MIRA, type DefinicaoDeParceiro } from '@paralaxe/dominio'

export const MIRA = {
  id: ID_DE_MIRA,
  nome: 'Mira',
  fracaoDeVida: 0.4,
  fracaoDeDano: 0.25,
  tipoDeDano: 'perfuracao',
  intervaloDeAcaoEmSegundos: 2.4,
  tecnica: { nome: 'Flecha Certeira', segundosDeRecarga: 9, multiplicadorDeDano: 2 },
  // Medido para receber cerca de um em cada quatro golpes: menos que isso, a Ameaça não apareceria na luta.
  fatorDeAmeaca: 2.5,
  // Olho de Caçadora
  bonusDeCriticoParaGrupo: 0.05,
} as const satisfies DefinicaoDeParceiro

export const PARCEIROS = [MIRA] as const
export function obterDefinicaoDeParceiro(id: string): DefinicaoDeParceiro | null {
  return PARCEIROS.find(parceiro => parceiro.id === id) ?? null
}
