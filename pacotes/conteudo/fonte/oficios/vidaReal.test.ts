import { describe, expect, it } from 'vitest'
import { IDS_DAS_PROFISSOES, MINUTOS_DE_VIDA_REAL_POR_DIA, XP_DE_OFICIO_POR_SEGUNDO } from '@paralaxe/dominio'
import { ATIVIDADES_DA_VIDA_REAL, ATIVIDADES_OCIOSAS_INICIAIS, DURACOES_DA_VIDA_REAL, RECEITAS_INICIAIS_DE_FABRICACAO } from '../indice'

describe('Vida Real no catálogo', () => {
  it('nunca rende mais que o melhor trabalho do mesmo ofício', () => {
    for (const oficio of IDS_DAS_PROFISSOES) {
      const taxas = [...ATIVIDADES_OCIOSAS_INICIAIS, ...RECEITAS_INICIAIS_DE_FABRICACAO].filter(({ idDaProfissao }) => idDaProfissao === oficio).map(({ xpDeProfissaoPorAcao, segundosPorAcao }) => xpDeProfissaoPorAcao / segundosPorAcao)
      expect(XP_DE_OFICIO_POR_SEGUNDO, oficio).toBeLessThanOrEqual(Math.max(...taxas))
    }
  })
  it('todo ofício tem uma atividade própria além de estudar, e as durações cabem no dia', () => {
    const destinos = new Set(ATIVIDADES_DA_VIDA_REAL.filter(({ id }) => id !== 'estudo').flatMap(({ destinos }) => destinos))
    for (const oficio of IDS_DAS_PROFISSOES) expect(destinos).toContain(oficio)
    expect(Math.max(...DURACOES_DA_VIDA_REAL)).toBe(MINUTOS_DE_VIDA_REAL_POR_DIA)
  })
})
