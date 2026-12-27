/** @file Ordem em que a bolsa, o Banco e a venda aparecem. É só visual e fica no navegador: o save não muda. */
import { obterDefinicaoDeEquipamento, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem } from '@paralaxe/conteudo'
import { ESPACOS_DE_EQUIPAMENTO, RARIDADES_DO_EQUIPAMENTO, type InstanciaDeEquipamento, type RaridadeDoEquipamento } from '@paralaxe/dominio'

export const ORDENS_DA_BOLSA = ['chegada', 'tipo', 'valor', 'quantidade', 'raridade', 'nome'] as const
export type OrdemDaBolsa = (typeof ORDENS_DA_BOLSA)[number]
export const CHAVE_DA_ORDEM_DA_BOLSA = 'paralaxe.ui.bolsa'
export const rotulosDasOrdens: Record<OrdemDaBolsa, string> = {
  chegada: 'Chegada', tipo: 'Tipo', valor: 'Valor', quantidade: 'Quantidade', raridade: 'Raridade', nome: 'Nome',
}

export interface Ordenavel {
  nome: string
  quantidade: number
  /** Moedas da pilha inteira no Mercado; -1 para o que não se vende. */
  valor: number
  /** Lugar do tipo na fila: armas e armaduras, comidas, poções, materiais, espólios e itens de história. */
  tipoNaOrdem: number
  raridade?: RaridadeDoEquipamento | undefined
}

const TIPOS_DE_ITEM = ['item.comida.', 'item.consumivel.', 'material.', 'item.espolio.']
function obterTipoNaOrdem(id: string) {
  const posicao = TIPOS_DE_ITEM.findIndex(prefixo => id.startsWith(prefixo))
  return ESPACOS_DE_EQUIPAMENTO.length + (posicao < 0 ? TIPOS_DE_ITEM.length : posicao)
}

const medirValor = (preco: number | null, quantidade: number) => preco === null ? -1 : preco * quantidade

export const medirPilha = (id: string, quantidade: number) =>
  ({ quantidade, valor: medirValor(obterPrecoDeVendaDoItem(id), quantidade), tipoNaOrdem: obterTipoNaOrdem(id) })

export function medirPeca({ idDaDefinicao, raridade = 'comum' }: InstanciaDeEquipamento, quantidade: number) {
  const espaco = obterDefinicaoDeEquipamento(idDaDefinicao)?.espaco
  return { quantidade, raridade, valor: medirValor(obterPrecoDeVendaDoEquipamento(idDaDefinicao), quantidade), tipoNaOrdem: espaco ? ESPACOS_DE_EQUIPAMENTO.indexOf(espaco) : 0 }
}

/** Do maior para o menor, e empates caem no nome. Só peças têm raridade; o resto vem depois delas. */
export function ordenarBolsa<Item extends Ordenavel>(itens: readonly Item[], ordem: OrdemDaBolsa): readonly Item[] {
  if (ordem === 'chegada') return itens
  const pesar = (item: Item) => ordem === 'quantidade' ? item.quantidade : ordem === 'valor' ? item.valor : ordem === 'tipo' ? -item.tipoNaOrdem
    : ordem === 'raridade' && item.raridade ? RARIDADES_DO_EQUIPAMENTO.indexOf(item.raridade) + 1 : 0
  return itens.toSorted((a, b) => pesar(b) - pesar(a) || a.nome.localeCompare(b.nome, 'pt-BR'))
}
