import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, simularCombateComContinuidade, type EntradaDoRegistroDeCombate, type ResultadoDeCombate } from '@paralaxe/dominio'
import { catalogoDeCombate } from '@/funcionalidades/aventura/duelo/combateDaEstrada'
import { BRILHO_DA_TECNICA, lerAcontecimento, obterTecnicaEmUso } from './acontecimentos'
import { lerMomentoDaLuta } from '@/funcionalidades/aventura/masmorra/luta/reproducaoDaLuta'
import { HEROIS } from '@/funcionalidades/aventura/duelo/lutadores'

const estado = (vida: number) => ({ vida, mana: 10, folego: 10, vidaDoInimigo: 30 })
const linha = (parcial: Partial<EntradaDoRegistroDeCombate>): EntradaDoRegistroDeCombate => ({
  instanteEmSegundos: 1, agente: 'jogador', tipo: 'basico', mensagem: '', estado: estado(100), ...parcial,
})

describe('acontecimentos do duelo', () => {
  it('mostra o golpe do herói com o dano do registro e destaca o crítico', () => {
    expect(lerAcontecimento(linha({ dano: 7, critico: true, mensagem: 'Corte causa 7.' }), 100)).toEqual([
      { tipo: 'golpe', de: 'heroi', acertou: true, forte: true }, { tipo: 'texto', em: 'inimigo', texto: '−7!', tom: 'critico' },
    ])
  })
  it('mostra erro, esquiva, aviso e guarda perfeita', () => {
    expect(lerAcontecimento(linha({ mensagem: 'Corte erra.' }), 100)[1]).toMatchObject({ em: 'inimigo', texto: 'Errou' })
    expect(lerAcontecimento(linha({ agente: 'inimigo', mensagem: 'O lobo erra.' }), 100)[1]).toMatchObject({ em: 'heroi', texto: 'Esquivou' })
    expect(lerAcontecimento(linha({ agente: 'inimigo', tipo: 'avisoDeAtaque' }), 100)).toEqual([{ tipo: 'aviso' }])
    expect(lerAcontecimento(linha({ tipo: 'guarda', mensagem: 'Guarda perfeita! Lobo fica exposto.' }), 100)).toMatchObject([{ perfeita: true }, { texto: 'Perfeita!' }])
  })
  it('mostra quanto uma cura devolveu', () => {
    expect(lerAcontecimento(linha({ tipo: 'consumivel', estado: estado(60) }), 45)).toContainEqual({ tipo: 'texto', em: 'heroi', texto: '+15', tom: 'cura' })
  })
  it('acende cada técnica usada e a apaga depois', () => {
    for (const classeDoPersonagem of CLASSES_DE_PERSONAGEM) {
      const classe = classeDoPersonagem.id
      expect(HEROIS[classe]).toBeDefined()
      const partida = criarPartidaLocal({ idDaPartida: 'teste', criadoEm: '2026-12-24T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem, presente: PRESENTES_INICIAIS[0]! })
      const tecnicas = partida.personagem.espacosDeHabilidadesAtivas.flatMap(id => (id && catalogoDeCombate.obterDefinicaoDeHabilidade(id)) || [])
      const resultado: ResultadoDeCombate = simularCombateComContinuidade(partida, catalogoDeCombate, 'inimigo.estrada-lobo', 7, 180)
      const usada = resultado.registro.find(e => e.agente === 'jogador' && tecnicas.some(t => e.mensagem.startsWith(`${t.nome} `)))
      // O Acólito guarda a cura: ele pode vencer sem usá-la.
      if (classe === 'acolito' && !usada) continue
      expect(usada, classe).toBeDefined()
      expect(obterTecnicaEmUso(resultado, usada!.instanteEmSegundos, tecnicas), classe).not.toBeNull()
      expect(obterTecnicaEmUso({ ...resultado, registro: [usada!] }, usada!.instanteEmSegundos + BRILHO_DA_TECNICA + 0.1, tecnicas)).toBeNull()
    }
  })
  it('mostra o último golpe mesmo quando a duração arredondada fica antes dele', () => {
    const resultado = { duracaoEmSegundos: 5.333, registro: [
      linha({ instanteEmSegundos: 2, dano: 45 }),
      linha({ instanteEmSegundos: 16 / 3, dano: 30, estado: { ...estado(100), vidaDoInimigo: 0 } }),
    ] } as unknown as ResultadoDeCombate
    const iniciais = { vida: 100, vidaMaxima: 100, mana: 10, manaMaxima: 10, folego: 10, folegoMaximo: 10 }
    expect(lerMomentoDaLuta(resultado, 5.333, iniciais).vidaDoInimigo).toBe(0)
    expect(lerMomentoDaLuta(resultado, 5, iniciais).vidaDoInimigo).toBe(30)
  })
})
