/** @file O que mostrar primeiro em cada lugar e como descrever o saque. */
import { CAMINHOS, obterDefinicaoDeEquipamento, obterSaque } from '@paralaxe/conteudo'
import { aumentarChance, caminhoEstaAberto, contarVitorias, obterVitoriasAteAGarantia, type DefinicaoDeInimigo, type DefinicaoDoCaminho, type ItemObtido, type PartidaLocal, type TipoDeDano } from '@paralaxe/dominio'
import { obterIconeDoEquipamento, obterIconeDoItem, type NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { nomearDano } from '@/funcionalidades/personagem/tecnicas/tecnicas'

/** Primeira criatura ainda não vencida; o lobo vem antes de todas, porque é o passo do guia. */
export function escolherCriatura(partida: PartidaLocal, caminho: DefinicaoDoCaminho): string {
  if (caminho.idDoChefe === 'inimigo.estrada-lobo' && !partida.combate.loboDerrotado) return caminho.idDoChefe
  return caminho.idsDosInimigos.find(id => contarVitorias(partida, id) === 0) ?? caminho.idDoChefe
}

/** Último lugar aberto cujo chefe ainda está de pé; nulo quando todos caíram. */
export function obterCaminhoAtual(partida: PartidaLocal): DefinicaoDoCaminho | null {
  return CAMINHOS.find(caminho => caminhoEstaAberto(partida, caminho) && contarVitorias(partida, caminho.idDoChefe) === 0) ?? null
}

export function obterCaminhoAbertoPor(idDoInimigo: string): DefinicaoDoCaminho | null {
  return CAMINHOS.find(caminho => caminho.idDoInimigoQueAbre === idDoInimigo) ?? null
}

export function descreverItem(id: string, equipamento: boolean): { nome: string; icone: NomeDoIconeDoJogo | undefined } {
  return equipamento
    ? { nome: obterDefinicaoDeEquipamento(id)?.nome ?? 'Equipamento', icone: obterIconeDoEquipamento(id) }
    : { nome: rotulosDosItens[id] ?? 'Item', icone: obterIconeDoItem(id) }
}

export const listarNomes = (itens: readonly ItemObtido[]) => itens.map(item => `${item.quantidade}× ${descreverItem(item.idDaDefinicao, item.equipamento).nome}`).join(', ')

const faixa = (minimo: number, maximo: number) => minimo === maximo ? `${minimo}` : `${minimo} a ${maximo}`
const descreverGarantia = (faltam: number | null) => faltam === null ? {} : { garantia: faltam === 1 ? 'Certeza na próxima vitória' : `Certeza em até ${faltam} vitórias` }
export interface LinhaDoSaque { id: string; nome: string; icone: NomeDoIconeDoJogo | undefined; chance: string; raro: boolean; /** Frase com a vitória em que a peça sai com certeza. */ garantia?: string }
/** Saque com a chance de cada item por vitória, do mais comum ao mais raro. */
export function listarSaque(idDoInimigo: string, saquePercentual = 0, partida?: PartidaLocal): LinhaDoSaque[] {
  const { moedas, itens } = obterSaque(idDoInimigo)
  const porcentagem = (chance: number) => `${Math.round(chance * 100)}%`
  return [
    ...(moedas ? [{ id: 'moedas', nome: `${faixa(moedas.minimo, moedas.maximo)} ${moedas.maximo === 1 ? 'moeda' : 'moedas'}`, icone: 'coroa-moeda' as const, chance: moedas.chance, raro: false }] : []),
    ...itens.map(item => {
      const { nome, icone } = descreverItem(item.idDaDefinicao, Boolean(item.equipamento))
      return { id: item.idDaDefinicao, nome: item.maximo > 1 ? `${nome}, ${faixa(item.minimo, item.maximo)}` : nome, icone, chance: aumentarChance(item.chance, saquePercentual), raro: Boolean(item.equipamento), ...descreverGarantia(partida ? obterVitoriasAteAGarantia(partida, idDoInimigo, item) : null) }
    }),
  ].toSorted((a, b) => b.chance - a.chance).map(linha => ({ ...linha, chance: porcentagem(linha.chance) }))
}

/** "Fogo e Impacto"; vazio quando nada fere mais do que o normal. */
export const listarFraquezas = ({ resistenciasADano }: Pick<DefinicaoDeInimigo, 'resistenciasADano'>) => new Intl.ListFormat('pt-BR').format(
  Object.entries(resistenciasADano ?? {}).filter(([, resistencia]) => resistencia === 'fraco').map(([tipo]) => nomearDano(tipo as TipoDeDano)))
