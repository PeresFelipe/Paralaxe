import { describe, expect, it } from 'vitest'
import { ordenarBolsa } from './ordemDaBolsa'

const itens = [
  { nome: 'Úmero', quantidade: 5 },
  { nome: 'Elmo', quantidade: 1, raridade: 'comum' as const },
  { nome: 'Água', quantidade: 9 },
  { nome: 'Botas', quantidade: 1, raridade: 'lendario' as const },
]
const nomes = (ordem: Parameters<typeof ordenarBolsa>[1]) => ordenarBolsa(itens, ordem).map((item) => item.nome)

describe('ordem da bolsa', () => {
  it('ordena por nome sem se perder nos acentos, por quantidade e por raridade', () => {
    expect(nomes('nome')).toEqual(['Água', 'Botas', 'Elmo', 'Úmero'])
    expect(nomes('quantidade')).toEqual(['Água', 'Úmero', 'Botas', 'Elmo'])
    expect(nomes('raridade')).toEqual(['Botas', 'Elmo', 'Água', 'Úmero'])
  })

  it('a ordem de chegada devolve a lista como está', () => {
    expect(ordenarBolsa(itens, 'chegada')).toBe(itens)
  })
})
