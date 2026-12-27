import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, obterDefinicaoDeAtividadeOciosa } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarAtividadeOciosa, type PartidaLocal } from '@paralaxe/dominio'
import { prepararCuras } from '@/funcionalidades/aventura/suprimentos/suprimentos'
import GuiaDoJogador from './GuiaDoJogador'
import { obterAbasDoIniciante, obterDestinoPrincipalDoPasso, obterProximoPasso } from './proximoPasso'

const nova = criarPartidaLocal({ idDaPartida: 'guia', criadoEm: '2026-12-23T12:00:00.000Z', versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const trabalhou: PartidaLocal = { ...nova, profissoes: { ...nova.profissoes, mineracao: { ...nova.profissoes.mineracao, xp: 4 } } }
const abriuCartas: PartidaLocal = { ...trabalhou, cartas: { ...nova.cartas, pacotesDisponiveis: 0, idsDasCartasObtidas: ['carta'], cartasEquipadasPorProfissao: { mineracao: 'carta' } } }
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
  it('segue a história depois do tutorial', () => {
    expect(obterProximoPasso(venceu)).toMatchObject({ id: 'brann', numero: null })
    expect(obterDestinoPrincipalDoPasso(obterProximoPasso(venceu)!)).toBe('cidade')
  })
  it('não trata como iniciante quem já concluiu o contrato', () => {
    expect(obterProximoPasso({ ...nova, combate: { ...nova.combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, contratoConcluido: true } })?.numero).toBeNull()
  })
  it('pede para equipar enquanto nenhuma carta está em uso, e não prende quem já fabricou', () => {
    const semEquipar: PartidaLocal = { ...abriuCartas, cartas: { ...abriuCartas.cartas, cartasEquipadasPorProfissao: {} } }
    expect(obterProximoPasso(semEquipar)).toMatchObject({ id: 'equipar-carta', numero: 2, alvo: 'equipar-carta' })
    expect(obterProximoPasso({ ...semEquipar, jornada: fabricou.jornada })?.id).toBe('lutar')
  })
  it('não repete o passo das cartas para quem não tem pacote', () => {
    expect(obterProximoPasso({ ...trabalhou, cartas: { ...nova.cartas, pacotesDisponiveis: 0 } })?.id).toBe('fabricar')
  })
})

describe('abas de quem está começando', () => {
  it('traz a aba de cada passo e abre o menu inteiro no fim', () => {
    expect([nova, trabalhou, abriuCartas, fabricou, venceu].map(partida => obterAbasDoIniciante(partida).length)).toEqual([2, 3, 3, 4, 5])
  })
  it('sempre inclui a aba para onde o passo manda', () => {
    for (const partida of [nova, trabalhou, abriuCartas, comCloch(3), fabricou, venceu]) {
      expect(obterAbasDoIniciante(partida)).toContain(obterDestinoPrincipalDoPasso(obterProximoPasso(partida)!))
    }
  })
  it('não prende quem deixou o tutorial de lado e só trabalhou', () => {
    expect(obterAbasDoIniciante({ ...nova, profissoes: { ...nova.profissoes, pesca: { ...nova.profissoes.pesca, nivel: 10 } } })).toHaveLength(5)
  })
})

describe('preparação para Dún Liath', () => {
  const CURA = 'item.consumivel.campo-preparacao'
  const comContrato = (ouro: number, curas: number): PartidaLocal => ({ ...venceu, masmorra: { ...nova.masmorra, contratoAceito: true },
    personagem: { ...nova.personagem, ouro, inventario: curas ? [{ idDaDefinicao: CURA, quantidade: curas }] : [] } })
  const idDe = (partida: PartidaLocal) => obterProximoPasso(partida)?.id
  const pronta = (partida: PartidaLocal) => prepararCuras(partida, nova.criadoEm)

  it('pede para preparar a poção solta, comprar o que falta e só então entrar', () => {
    expect(idDe(comContrato(80, 2))).toBe('preparar-curas')
    expect(idDe(pronta(comContrato(80, 2)))).toBe('comprar-curas')
    expect(idDe(pronta(comContrato(80, 4)))).toBe('dun-liath')
  })
  it('não prende quem está sem moedas', () => {
    expect(idDe(pronta(comContrato(0, 2)))).toBe('dun-liath')
    expect(idDe(comContrato(0, 0))).toBe('cozinhar-curas')
  })
  it('lembra da peça melhor que ficou na bolsa', () => {
    const base = pronta(comContrato(0, 4))
    const luvas = { idDaInstancia: 'luvas', idDaDefinicao: 'armadura.simples-luvas', nivelDeReforco: 0 as const }
    expect(idDe({ ...base, personagem: { ...base.personagem, itensDeEquipamento: [...base.personagem.itensDeEquipamento, luvas] } })).toBe('equipar')
  })
})

describe('metas depois do contrato', () => {
  const concluiu: PartidaLocal = { ...venceu, masmorra: { ...nova.masmorra, contratoConcluido: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil'] } }
  const comObra: PartidaLocal = { ...concluiu, legado: { ...nova.legado, distritos: { ...nova.legado.distritos, praca: 1 } } }
  const noNivel = (nivel: number): PartidaLocal => ({ ...comObra, personagem: { ...nova.personagem, nivel } })

  it('leva à cidade e depois à próxima dificuldade', () => {
    expect(obterProximoPasso(concluiu)?.id).toBe('reconstruir')
    expect(obterProximoPasso(noNivel(4))).toMatchObject({ id: 'nivel-normal', longa: true, texto: expect.stringContaining('você está no 4') })
    expect(obterProximoPasso(noNivel(10))?.id).toBe('vencer-normal')
  })
  it('alterna as duas masmorras pela ordem do nível sugerido', () => {
    const venceuNormal = (nivel: number): PartidaLocal => ({ ...noNivel(nivel), masmorra: { ...comObra.masmorra, dificuldadesConcluidas: ['facil', 'normal'] } })
    expect(obterProximoPasso(venceuNormal(12))?.id).toBe('nivel-cill-bhaite-facil')
    expect(obterProximoPasso(venceuNormal(18))).toMatchObject({ titulo: 'Explore Cill Bháite', destino: { tipo: 'masmorra', lugar: 'cill-bhaite' } })
  })
  it('aponta o Prestígio quando um ofício chega ao fim e se cala depois dele', () => {
    const comMineracao = (nivel: number, prestigio: 0 | 1): PartidaLocal => ({ ...comObra, profissoes: { ...nova.profissoes, mineracao: { nivel, xp: 0, prestigio } },
      masmorra: { ...comObra.masmorra, dificuldadesConcluidas: ['facil', 'normal', 'dificil', 'impossivel'], dificuldadesDoMosteiro: ['facil', 'normal', 'dificil', 'impossivel'] } })
    expect(obterProximoPasso(comMineracao(40, 0))?.id).toBe('oficio-maximo')
    expect(obterProximoPasso(comMineracao(99, 0))?.id).toBe('prestigio')
    expect(obterProximoPasso(comMineracao(1, 1))).toBeNull()
  })
})

describe('alvo do passo', () => {
  it('aponta para o botão certo e para de apontar quando basta esperar', () => {
    expect([nova, trabalhou, abriuCartas, comCloch(3), fabricou].map(partida => obterProximoPasso(partida)?.alvo)).toEqual(['cloch', 'pacote', 'cloch', 'tratada', 'luta'])
    const minerando = iniciarAtividadeOciosa(abriuCartas, obterDefinicaoDeAtividadeOciosa('coletar.mineracao.cloch')!, nova.criadoEm)
    expect(obterProximoPasso(minerando)?.alvo).toBeUndefined()
  })
})

describe('cartão do guia', () => {
  const renderizar = (partida: PartidaLocal, noLugar: boolean) =>
    renderToStaticMarkup(<GuiaDoJogador passo={obterProximoPasso(partida)!} noLugar={noLugar} destacado aoIr={() => {}} aoOcultar={() => {}} />)

  it('oferece um caminho e a opção de pular', () => {
    const html = renderizar(nova, false)
    expect(html).toContain('1 de 4')
    expect(html).toContain('Ir para a Mineração')
    expect(html).toContain('Pular tutorial')
  })
  it('vira instrução no lugar certo e some quando a tela já se explica', () => {
    expect(renderizar(nova, true)).not.toContain('Ir para a Mineração')
    expect(renderizar(nova, true)).toContain('Toque em Minerar na linha da Cloch')
    expect(renderizar(venceu, true)).toBe('')
  })
})
