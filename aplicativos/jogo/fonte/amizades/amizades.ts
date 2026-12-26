/** @file O que as telas contam sobre a amizade: o próximo presente e o aviso de nível novo. */
import { consultarAmizade, MORADORES_DOS_PEDIDOS, obterPacoteDoMorador } from '@paralaxe/conteudo'
import { MODOS_DOS_PEDIDOS, NIVEIS_DA_AMIZADE, obterAmizade, type ModoDoPedido, type NivelDaAmizade, type PartidaLocal } from '@paralaxe/dominio'

const NOMES_DOS_PACOTES = { oficio: 'um pacote de ofício', luta: 'um pacote de luta' } as const
const NOMES_CITADOS = 2

/** O presente de um nível em uma frase curta; nulo no nível de partida. */
export function descreverPresente(modo: ModoDoPedido, nivel: NivelDaAmizade): string | null {
  if (nivel.moedas) return `${nivel.moedas} moedas`
  if (nivel.pacote) return NOMES_DOS_PACOTES[obterPacoteDoMorador(modo)]
  return nivel.pagaAMais ? `pedidos pagam ${nivel.pagaAMais}% a mais` : null
}

export const listarAmizades = (partida: PartidaLocal) => MODOS_DOS_PEDIDOS.map(modo => ({ ...MORADORES_DOS_PEDIDOS[modo], ...consultarAmizade(partida, modo) }))

/** Avisa quem ficou mais próximo. Muitos de uma vez (partida antiga ou longa ausência) viram uma frase só. */
export function obterAvisoDasAmizades(antes: PartidaLocal, depois: PartidaLocal): string | null {
  const subiram = MODOS_DOS_PEDIDOS.filter(modo => obterAmizade(depois, modo).nivel > obterAmizade(antes, modo).nivel)
  if (subiram.length === 0) return null
  const nomes = subiram.map(modo => MORADORES_DOS_PEDIDOS[modo].nome)
  if (subiram.length === 1) {
    const modo = subiram[0]!
    const nivel = obterAmizade(depois, modo).nivel
    const presentes = NIVEIS_DA_AMIZADE.slice(obterAmizade(antes, modo).nivel + 1, nivel + 1).flatMap(item => descreverPresente(modo, item) ?? [])
    return `Amizade com ${nomes[0]}: ${NIVEIS_DA_AMIZADE[nivel]!.nome}. Você ganhou: ${presentes.join(', ')}.`
  }
  const citados = nomes.length === NOMES_CITADOS + 1 ? nomes : nomes.slice(0, NOMES_CITADOS)
  const restantes = nomes.length - citados.length
  const lista = restantes ? `${citados.join(', ')} e mais ${restantes}` : `${citados.slice(0, -1).join(', ')} e ${citados.at(-1)}`
  return `Sua amizade cresceu com ${lista}. Os presentes já são seus.`
}
