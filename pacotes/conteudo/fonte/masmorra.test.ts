import { describe, expect, it } from 'vitest'
import { DUN_LIATH_FACIL } from './masmorra'

describe('desvio opcional do Posto do Sinaleiro', () => {
  const salas = new Map<string, (typeof DUN_LIATH_FACIL.salas)[number]>(
    DUN_LIATH_FACIL.salas.map((sala): [string, (typeof DUN_LIATH_FACIL.salas)[number]] => [sala.id, sala]),
  )

  it('mantém a rota direta e oferece um combate extra que converge para a Galeria de Pedra', () => {
    const deposito = salas.get('sala.depositos')
    const sinaleiro = salas.get('sala.sinaleiro')
    const galeria = salas.get('sala.crubach')

    expect(deposito?.idsDasProximasSalas).toEqual(['sala.crubach', 'sala.sinaleiro'])
    expect(sinaleiro).toMatchObject({
      tipo: 'combate',
      idDaDefinicaoDoInimigo: 'inimigo.crubach',
      idsDasProximasSalas: ['sala.crubach'],
    })
    expect(galeria?.tipo).toBe('combate')
  })

  it('mantém todas as saídas válidas e o chefe alcançável a partir da entrada', () => {
    for (const sala of DUN_LIATH_FACIL.salas) {
      for (const destino of sala.idsDasProximasSalas) {
        expect(salas.has(destino), `Saída ${sala.id} aponta para sala ausente: ${destino}`).toBe(true)
      }
    }

    const visitadas = new Set<string>()
    const fila: string[] = [DUN_LIATH_FACIL.idDaSalaInicial]
    while (fila.length > 0) {
      const atual = fila.shift()
      if (!atual || visitadas.has(atual)) continue
      visitadas.add(atual)
      fila.push(...(salas.get(atual)?.idsDasProximasSalas ?? []))
    }

    expect(visitadas.has('sala.sinaleiro')).toBe(true)
    expect(visitadas.has('sala.fairtheoir')).toBe(true)
  })
})
