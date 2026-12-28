import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { PERGUNTAS, sugerirPersonagem } from './sugestaoDePersonagem'

const combinacoes = PERGUNTAS.reduce<number[][]>((listas, { respostas }) => listas.flatMap(lista => respostas.map((_, indice) => [...lista, indice])), [[]])

describe('sugestão de personagem', () => {
  it('sempre sugere uma classe com motivo, e toda classe aparece em pelo menos 1 de cada 10 caminhos', () => {
    const vezes = new Map<string, number>()
    for (const escolhas of combinacoes) {
      const { principal, segunda } = sugerirPersonagem(escolhas)
      expect(principal!.motivos.length).toBeGreaterThan(0)
      expect(segunda?.classe).not.toBe(principal!.classe)
      vezes.set(principal!.classe, (vezes.get(principal!.classe) ?? 0) + 1)
    }
    for (const { id } of CLASSES_DE_PERSONAGEM) expect((vezes.get(id) ?? 0) / combinacoes.length, id).toBeGreaterThanOrEqual(.1)
  })
  it('explica com as respostas dadas', () => {
    expect(sugerirPersonagem([1, 0, 1, 2])).toEqual({
      principal: { classe: 'cacador', motivos: ['prefere acertar de longe', 'confia nos olhos'] },
      segunda: { classe: 'acolito', motivos: ['cuida de quem está ao lado'] }, presente: 'sobrevivencia-estojo',
    })
  })
  it('no empate, vale em que a pessoa mais confia', () => {
    expect(sugerirPersonagem([0, 0, 3, 0]).principal?.classe).toBe('mago')
    expect(sugerirPersonagem([3, 2, 1, 0]).principal?.classe).toBe('mago')
    expect(sugerirPersonagem([0, 0, 1, 0]).principal?.classe).toBe('cacador')
  })
  it('só sugere presentes que existem', () => {
    const existentes = PRESENTES_INICIAIS.map(({ id }) => id)
    for (const { presente } of PERGUNTAS.at(-1)!.respostas) expect(existentes).toContain(presente)
  })
})
