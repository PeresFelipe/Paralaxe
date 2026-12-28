import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM } from '@paralaxe/conteudo'
import { HEROIS } from '@/funcionalidades/aventura/duelo/lutadores'
import ArteDaClasse, { EXIBICAO_DAS_CLASSES } from './ArteDaClasse'

describe('arte da classe', () => {
  it.each(CLASSES_DE_PERSONAGEM)('$nome aparece em ampliação inteira e a folha tem o tamanho esperado', ({ id }) => {
    const { largura, altura, parado } = HEROIS[id]
    const { escala, quadros } = EXIBICAO_DAS_CLASSES[id]
    expect(Number.isInteger(escala)).toBe(true)
    expect(quadros).toBeLessThanOrEqual(parado.quadros)
    const png = readFileSync(new URL(`../../../publico${parado.arquivo.replace(/\?.*$/, '')}`, import.meta.url))
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([largura * parado.quadros, altura])
    const html = renderToStaticMarkup(<ArteDaClasse classe={id} />)
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain(`steps(${quadros})`)
  })
})
