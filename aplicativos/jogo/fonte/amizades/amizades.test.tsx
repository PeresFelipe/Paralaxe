import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type EstadoDasAmizades } from '@paralaxe/dominio'
import AmizadesDosMoradores from './AmizadesDosMoradores'
import { obterAvisoDasAmizades } from './amizades'

const base = criarPartidaLocal({ idDaPartida: 'amizade', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const com = (amizades: EstadoDasAmizades) => ({ ...base, amizades })

describe('telas da amizade', () => {
  it('avisa uma vez, com os presentes, e junta muitos nomes em uma frase', () => {
    expect(obterAvisoDasAmizades(base, com({}))).toBeNull()
    expect(obterAvisoDasAmizades(base, com({ comida: { pedidos: 5, nivel: 2 } }))).toBe('Amizade com Maeve: Boa vizinhança. Você ganhou: 20 moedas, pedidos pagam 10% a mais.')
    const nivel = { pedidos: 2, nivel: 1 }
    expect(obterAvisoDasAmizades(base, com({ comida: nivel, luta: nivel }))).toContain('com Maeve e Conn.')
    expect(obterAvisoDasAmizades(base, com({ comida: nivel, luta: nivel, masmorra: nivel }))).toContain('com Maeve, Conn e Orla.')
    expect(obterAvisoDasAmizades(base, com({ comida: nivel, luta: nivel, masmorra: nivel, carta: nivel, obra: nivel, coleta: nivel, metalurgia: nivel }))).toContain('com Maeve, Conn e mais 5.')
  })
  it('mostra os sete moradores, com o próximo presente ou a vantagem final', () => {
    const html = renderToStaticMarkup(<AmizadesDosMoradores partida={com({ comida: { pedidos: 30, nivel: 5 } })} />)
    expect(html.match(/<li>/g)).toHaveLength(7)
    expect(html).toContain('Pedidos pagam 20% a mais')
    expect(html.match(/A seguir: 20 moedas/g)).toHaveLength(6)
  })
})
