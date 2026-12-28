import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLIMAS } from '@paralaxe/dominio'
import { obterCaminhoDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import CamadaDoClima from './CamadaDoClima'
import FaixaDoClima from './FaixaDoClima'
import { TEXTOS_DO_CLIMA } from './textosDoClima'

const existe = (caminho: string) => existsSync(fileURLToPath(new URL(`../../../publico${caminho}`, import.meta.url)))

describe('clima na tela', () => {
  it.each(CLIMAS)('%s tem desenho, ícone e texto sem prazo', clima => {
    const camada = renderToStaticMarkup(<CamadaDoClima clima={clima} />)
    expect(camada).toContain('aria-hidden="true"')
    expect(existe(`/arte/clima/${clima}.png`)).toBe(true)
    expect(existe(obterCaminhoDoIconeDoJogo(TEXTOS_DO_CLIMA[clima].icone)!)).toBe(true)
    const faixa = renderToStaticMarkup(<FaixaDoClima clima={clima} />)
    expect(faixa).toContain('rende 5% a mais')
    expect(faixa).not.toMatch(/hora|minuto|até/)
  })
})
