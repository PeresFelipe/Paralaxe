import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, obterDiaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { ATIVIDADES_DA_VIDA_REAL, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { lerNivelDoDestino, preverNivelDoDestino, sugerirDestino } from './nivelDoDestino'
import TelaDaVidaReal from './TelaDaVidaReal'

const partida = criarPartidaLocal({ idDaPartida: 'vida', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const mostrar = (atual: PartidaLocal) => renderToStaticMarkup(<TelaDaVidaReal partida={atual} aoPersistir={async () => atual} aoVoltar={() => undefined} />)

describe('tela da Vida Real', () => {
  it('oferece todas as atividades e o sono', () => {
    const html = mostrar(partida)
    for (const { nome } of ATIVIDADES_DA_VIDA_REAL) expect(html).toContain(nome)
    expect(html).toContain('Dormi bem')
    expect(html).toContain('0 de 40 min hoje')
  })
  it('com o dia completo, não oferece o que não pode pagar', () => {
    const html = mostrar({ ...partida, vidaReal: { dia: obterDiaLocal(new Date()), minutos: 40, animoRecebido: true } })
    expect(html).toContain('renova à meia-noite')
    expect(html).not.toContain('Caminhada')
    expect(html).not.toContain('>Dormi bem<')
  })
})

describe('nível de quem ganha', () => {
  const caminhada = ATIVIDADES_DA_VIDA_REAL.find(({ id }) => id === 'caminhada')!
  it('mostra o nível que a pessoa vai alcançar sem mexer na partida', () => {
    const antes = structuredClone(partida)
    for (const destino of ['heroi', 'pesca'] as const) {
      expect(lerNivelDoDestino(partida, destino)).toMatchObject({ nivel: 1, xp: 0 })
      const depois = preverNivelDoDestino(partida, destino, 40, '2026-12-25')
      expect(depois.nivel).toBeGreaterThan(1)
      expect(depois.xp).toBeLessThan(depois.xpParaSubir!)
    }
    expect(partida).toEqual(antes)
  })
  it('no nível máximo não há próximo', () => {
    const mestre = { ...partida, profissoes: { ...partida.profissoes, pesca: { nivel: 99, xp: 0, prestigio: 0 } } }
    expect(lerNivelDoDestino(mestre, 'pesca').xpParaSubir).toBeNull()
  })
  it('sugere o ofício em que a pessoa já trabalha, se a atividade permitir', () => {
    const trabalhando = (id: string) => ({ ...partida, ocioso: { ...partida.ocioso, atividadeAtiva: { idDaDefinicaoDaAtividade: id } } }) as PartidaLocal
    expect(sugerirDestino(partida, caminhada)).toBe('lenhador')
    expect(sugerirDestino(trabalhando('coletar.pesca.breac'), caminhada)).toBe('pesca')
    expect(sugerirDestino(trabalhando('coletar.mineracao.cloch'), caminhada)).toBe('lenhador')
  })
})
