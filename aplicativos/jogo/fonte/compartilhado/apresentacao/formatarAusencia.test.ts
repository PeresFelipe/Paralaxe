import { describe, expect, it } from 'vitest'
import { formatarAusencia } from './formatarAusencia'

describe('tempo de ausência', () => {
  it('formata ausência em segundos, minutos e horas', () => {
    expect(formatarAusencia(0)).toBe('0s')
    expect(formatarAusencia(61_000)).toBe('1min')
    expect(formatarAusencia(3_661_000)).toBe('1h 1min')
    expect(formatarAusencia(3_600_000)).toBe('1h')
  })
})
