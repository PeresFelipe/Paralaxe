/** @file Comidas e poções levadas para a luta: o que há na bolsa, o que está pronto para uso e como preparar. */
import { CONSUMIVEIS_DE_COMBATE } from '@paralaxe/conteudo'
import { configurarEspacoDeConsumivelDeCombate, type DefinicaoDeConsumivelDeCombate, type PartidaLocal } from '@paralaxe/dominio'

/** Com quatro curas, todas as classes vencem Dún Liath Fácil na maioria das vezes, mesmo sem erguer a guarda. */
export const CURAS_RECOMENDADAS = 4
/** Porcentagem da barra em que o herói usa o item sozinho. */
export const LIMITE_PADRAO = 50
const definicoes: readonly DefinicaoDeConsumivelDeCombate[] = CONSUMIVEIS_DE_COMBATE

export function contarNaBolsa(partida: PartidaLocal, idDaDefinicao: string) {
  return partida.personagem.inventario.reduce((total, pilha) => pilha.idDaDefinicao === idDaDefinicao ? total + pilha.quantidade : total, 0)
}

const curaVida = (id: string) => (definicoes.find(definicao => definicao.id === id)?.restaurar.vida ?? 0) > 0

/** Vida quando o item cura; senão, a barra que ele recupera. */
export function obterRecursoPrincipal(id: string) {
  return curaVida(id) ? 'vida' as const : 'mana' as const
}

/** Unidades que recuperam Vida e já estão em um espaço de uso; as soltas na bolsa não entram na luta. */
export function contarCurasProntas(partida: PartidaLocal) {
  const ids = new Set(partida.combate.preferencias.espacosDeConsumiveis.flatMap(({ idDaDefinicao: id }) => id && curaVida(id) ? [id] : []))
  return [...ids].reduce((total, id) => total + contarNaBolsa(partida, id), 0)
}

/** Curas da bolsa que ainda não estão em nenhum espaço, da mais forte para a mais fraca. */
function obterCurasSoltas(partida: PartidaLocal) {
  const emUso = new Set(partida.combate.preferencias.espacosDeConsumiveis.map(espaco => espaco.idDaDefinicao))
  return definicoes.filter(({ id }) => curaVida(id) && !emUso.has(id) && contarNaBolsa(partida, id) > 0)
    .sort((a, b) => (b.restaurar.vida ?? 0) - (a.restaurar.vida ?? 0))
}

function obterEspacosLivres(partida: PartidaLocal) {
  return ([0, 1] as const).filter(indice => {
    const id = partida.combate.preferencias.espacosDeConsumiveis[indice].idDaDefinicao
    return !id || contarNaBolsa(partida, id) === 0
  })
}

export function podePrepararCuras(partida: PartidaLocal) {
  return obterEspacosLivres(partida).length > 0 && obterCurasSoltas(partida).length > 0
}

/** Ocupa só espaços vazios ou esgotados: a escolha de quem já configurou não é trocada. */
export function prepararCuras(partida: PartidaLocal, agora: string): PartidaLocal {
  const curas = obterCurasSoltas(partida)
  return obterEspacosLivres(partida).reduce((atual, espaco, indice) => {
    const cura = curas[indice]
    return cura ? configurarEspacoDeConsumivelDeCombate(atual, espaco, cura.id, 'vida', LIMITE_PADRAO, agora) : atual
  }, partida)
}
