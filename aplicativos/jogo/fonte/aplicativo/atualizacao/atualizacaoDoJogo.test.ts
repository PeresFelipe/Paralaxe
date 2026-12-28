import { describe, expect, it } from 'vitest'
import { existeVersaoNova, extrairEntrada, podeRecuperar } from './atualizacaoDoJogo'

const pagina = (nome: string) => `<script type="module" crossorigin src="/assets/${nome}.js"></script>`
const responder = (html: string, status = 200) => (async () => new Response(html, { status })) as typeof fetch

describe('atualização do jogo', () => {
  it('reconhece o arquivo principal da página', () => {
    expect(extrairEntrada(pagina('index-Ab_1-x'))).toBe('/assets/index-Ab_1-x.js')
    expect(extrairEntrada('<html></html>')).toBeNull()
  })

  it('avisa somente quando o site publicou outro arquivo principal', async () => {
    expect(await existeVersaoNova('/assets/index-a.js', responder(pagina('index-b')))).toBe(true)
    expect(await existeVersaoNova('/assets/index-a.js', responder(pagina('index-a')))).toBe(false)
  })

  it('não avisa sem conexão, com erro do servidor ou em desenvolvimento', async () => {
    const semRede = (async () => { throw new TypeError('sem rede') }) as typeof fetch
    expect(await existeVersaoNova('/assets/index-a.js', semRede)).toBe(false)
    expect(await existeVersaoNova('/assets/index-a.js', responder(pagina('index-b'), 503))).toBe(false)
    expect(await existeVersaoNova(null, responder(pagina('index-b')))).toBe(false)
  })

  it('não recarrega em ciclo', () => {
    expect(podeRecuperar(null, 100_000)).toBe(true)
    expect(podeRecuperar('90000', 100_000)).toBe(false)
    expect(podeRecuperar('10000', 100_000)).toBe(true)
  })
})
