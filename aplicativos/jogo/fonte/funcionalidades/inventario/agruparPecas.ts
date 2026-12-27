/** @file Junta equipamentos idênticos numa entrada só. É visual: cada peça continua ocupando o seu espaço. */
import { estaEmReforco, estaTravado, type InstanciaDeEquipamento, type PartidaLocal } from '@paralaxe/dominio'

export interface GrupoDePecas {
  /** Igual enquanto o grupo existir, mesmo quando uma das peças sai. */
  chave: string
  /** A primeira do grupo: é nela que agem Equipar, Travar, Guardar e Vender. */
  peca: InstanciaDeEquipamento
  quantidade: number
}

/** Só junta o que é igual em tudo. A peça travada ou em reforço fica à parte, porque aceita menos ações. */
export function agruparPecas(partida: PartidaLocal, pecas: readonly InstanciaDeEquipamento[]): GrupoDePecas[] {
  const grupos = new Map<string, GrupoDePecas>()
  for (const peca of pecas) {
    const chave = [peca.idDaDefinicao, peca.nivelDeReforco, peca.raridade ?? 'comum', ...(peca.idsDosAfixos ?? []).toSorted(),
      estaTravado(partida, peca.idDaInstancia) ? 'travada' : '', estaEmReforco(partida, peca.idDaInstancia) ? 'em-reforco' : ''].join('|')
    const grupo = grupos.get(chave)
    if (grupo) grupo.quantidade += 1
    else grupos.set(chave, { chave, peca, quantidade: 1 })
  }
  return [...grupos.values()]
}
