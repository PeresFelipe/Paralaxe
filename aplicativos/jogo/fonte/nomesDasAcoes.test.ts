import { ATIVIDADES_OCIOSAS_INICIAIS, ENTRADAS_DO_CODICE, RECEITAS_INICIAIS_DE_FABRICACAO, VERBOS_DOS_OFICIOS } from '@paralaxe/conteudo'
import { describe, expect, it } from 'vitest'
import { obterGerundio, obterVerboDaReceita } from './rotulosDoJogo'

const verboDe = (id: string) => obterVerboDaReceita(RECEITAS_INICIAIS_DE_FABRICACAO.find(receita => receita.id === id)!)

describe('nomes das ações', () => {
  it('cada recurso usa o verbo do próprio ofício', () => {
    for (const { nome, idDaProfissao } of ATIVIDADES_OCIOSAS_INICIAIS) expect(nome.split(' ')[0]).toBe(VERBOS_DOS_OFICIOS[idDaProfissao])
  })

  it('cada receita usa o verbo do que ela faz', () => {
    expect(verboDe('receita.metalurgia.lingote-stan')).toBe('Fundir')
    expect(verboDe('receita.metalurgia.tratada-cloch')).toBe('Lapidar')
    expect(verboDe('receita.metalurgia.grianchloch-refinado')).toBe('Lapidar')
    expect(verboDe('receita.forja.arco-beith')).toBe('Forjar')
    expect(verboDe('receita.forja.simples-reforco-1')).toBe('Aplicar')
    expect(verboDe('receita.culinaria.assado-scadan')).toBe('Cozinhar')
    expect(verboDe('receita.culinaria.infusao-seamair')).toBe('Preparar')
  })

  it('o aviso diz o que está sendo feito', () => {
    expect(Object.values(VERBOS_DOS_OFICIOS).map(obterGerundio)).toEqual(['Minerando', 'Cortando', 'Pescando', 'Colhendo', 'Fundindo', 'Forjando', 'Cozinhando'])
  })

  it('o Códice mostra nomes de verdade, não identificadores', () => {
    const textos = ENTRADAS_DO_CODICE.filter(entrada => ['oficio', 'receita', 'sala', 'tecnica'].includes(entrada.categoria)).map(entrada => `${entrada.nome} ${entrada.descricao}`).join(' ')
    expect(textos).toContain('Mineração')
    expect(textos).not.toMatch(/mineracao|culinaria|recuperacao|agressivo/)
  })
})
