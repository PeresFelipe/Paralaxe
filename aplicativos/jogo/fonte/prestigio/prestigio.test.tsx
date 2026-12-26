import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, NOS_DE_PRESTIGIO, type PartidaLocal } from '@paralaxe/dominio'
import ArvoreDePrestigio from './ArvoreDePrestigio'
import { CENTRO, ICONES_DOS_NOS, montarLinhas, POSICOES_DOS_NOS } from './desenhoDaArvore'

const base = criarPartidaLocal({ idDaPartida: 'arvore', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const comOficios = { ...base, profissoes: Object.fromEntries(Object.entries(base.profissoes).map(([id, progresso]) => [id, { ...progresso, prestigio: 1 }])) as PartidaLocal['profissoes'] }
const com = (nivel: 0 | 1 | 2 | 3, pontos: number, idsDosNosDesbloqueados: string[]): PartidaLocal => ({ ...comOficios, personagem: { ...base.personagem, prestigio: { nivel, pontos, idsDosNosDesbloqueados } } })
const desenhar = (partida: PartidaLocal) => renderToStaticMarkup(<ArvoreDePrestigio partida={partida} ocupado={false} destacar aoDesbloquear={async () => true} aoRefazer={async () => true} />)

describe('árvore de Prestígio', () => {
  it('dá a cada nó um lugar próprio, longe dos outros para o dedo, e um ícone diferente', () => {
    // Menor desenho previsto: celular de 360 de largura, com a proporção 5 por 7.
    const largura = 310, altura = largura * 7 / 5
    const pontos = [CENTRO, ...NOS_DE_PRESTIGIO.map(({ id }) => POSICOES_DOS_NOS[id]!)]
    pontos.forEach((a, i) => pontos.slice(i + 1).forEach((b, j) => {
      expect(Math.hypot((a.x - b.x) / 100 * largura, (a.y - b.y) / 100 * altura), `${i} e ${i + 1 + j}`).toBeGreaterThanOrEqual(44)
    }))
    for (const { x } of pontos) expect(Math.min(x, 100 - x) / 100 * largura).toBeGreaterThanOrEqual(21)
    expect(new Set(NOS_DE_PRESTIGIO.map(({ id }) => ICONES_DOS_NOS[id.replace('prestigio.', '')])).size).toBe(NOS_DE_PRESTIGIO.length)
  })
  it('liga todos os nós e acende só o caminho feito', () => {
    const chegadas = new Set(montarLinhas([]).map(({ ate }) => ate))
    for (const { id } of NOS_DE_PRESTIGIO) expect(chegadas.has(POSICOES_DOS_NOS[id]!), id).toBe(true)
    expect(montarLinhas([]).some(({ acesa }) => acesa)).toBe(false)
    expect(montarLinhas(['prestigio.corpo.constituicao']).filter(({ acesa }) => acesa)).toHaveLength(1)
  })
  it('explica o bloqueio, oferece o desbloqueio e só então o refazer', () => {
    expect(desenhar(com(0, 0, []))).toContain('A árvore abre no Prestígio I.')
    const aberta = desenhar(com(1, 5, []))
    expect(aberta).toContain('Desbloquear por 1 ponto')
    expect(aberta).not.toContain('Refazer a árvore')
    expect(desenhar(com(1, 4, ['prestigio.corpo.constituicao']))).toContain('Refazer a árvore')
  })
})
