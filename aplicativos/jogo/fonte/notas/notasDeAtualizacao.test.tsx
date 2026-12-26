import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { VERSAO_DO_JOGO } from '@/versaoDoJogo'
import { ListaDeNotas } from './NotasDeAtualizacao'
import { NOTAS_DE_ATUALIZACAO, lerNotas } from './notasDeAtualizacao'

describe('notas de atualização', () => {
  it('começa pela versão que está no ar e não traz versão vazia nem o modelo do arquivo', () => {
    expect(NOTAS_DE_ATUALIZACAO[0]?.versao).toBe(VERSAO_DO_JOGO)
    for (const nota of NOTAS_DE_ATUALIZACAO) expect(nota.novidades.length + nota.correcoes.length).toBeGreaterThan(0)
    expect(NOTAS_DE_ATUALIZACAO.some((nota) => nota.versao === '0.0')).toBe(false)
  })

  it('separa novidades de correções e aceita quebra de linha do Windows', () => {
    const texto = '## 0.10.0 - 24/12/2026\n\n### Novidades\n\n- A\n\n### Correções\n\n- B\n- C\n'
    const esperado = [{ versao: '0.10', data: '24/12/2026', novidades: ['A'], correcoes: ['B', 'C'] }]
    expect(lerNotas(texto)).toEqual(esperado)
    expect(lerNotas(texto.replaceAll('\n', '\r\n'))).toEqual(esperado)
  })

  it('abre só a primeira versão e esconde a seção sem itens', () => {
    const html = renderToStaticMarkup(<ListaDeNotas notas={lerNotas('## 0.2.0 - 02/01/2026\n### Novidades\n- A\n## 0.1.0 - 01/01/2026\n### Correções\n- B')} />)
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1)
    expect(html.match(/>Novidades</g)).toHaveLength(1)
    expect(html.match(/>Bugs corrigidos</g)).toHaveLength(1)
  })
})
