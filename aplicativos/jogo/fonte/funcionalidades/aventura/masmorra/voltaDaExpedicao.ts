/** @file O que mudou na bolsa e no Banco ao sair de uma masmorra ou receber uma incursão. */
import { obterLugarDaExpedicao, type ItemObtido, type PartidaLocal } from '@paralaxe/dominio'
import { listarNomes } from '@/funcionalidades/aventura/caminhos/escolhas'

export interface VoltaDaExpedicao {
  /** Nome da masmorra de onde se voltou. */
  lugar: string
  concluiu: boolean
  /** Tudo o que passou a ser do personagem, na bolsa ou no Banco. */
  trazidos: ItemObtido[]
  /** Prêmios que não estavam na bolsa da expedição. */
  premios: ItemObtido[]
  /** Parte dos trazidos que foi para o Banco. */
  noBanco: ItemObtido[]
  moedas: number
}

type Lugar = { inventario: readonly { idDaDefinicao: string; quantidade: number }[]; itensDeEquipamento: readonly { idDaDefinicao: string }[] }

function contar(...lugares: readonly Lugar[]) {
  const total = new Map<string, ItemObtido>()
  const somar = (idDaDefinicao: string, quantidade: number, equipamento: boolean) => {
    const chave = `${equipamento}:${idDaDefinicao}`
    total.set(chave, { idDaDefinicao, equipamento, quantidade: quantidade + (total.get(chave)?.quantidade ?? 0) })
  }
  for (const { inventario, itensDeEquipamento } of lugares) {
    for (const pilha of inventario) somar(pilha.idDaDefinicao, pilha.quantidade, false)
    for (const peca of itensDeEquipamento) somar(peca.idDaDefinicao, 1, true)
  }
  return total
}

function obterGanhos(antes: Map<string, ItemObtido>, depois: Map<string, ItemObtido>) {
  return [...depois].map(([chave, item]) => ({ ...item, quantidade: item.quantidade - (antes.get(chave)?.quantidade ?? 0) })).filter(({ quantidade }) => quantidade > 0)
}

export function lerVolta(antes: PartidaLocal, depois: PartidaLocal): VoltaDaExpedicao {
  const [a, d, expedicao] = [antes.personagem, depois.personagem, antes.masmorra.expedicaoAtiva]
  const daExpedicao = expedicao ? [{ inventario: expedicao.bolsaDaExpedicao, itensDeEquipamento: expedicao.equipamentosDaExpedicao }] : []
  const agora = contar(d, d.banco)
  return {
    lugar: obterLugarDaExpedicao(antes.masmorra).nome,
    concluiu: expedicao?.concluido ?? false,
    trazidos: obterGanhos(contar(a, a.banco), agora),
    premios: expedicao ? obterGanhos(contar(a, a.banco, ...daExpedicao), agora) : [],
    noBanco: obterGanhos(contar(a.banco), contar(d.banco)),
    moedas: Math.max(0, d.ouro - a.ouro),
  }
}

/** Frase com o que foi para o Banco; vazia quando tudo coube na bolsa. */
export const descreverIdaAoBanco = ({ noBanco }: Pick<VoltaDaExpedicao, 'noBanco'>) =>
  noBanco.length ? `Bolsa cheia. Foi para o Banco: ${listarNomes(noBanco)}.` : ''
