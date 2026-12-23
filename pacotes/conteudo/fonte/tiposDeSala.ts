/** @file Nomes dos tipos de sala como aparecem no jogo. */
import type { TipoDeSalaDaMasmorra } from '@paralaxe/dominio'

export const NOMES_DOS_TIPOS_DE_SALA: Record<TipoDeSalaDaMasmorra, string> = {
  entrada: 'Entrada', combate: 'Combate', elite: 'Inimigo forte', evento: 'Encontro', tesouro: 'Tesouro',
  recuperacao: 'Descanso', armadilha: 'Armadilha', secreta: 'Sala secreta', chefe: 'Chefe',
}
