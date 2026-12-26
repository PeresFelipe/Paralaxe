import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ListaEmPartes, { ITENS_POR_PARTE } from './ListaEmPartes'

const desenhar = (quantidade: number) => renderToStaticMarkup(
  <ListaEmPartes itens={Array.from({ length: quantidade }, (_, indice) => <p key={indice}>item</p>)} />,
)

describe('lista em partes', () => {
  it('mostra tudo, sem botão, quando cabe em uma parte', () => {
    const tela = desenhar(ITENS_POR_PARTE)
    expect(tela.match(/<p>/g)).toHaveLength(ITENS_POR_PARTE)
    expect(tela).not.toContain('Mostrar mais')
  })
  it('para na primeira parte e diz quantos faltam', () => {
    const tela = desenhar(ITENS_POR_PARTE + 5)
    expect(tela.match(/<p>/g)).toHaveLength(ITENS_POR_PARTE)
    expect(tela).toContain('Mostrar mais 5')
  })
})
