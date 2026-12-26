/** @file Pedidos de efeito visual. São decorativos: ninguém depende deles para concluir uma ação. */
export type TipoDeEfeito = 'faisca' | 'magia' | 'corte' | 'conquista' | 'toque'
export type PedidoDeEfeito = { x: number; y: number; tipo: TipoDeEfeito }
export const EVENTO_DE_EFEITO = 'paralaxe-efeito-visual'

/** Solta o efeito no centro do elemento; ignora elementos ausentes ou fora da página. */
export function celebrar(elemento: Element | null | undefined, tipo: TipoDeEfeito) {
  if (!elemento?.isConnected) return
  const caixa = elemento.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent<PedidoDeEfeito>(EVENTO_DE_EFEITO, {
    detail: { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2, tipo },
  }))
}
