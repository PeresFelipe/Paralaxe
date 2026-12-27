/** @file Ordem em que a bolsa aparece. É só visual e fica no navegador: o save não muda. */
import { RARIDADES_DO_EQUIPAMENTO, type RaridadeDoEquipamento } from '@paralaxe/dominio'

export const ORDENS_DA_BOLSA = ['chegada', 'nome', 'quantidade', 'raridade'] as const
export type OrdemDaBolsa = (typeof ORDENS_DA_BOLSA)[number]
export const CHAVE_DA_ORDEM_DA_BOLSA = 'paralaxe.ui.bolsa'
export const rotulosDasOrdens: Record<OrdemDaBolsa, string> = {
  chegada: 'Ordem de chegada', nome: 'Nome', quantidade: 'Quantidade', raridade: 'Raridade',
}

interface Ordenavel { nome: string; quantidade: number; raridade?: RaridadeDoEquipamento | undefined }

/** Empates caem no nome. Só peças têm raridade; o resto vem depois delas. */
export function ordenarBolsa<Item extends Ordenavel>(itens: readonly Item[], ordem: OrdemDaBolsa): readonly Item[] {
  if (ordem === 'chegada') return itens
  const valor = (item: Item) => ordem === 'quantidade' ? item.quantidade : ordem === 'raridade' && item.raridade ? RARIDADES_DO_EQUIPAMENTO.indexOf(item.raridade) + 1 : 0
  return itens.toSorted((a, b) => valor(b) - valor(a) || a.nome.localeCompare(b.nome, 'pt-BR'))
}
