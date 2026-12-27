import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import catalogo from './catalogoDeCreditos.json'

// O diálogo usa um portal do navegador; aqui basta o conteúdo.
vi.mock('@/compartilhado/componentes/interface', async original => ({ ...await original<object>(), Modal: ({ children }: { children: unknown }) => children }))
const { default: JanelaDeCreditos } = await import('./JanelaDeCreditos')

const escapar = (texto: string) => texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

describe('créditos', () => {
  const tela = renderToStaticMarkup(<JanelaDeCreditos aoFechar={() => undefined} />)

  it('mantém título, autoria, licença, mudanças e endereços de cada recurso', () => {
    for (const { titulo, autores, licenca, modificacoes, origem, avisos } of catalogo.recursos) {
      for (const texto of [titulo, licenca.nome, modificacoes, ...autores.map(autor => autor.nome)]) expect(tela, titulo).toContain(escapar(texto))
      for (const endereco of [origem, licenca.url, ...avisos.map(aviso => aviso.url)]) if (endereco) expect(tela, titulo).toContain(`href="${escapar(endereco)}"`)
    }
  })

  it('só a lista rola, e os grupos começam fechados', () => {
    expect(tela).not.toMatch(/<details[^>]* open/)
    const folha = readFileSync(new URL('./JanelaDeCreditos.module.css', import.meta.url), 'utf8')
    expect(folha).toMatch(/\.dialog \{[^}]*overflow: hidden/)
    expect(folha).toMatch(/\.content \{[^}]*position: relative/)
  })
})
