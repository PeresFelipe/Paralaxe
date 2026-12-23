import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/components/jogo'
import { obterCaminhoDoIconeDoJogo, type NomeDoIconeDoJogo } from '@/iconesDosRecursos'
import { efeitoPorIcone, obterAtrasoDoEfeito, obterEfeitoDoIcone } from './efeitosDosIcones'
import { calcularQuantidadeDeBrasas, criarParticulas } from './motorDeParticulas'
import { ALTURA_DO_MAPA, enquadrar, LARGURA_DO_MAPA, LUGARES_DO_MAPA, obterDadosDoLugar } from './mapa/lugaresDoMapa'
import MapaVivo from './mapa/MapaVivo'
import { obterCaminhoDaCena, type NomeDaCena } from './CenaEmPixel'

const partida = criarPartidaLocal({ idDaPartida: 'mapa', criadoEm: '2026-12-22T12:00:00.000Z', versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })

describe('ícones vivos', () => {
  it('dá um gesto a cada ícone que existe em disco', () => {
    for (const icone of Object.keys(efeitoPorIcone) as NomeDoIconeDoJogo[]) {
      const arquivo = obterCaminhoDoIconeDoJogo(icone).split('?')[0]
      expect(existsSync(fileURLToPath(new URL(`../../publico${arquivo}`, import.meta.url))), icone).toBe(true)
    }
  })
  it('recorta o brilho na silhueta da espada e do escudo, mas não em um peixe', () => {
    expect(renderToStaticMarkup(<IconeDoJogo icone="espada-longa" />)).toContain('mask-image')
    expect(renderToStaticMarkup(<IconeDoJogo icone="escudo-madeira" />)).toContain('mask-image')
    expect(renderToStaticMarkup(<IconeDoJogo icone="peixe" />)).not.toContain('mask-image')
  })
  it('herda o gesto do ofício ou do tipo de peça nos desenhos dos itens', () => {
    expect(obterEfeitoDoIcone('itens/material.scadan')).toBe('nadar')
    expect(obterEfeitoDoIcone('itens/material.neantog')).toBe('folha')
    expect(obterEfeitoDoIcone('crawl/arma.vigia-lanca')).toBe('lamina')
    expect(obterEfeitoDoIcone('itens/item.dun-liath.viga')).toBe('balancar')
  })
  it('mantém ícones decorativos ocultos e preserva o texto alternativo quando informado', () => {
    expect(renderToStaticMarkup(<IconeDoJogo icone="chave" />)).toMatch(/^<span[^>]*aria-hidden="true"/)
    expect(renderToStaticMarkup(<IconeDoJogo icone="chave" alt="Chave" />)).toMatch(/^<span(?![^>]*aria-hidden)[^>]*><img[^>]*alt="Chave"/)
  })
  it('usa defasagem estável', () => expect(obterAtrasoDoEfeito('espada')).toBe(obterAtrasoDoEfeito('espada')))
})

describe('cenas em pixel art', () => {
  it.each(['taverna', 'mercado', 'ferreiro', 'relicario', 'dun-liath', 'brann'] satisfies NomeDaCena[])('%s tem 1080 linhas, doze quadros e versão imóvel', (cena) => {
    const [gif, png] = [false, true].map(imovel => readFileSync(fileURLToPath(new URL(`../../publico${obterCaminhoDaCena(cena, imovel)}`, import.meta.url))))
    expect(gif!.readUInt16LE(8)).toBe(1080)
    expect(png!.readUInt32BE(20)).toBe(1080)
    expect(gif!.toString('latin1').split('\x21\xf9\x04')).toHaveLength(13)
  })
})

describe('partículas', () => {
  it('limita as brasas em telas pequenas e enormes', () => {
    expect(calcularQuantidadeDeBrasas(320, 568)).toBe(10)
    expect(calcularQuantidadeDeBrasas(5000, 3000)).toBe(30)
  })
  it('todo efeito nasce no ponto pedido e termina', () => {
    for (const tipo of ['toque', 'faisca', 'magia', 'corte', 'conquista'] as const) {
      const particulas = criarParticulas({ x: 12, y: 34, tipo })
      expect(particulas.length).toBeGreaterThan(0)
      expect(particulas.every(item => item.x === 12 && item.y === 34 && item.duracao > 0 && item.duracao < 2)).toBe(true)
    }
  })
})

describe('mapa vivo', () => {
  it.each(LUGARES_DO_MAPA)('mantém a câmera dentro do mapa em $nome', lugar => {
    const { x, y, zoom } = enquadrar(lugar)
    expect(zoom).toBeGreaterThan(1)
    expect(x - LARGURA_DO_MAPA / 2 / zoom).toBeGreaterThanOrEqual(-0.001)
    expect(x + LARGURA_DO_MAPA / 2 / zoom).toBeLessThanOrEqual(LARGURA_DO_MAPA + 0.001)
    expect(y - ALTURA_DO_MAPA / 2 / zoom).toBeGreaterThanOrEqual(-0.001)
    expect(y + ALTURA_DO_MAPA / 2 / zoom).toBeLessThanOrEqual(ALTURA_DO_MAPA + 0.001)
  })
  it('só usa imagens do mapa que existem em disco', () => {
    const html = renderToStaticMarkup(<MapaVivo partida={partida} aoVisitar={() => {}} />)
    const imagens = [...new Set([...html.matchAll(/href="([^"]+)"/g)].map(([, caminho]) => caminho))]
    expect(imagens.length).toBeGreaterThan(20)
    for (const imagem of imagens) expect(existsSync(fileURLToPath(new URL(`../../publico${imagem}`, import.meta.url))), imagem).toBe(true)
  })
  it('mostra dados reais da partida e um botão acessível por lugar', () => {
    const mina = LUGARES_DO_MAPA.find(lugar => lugar.id === 'mineracao')!
    expect(obterDadosDoLugar(mina, partida)).toEqual([
      { rotulo: 'Nível', valor: '1' }, { rotulo: 'Experiência', valor: '0 XP' }, { rotulo: 'Trabalho', valor: 'Livre' },
    ])
    const html = renderToStaticMarkup(<MapaVivo partida={partida} aoVisitar={() => {}} />)
    expect(html.match(/<button\b/g)).toHaveLength(LUGARES_DO_MAPA.length + 1)
  })
})
