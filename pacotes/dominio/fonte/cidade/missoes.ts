/**
 * @file Missões dos moradores (GDD §39 e §67): capítulos de conversa, tarefa e desfecho.
 * A definição traz textos, tarefas e pagamento; a partida guarda só o andamento e as respostas dadas.
 * Não há prazo nem falha, e nenhuma resposta paga mais que outra.
 */
import type { PartidaLocal } from '../personagem/personagem'
import { retirarMateriais } from './legadoDaCidade'
import { contarParaPedido, ehEntrega, obterProgressoDoPedido, type ModoDoPedido, type PedidoDoQuadro } from './quadroDePedidos'

export interface RespostaDaMissao { id: string; texto: string }
export interface CapituloDaMissao {
  titulo: string
  /** Falas do morador; podem lembrar respostas e feitos anteriores. */
  conversa: (partida: PartidaLocal) => readonly string[]
  respostas: readonly RespostaDaMissao[]
  tarefa: { modo: ModoDoPedido; alvo: string; quantidade: number }
  desfecho: (partida: PartidaLocal) => readonly string[]
  moedas: number
  /** Só no último capítulo: um pacote de cartas comum. */
  pacote?: true
}
export interface DefinicaoDaMissao {
  id: `missao.${string}`
  /** O morador é o mesmo que faz os pedidos deste modo no quadro. */
  morador: ModoDoPedido
  abre: (partida: PartidaLocal) => boolean
  capitulos: readonly CapituloDaMissao[]
}

export interface EstadoDaMissao {
  concluidos: number
  /** Uma por capítulo iniciado, na ordem. Uma a mais que os concluídos quer dizer tarefa em andamento. */
  respostas: string[]
  /** Contagem no início da tarefa; entregas não usam. */
  base: number
}
export type EstadoDasMissoes = Record<string, EstadoDaMissao>

const obterEstado = (partida: Pick<PartidaLocal, 'missoes'>, id: string): EstadoDaMissao => partida.missoes?.[id] ?? { concluidos: 0, respostas: [], base: 0 }

/** Resposta dada em um capítulo, contado a partir de zero; nulo enquanto ele não começou. */
export function obterRespostaDaMissao(partida: Pick<PartidaLocal, 'missoes'>, id: string, capitulo: number): string | null {
  return obterEstado(partida, id).respostas[capitulo] ?? null
}
export function contarCapitulosConcluidos(partida: Pick<PartidaLocal, 'missoes'>, id: string): number {
  return obterEstado(partida, id).concluidos
}

export type SituacaoDaMissao = 'fechada' | 'conversa' | 'tarefa' | 'pronta' | 'concluida'

/** A tarefa em andamento no formato de um pedido, para usar a mesma contagem e os mesmos atalhos. */
export function obterTarefaDaMissao(partida: PartidaLocal, missao: DefinicaoDaMissao): PedidoDoQuadro | null {
  const { concluidos, respostas, base } = obterEstado(partida, missao.id)
  const capitulo = missao.capitulos[concluidos]
  return capitulo && respostas.length > concluidos ? { ...capitulo.tarefa, base, moedas: capitulo.moedas, concluido: false } : null
}

export function obterSituacaoDaMissao(partida: PartidaLocal, missao: DefinicaoDaMissao): SituacaoDaMissao {
  const { concluidos, respostas } = obterEstado(partida, missao.id)
  if (concluidos >= missao.capitulos.length) return 'concluida'
  const tarefa = obterTarefaDaMissao(partida, missao)
  if (tarefa) return obterProgressoDoPedido(partida, tarefa) >= tarefa.quantidade ? 'pronta' : 'tarefa'
  return respostas.length > 0 || missao.abre(partida) ? 'conversa' : 'fechada'
}

/** Guarda a resposta e começa a tarefa do capítulo. */
export function responderNaMissao(partida: PartidaLocal, missao: DefinicaoDaMissao, idDaResposta: string, agora: string): PartidaLocal {
  if (obterSituacaoDaMissao(partida, missao) !== 'conversa') throw new Error('Esta conversa já aconteceu.')
  const estado = obterEstado(partida, missao.id)
  const { respostas, tarefa } = missao.capitulos[estado.concluidos]!
  if (!respostas.some(({ id }) => id === idDaResposta)) throw new Error('Escolha uma das respostas.')
  return { ...partida, atualizadoEm: agora, missoes: { ...partida.missoes, [missao.id]: {
    ...estado, respostas: [...estado.respostas, idDaResposta], base: ehEntrega(tarefa) ? 0 : contarParaPedido(partida, tarefa),
  } } }
}

/** Recebe a entrega, paga o capítulo e libera a conversa seguinte. */
export function concluirCapitulo(partida: PartidaLocal, missao: DefinicaoDaMissao, agora: string): PartidaLocal {
  if (obterSituacaoDaMissao(partida, missao) !== 'pronta') throw new Error('A tarefa deste capítulo ainda não terminou.')
  const estado = obterEstado(partida, missao.id)
  const { tarefa: { alvo, quantidade }, moedas, pacote } = missao.capitulos[estado.concluidos]!
  const entregue = ehEntrega(missao.capitulos[estado.concluidos]!.tarefa) ? retirarMateriais(partida, [{ idDaDefinicao: alvo, quantidade }]) : partida
  return {
    ...entregue, atualizadoEm: agora,
    personagem: { ...entregue.personagem, ouro: entregue.personagem.ouro + moedas },
    cartas: pacote ? { ...entregue.cartas, pacotesDisponiveis: entregue.cartas.pacotesDisponiveis + 1 } : entregue.cartas,
    missoes: { ...partida.missoes, [missao.id]: { ...estado, concluidos: estado.concluidos + 1, base: 0 } },
  }
}
