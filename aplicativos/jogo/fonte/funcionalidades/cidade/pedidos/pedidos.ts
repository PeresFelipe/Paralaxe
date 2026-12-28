/** @file O que as telas precisam saber sobre o Quadro de Pedidos: para onde ir, o que avisar e quantos pedidos esperam a pessoa. */
import { ATIVIDADES_OCIOSAS_INICIAIS, CAMINHOS, MORADORES_DOS_PEDIDOS, pedidoEstaPronto, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { quadroPodeFechar, type IdDaProfissao, type PartidaLocal, type PedidoDoQuadro } from '@paralaxe/dominio'
import type { DestinoDoPasso } from '@/funcionalidades/guia/proximoPasso'
import { contarMissoesProntas } from '@/funcionalidades/cidade/missoes/missoes'
import { rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'

/** O ofício do próximo material que falta na bolsa; com tudo em mãos, o que faz o próprio item. */
function obterOficioDoItem(partida: PartidaLocal, id: string): IdDaProfissao {
  const atividade = ATIVIDADES_OCIOSAS_INICIAIS.find(item => item.idDaDefinicaoDoItemProduzido === id)
  if (atividade) return atividade.idDaProfissao
  const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(({ saida }) => saida.tipo === 'item' && saida.idDaDefinicao === id)
  if (!receita) return 'mineracao'
  const falta = receita.ingredientes.find(({ idDaDefinicao, quantidade }) =>
    (partida.personagem.inventario.find(pilha => pilha.idDaDefinicao === idDaDefinicao)?.quantidade ?? 0) < quantidade)
  return falta ? obterOficioDoItem(partida, falta.idDaDefinicao) : receita.idDaProfissao
}

export function obterDestinoDoPedido(partida: PartidaLocal, pedido: PedidoDoQuadro): { acao: string; destino: DestinoDoPasso } {
  if (pedidoEstaPronto(partida, pedido)) return { acao: 'Ver o quadro', destino: { tipo: 'pedidos' } }
  switch (pedido.modo) {
    case 'luta': {
      const caminho = CAMINHOS.find(({ idsDosInimigos }) => idsDosInimigos.includes(pedido.alvo)) ?? CAMINHOS[0]!
      return { acao: `Ir para ${caminho.nome}`, destino: { tipo: 'servico', caminho: caminho.id } }
    }
    case 'masmorra': return { acao: 'Ir para Dún Liath', destino: { tipo: 'masmorra' } }
    case 'carta': return { acao: 'Ver cartas', destino: { tipo: 'cartas' } }
    case 'obra': return { acao: 'Ver obras', destino: { tipo: 'reconstrucao' } }
    default: {
      const profissao = obterOficioDoItem(partida, pedido.alvo)
      return { acao: `Ir para ${rotulosDasProfissoes[profissao]}`, destino: { tipo: 'oficio', profissao } }
    }
  }
}

/** Entregas prontas ou, com o quadro completo, a escolha do pacote; mais as histórias com tarefa pronta. */
export function contarPendenciasDoQuadro(partida: PartidaLocal): number {
  const noQuadro = quadroPodeFechar(partida) ? 1 : partida.pedidos?.pedidos.filter(pedido => pedidoEstaPronto(partida, pedido)).length ?? 0
  return noQuadro + contarMissoesProntas(partida)
}

/** Avisa uma vez quando o quadro abre, quando um pedido fica pronto para entregar e quando é concluído. */
export function obterAvisoDoQuadro(antes: PartidaLocal, depois: PartidaLocal): string | null {
  if (!depois.pedidos) return null
  if (!antes.pedidos) return 'O Quadro de Pedidos abriu na Cidade.'
  if (antes.pedidos.quadrosFechados !== depois.pedidos.quadrosFechados) return null
  const anteriores = new Map(antes.pedidos.pedidos.map(pedido => [pedido.modo + pedido.alvo, pedido]))
  const frases = depois.pedidos.pedidos.flatMap(pedido => {
    const anterior = anteriores.get(pedido.modo + pedido.alvo)
    const { nome } = MORADORES_DOS_PEDIDOS[pedido.modo]
    if (!anterior) return []
    if (pedido.concluido && !anterior.concluido) return [`Pedido de ${nome} concluído: +${pedido.moedas} moedas.`]
    return pedidoEstaPronto(depois, pedido) && !pedidoEstaPronto(antes, anterior) ? [`Você já pode entregar o pedido de ${nome}.`] : []
  })
  if (quadroPodeFechar(depois) && !quadroPodeFechar(antes)) frases.push('Quadro completo: escolha seu pacote de cartas na Cidade.')
  return frases.join(' ') || null
}
