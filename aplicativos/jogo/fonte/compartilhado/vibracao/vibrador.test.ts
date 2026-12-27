// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const impact = vi.fn(async () => undefined)
const notification = vi.fn(async () => undefined)
vi.mock('@capacitor/haptics', () => ({
  Haptics: { impact, notification },
  ImpactStyle: { Light: 'LIGHT', Medium: 'MEDIUM' },
  NotificationType: { Success: 'SUCCESS', Error: 'ERROR' },
}))

/** Cada caso começa como quem acabou de abrir o jogo. */
async function abrir(noAplicativo: boolean) {
  vi.resetModules()
  Object.assign(window, { Capacitor: noAplicativo ? { isNativePlatform: () => true } : undefined })
  return import('./vibrador')
}
const esperar = () => new Promise(resolver => setTimeout(resolver, 20))

describe('vibração', () => {
  beforeEach(() => { localStorage.clear(); impact.mockClear(); notification.mockClear() })

  it('vibra no aplicativo conforme o acontecimento', async () => {
    const { vibrar } = await abrir(true)
    vibrar('vitoria')
    await vi.waitFor(() => expect(notification).toHaveBeenCalledExactlyOnceWith({ type: 'SUCCESS' }))
  })
  it('junta acontecimentos que chegam ao mesmo tempo', async () => {
    const { vibrar } = await abrir(true)
    vibrar('nivel')
    vibrar('conquista')
    await esperar()
    expect(notification).toHaveBeenCalledTimes(1)
  })
  it('não vibra com golpe comum, moeda ou botão', async () => {
    const { vibrar } = await abrir(true)
    for (const efeito of ['golpe', 'moeda', 'toque', 'confirmar'] as const) vibrar(efeito)
    await esperar()
    expect(impact).not.toHaveBeenCalled()
  })
  it('respeita quem desligou, inclusive ao reabrir o jogo', async () => {
    const primeira = await abrir(true)
    expect(primeira.vibracaoLigada()).toBe(true)
    primeira.definirVibracao(false)
    const segunda = await abrir(true)
    expect(segunda.vibracaoLigada()).toBe(false)
    segunda.vibrar('derrota')
    await esperar()
    expect(notification).not.toHaveBeenCalled()
  })
  it('fica parado no computador', async () => {
    const { podeVibrar, vibrar } = await abrir(false)
    expect(podeVibrar()).toBe(false)
    vibrar('critico')
    await esperar()
    expect(impact).not.toHaveBeenCalled()
  })
})
