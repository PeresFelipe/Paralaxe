import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')

function corHexadecimal(css: string, variavel: string) {
  const expressao = new RegExp('(?:^|\\n)\\s*' + variavel + ':\\s*(#[0-9a-fA-F]{6})\\s*;', 'm')
  const valor = css.match(expressao)?.[1]
  if (!valor) throw new Error('Token hexadecimal ausente: ' + variavel)
  return valor
}

function luminancia(cor: string) {
  const canais = [1, 3, 5].map(posicao => parseInt(cor.slice(posicao, posicao + 2), 16) / 255)
  const linear = canais.map(canal => canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4)
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722
}

function contraste(corA: string, corB: string) {
  const a = luminancia(corA)
  const b = luminancia(corB)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

describe('contraste das superfícies principais (WCAG AA)', () => {
  it.each(['escuro', 'claro'])('%s: texto, legenda, aviso e ação mantêm contraste mínimo', tema => {
    const tokenDoTema = (token: string) => tema === 'claro'
      ? '--mundo-tema-claro-' + token.slice(2)
      : token
    const resolver = (token: string) => corHexadecimal(tokens, tokenDoTema(token))
    const superficie = resolver('--ui-color-surface')
    for (const token of [
      '--ui-color-text',
      '--ui-color-text-muted',
      '--ui-color-warning-text',
      '--ui-color-primary',
    ]) {
      expect(contraste(resolver(token), superficie), token).toBeGreaterThanOrEqual(4.5)
    }
  })

  // Pares usados juntos pelos componentes: avisos, conclusões, ações e textos sobre superfícies elevadas.
  it.each(['escuro', 'claro'])('%s: pares semânticos de texto e superfície mantêm contraste mínimo', tema => {
    const tokenDoTema = (token: string) => tema === 'claro'
      ? '--mundo-tema-claro-' + token.slice(2)
      : token
    const resolver = (token: string) => corHexadecimal(tokens, tokenDoTema(token))
    for (const [texto, fundo] of [
      ['--ui-color-warning-text', '--ui-color-warning-surface'],
      ['--ui-color-warning-text', '--ui-color-surface-raised'],
      ['--ui-color-text', '--ui-color-warning-surface'],
      ['--ui-color-text-muted', '--ui-color-success-surface'],
      ['--ui-color-text-muted', '--ui-color-danger-surface'],
      ['--ui-color-danger-text', '--ui-color-danger-surface'],
      ['--ui-color-success', '--ui-color-success-surface'],
      ['--ui-color-text', '--ui-color-success-surface'],
      ['--ui-color-success', '--ui-color-surface'],
      ['--ui-color-text-muted', '--ui-color-surface-raised'],
      ['--ui-color-text-muted', '--ui-color-surface-sunken'],
      ['--ui-color-primary-text', '--ui-color-primary'],
      ['--ui-color-text', '--ui-color-field'],
      ['--ui-color-field-placeholder', '--ui-color-field'],
    ] as const) {
      expect(contraste(resolver(texto), resolver(fundo)), texto + ' / ' + fundo).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(['escuro', 'claro'])('%s: borda dos campos mantém contraste não textual de 3:1', tema => {
    const resolver = (token: string) => corHexadecimal(tokens, tema === 'claro' ? '--mundo-tema-claro-' + token.slice(2) : token)
    expect(contraste(resolver('--ui-color-field-border'), resolver('--ui-color-field'))).toBeGreaterThanOrEqual(3)
  })
})
