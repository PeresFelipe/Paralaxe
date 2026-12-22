import { describe, expect, it } from 'vitest'
import { DUN_LIATH_FACIL } from './masmorra'

describe('mapa fácil de Dún Liath — desvio da Estante Oculta', () => {
  const salas = new Map(DUN_LIATH_FACIL.salas.map((sala) => [sala.id, sala]))

  it('oferece escolha no Arsenal e mantém a rota direta para a Intendência', () => {
    const arsenal = salas.get('sala.arsenal')
    expect(arsenal?.idsDasProximasSalas).toContain('sala.registroDeDados')
    expect(arsenal?.idsDasProximasSalas).toContain('sala.estante-oculta')
  })

  it('concede a sala secreta pelo tipo existente e converge sem bloquear o chefe', () => {
    const secreta = salas.get('sala.estante-oculta')
    expect(secreta?.tipo).toBe('secreta')
    expect(secreta?.idsDasProximasSalas).toEqual(['sala.registroDeDados'])
    expect(salas.get('sala.registroDeDados')?.idsDasProximasSalas).toContain('sala.inferior-salao')
    expect(salas.get('sala.fairtheoir')?.idsDasProximasSalas).toEqual([])
  })

  it('mantém IDs únicos e todas as saídas apontam para salas definidas', () => {
    expect(salas.size).toBe(DUN_LIATH_FACIL.salas.length)
    for (const sala of DUN_LIATH_FACIL.salas) {
      for (const destino of sala.idsDasProximasSalas) expect(salas.has(destino)).toBe(true)
    }
  })
})
