import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GUARDA_ATIVA, obterValorPrincipalDoEquipamento, type DefinicaoDeEquipamento } from '@paralaxe/dominio'
import { ListaDeTermos } from './Glossario'
import { IDS_DOS_TERMOS, TERMOS } from './termos'

describe('glossário', () => {
  it('mostra todos os termos por assunto, ou só os pedidos', () => {
    const tudo = renderToStaticMarkup(<ListaDeTermos />)
    for (const id of IDS_DOS_TERMOS) expect(tudo).toContain(`<dt>${TERMOS[id].nome}</dt>`)
    const poucos = renderToStaticMarkup(<ListaDeTermos ids={['vida', 'critico']} />)
    expect(poucos.match(/<dt>/g)).toHaveLength(2)
  })

  it('os números citados são os das regras', () => {
    const peca = { estatisticaPrincipal: { tipo: 'defesa', valor: 100 } } as unknown as DefinicaoDeEquipamento
    expect([1, 2].map((nivel) => obterValorPrincipalDoEquipamento(peca, nivel as 1 | 2))).toEqual([115, 130])
    expect(GUARDA_ATIVA.multiplicadorDeDano).toBe(0.5)
    const regras = ['combate', 'calculosDeCombate', 'escolhaDeTecnica', 'estatisticasDeCombate']
      .map(arquivo => readFileSync(new URL(`../../../../../pacotes/dominio/fonte/combate/${arquivo}.ts`, import.meta.url), 'utf8')).join('\n')
    for (const trecho of ['critico ? 1.5 : 1', 'venenoAte = agora + 10', 'queimaduraAte = agora + 6', 'congelamentoAte = agora + 5', 'atordoadoAte = agora + 1.5']) expect(regras).toContain(trecho)
  })
})
