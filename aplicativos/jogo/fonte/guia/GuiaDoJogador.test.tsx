import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import GuiaDoJogador from './GuiaDoJogador'
import { obterDestinoPrincipalDoPasso, obterProximoPasso } from './proximoPasso'

const nova = criarPartidaLocal({ idDaPartida: 'guia', criadoEm: '2026-12-23T12:00:00.000Z', versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const trabalhou: PartidaLocal = { ...nova, profissoes: { ...nova.profissoes, mineracao: { ...nova.profissoes.mineracao, xp: 4 } } }
const abriuCartas: PartidaLocal = { ...trabalhou, cartas: { ...nova.cartas, pacotesDisponiveis: 0, idsDasCartasObtidas: ['carta'] } }
const comCloch = (quantidade: number): PartidaLocal => ({ ...abriuCartas, personagem: { ...nova.personagem, inventario: [{ idDaDefinicao: 'material.cloch', quantidade }] } })
const fabricou: PartidaLocal = { ...abriuCartas, jornada: { ...nova.jornada, idsDasReceitasFabricadas: ['receita.metalurgia.tratada-cloch'] } }
const venceu: PartidaLocal = { ...fabricou, combate: { ...nova.combate, loboDerrotado: true } }

describe('próximo passo', () => {
  it('conduz uma partida nova por quatro passos, na ordem', () => {
    expect([nova, trabalhou, abriuCartas, fabricou].map(partida => obterProximoPasso(partida)?.numero)).toEqual([1, 2, 3, 4])
  })
  it('mostra quanto material falta e troca de ofício quando ele já basta', () => {
    expect(obterProximoPasso(comCloch(1))).toMatchObject({ texto: expect.stringContaining('1 de 3'), destino: { profissao: 'mineracao' } })
    expect(obterProximoPasso(comCloch(3))).toMatchObject({ destino: { profissao: 'metalurgia' } })
  })
  it('segue a história depois do tutorial e se cala quando ela termina', () => {
    expect(obterProximoPasso(venceu)).toMatchObject({ id: 'brann', numero: null })
    const comContrato = { ...venceu, masmorra: { ...nova.masmorra, contratoAceito: true } }
    expect(obterDestinoPrincipalDoPasso(obterProximoPasso(comContrato)!)).toBe('aventura')
    expect(obterProximoPasso({ ...venceu, masmorra: { ...nova.masmorra, contratoConcluido: true } })).toBeNull()
  })
  it('não trata como iniciante quem já concluiu o contrato', () => {
    expect(obterProximoPasso({ ...nova, combate: { ...nova.combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, contratoConcluido: true } })).toBeNull()
  })
  it('não repete o passo das cartas para quem não tem pacote', () => {
    expect(obterProximoPasso({ ...trabalhou, cartas: { ...nova.cartas, pacotesDisponiveis: 0 } })?.id).toBe('fabricar')
  })
})

describe('faixa do guia', () => {
  const renderizar = (partida: PartidaLocal, noLugar: boolean) =>
    renderToStaticMarkup(<GuiaDoJogador passo={obterProximoPasso(partida)!} noLugar={noLugar} aoIr={() => {}} aoOcultar={() => {}} />)

  it('oferece um caminho e a opção de pular', () => {
    const html = renderizar(nova, false)
    expect(html).toContain('1 de 4')
    expect(html).toContain('Ir para a Mineração')
    expect(html).toContain('Pular tutorial')
  })
  it('vira instrução no lugar certo e some quando a tela já se explica', () => {
    expect(renderizar(nova, true)).not.toContain('Ir para a Mineração')
    expect(renderizar(nova, true)).toContain('Toque em um dos botões Coletar')
    expect(renderizar(venceu, true)).toBe('')
  })
})
