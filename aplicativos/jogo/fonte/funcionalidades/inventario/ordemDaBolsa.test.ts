import { describe, expect, it } from 'vitest'
import type { InstanciaDeEquipamento } from '@paralaxe/dominio'
import { medirPeca, medirPilha, ordenarBolsa } from './ordemDaBolsa'

const peca = (idDaDefinicao: string, raridade?: InstanciaDeEquipamento['raridade']): InstanciaDeEquipamento => ({ idDaInstancia: 'eq-1', idDaDefinicao, nivelDeReforco: 0, ...(raridade ? { raridade } : {}) })
const itens = [
  { nome: 'Úmero', ...medirPilha('item.chave.enferrujada', 5) },
  { nome: 'Lança', ...medirPeca(peca('arma.viagem-lanca'), 1) },
  { nome: 'Água', ...medirPilha('item.consumivel.campo-preparacao', 9) },
  { nome: 'Elmo', ...medirPeca(peca('armadura.guarnicao-elmo', 'lendario'), 1) },
]
const nomes = (ordem: Parameters<typeof ordenarBolsa>[1]) => ordenarBolsa(itens, ordem).map((item) => item.nome)

describe('ordem da bolsa', () => {
  it('ordena por nome sem se perder nos acentos, por quantidade, raridade e tipo', () => {
    expect(nomes('nome')).toEqual(['Água', 'Elmo', 'Lança', 'Úmero'])
    expect(nomes('quantidade')).toEqual(['Água', 'Úmero', 'Elmo', 'Lança'])
    expect(nomes('raridade')).toEqual(['Elmo', 'Lança', 'Água', 'Úmero'])
    expect(nomes('tipo')).toEqual(['Elmo', 'Lança', 'Água', 'Úmero'])
  })

  it('por valor, conta a pilha inteira e deixa por último o que não se vende', () => {
    const pilhas = [{ nome: 'Chave', ...medirPilha('item.chave.enferrujada', 50) }, { nome: 'Pouco', ...medirPilha('material.cloch', 2) }, { nome: 'Muito', ...medirPilha('material.cloch', 900) }]
    expect(pilhas[0]?.valor).toBe(-1)
    expect(ordenarBolsa(pilhas, 'valor').map(({ nome }) => nome)).toEqual(['Muito', 'Pouco', 'Chave'])
  })

  it('a ordem de chegada devolve a lista como está', () => {
    expect(ordenarBolsa(itens, 'chegada')).toBe(itens)
  })
})
