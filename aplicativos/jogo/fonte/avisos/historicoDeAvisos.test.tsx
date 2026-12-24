import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ListaDeAvisos } from './AvisosRecentes'
import { guardarAvisoRecente, LIMITE_DE_AVISOS_RECENTES, type AvisoRecente } from './historicoDeAvisos'

describe('avisos recentes', () => {
  it('põe o mais novo no topo e guarda até o limite, sem repetir número', () => {
    let lista: AvisoRecente[] = []
    for (let i = 1; i <= LIMITE_DE_AVISOS_RECENTES + 5; i += 1) lista = guardarAvisoRecente(lista, `Aviso ${i}`, 'informacao', i)
    expect(lista).toHaveLength(LIMITE_DE_AVISOS_RECENTES)
    expect(lista[0]?.texto).toBe(`Aviso ${LIMITE_DE_AVISOS_RECENTES + 5}`)
    expect(new Set(lista.map((aviso) => aviso.numero)).size).toBe(lista.length)
  })

  it('mostra o texto e o tipo, e explica quando ainda não há avisos', () => {
    const html = renderToStaticMarkup(<ListaDeAvisos avisos={guardarAvisoRecente([], 'Bolsa <cheia>', 'erro', 0)} />)
    expect(html).toContain('Bolsa &lt;cheia&gt;')
    expect(html).toContain('Não deu certo')
    expect(renderToStaticMarkup(<ListaDeAvisos avisos={[]} />)).toContain('Nenhum aviso')
  })
})
