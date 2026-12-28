import { describe, expect, it } from 'vitest'
import { concederPacotesPorMarcos } from './marcosDePacote'
import { criarPartidaLocal, type PartidaLocal } from '../personagem/personagem'

const nova = criarPartidaLocal({
  idDaPartida: 'marcos', criadoEm: '2026-12-25T00:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Ailith',
  classeDoPersonagem: { id: 'errante', nome: 'Errante', resumo: 'Equilibrado.', atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
    equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca', peitoral: 'armadura.viagem-protecao' }, idDaHabilidadeInicial: 'habilidade.abertura' },
  presente: { id: 'moeda-bolsaDeMoedas', nome: 'Bolsa de Moedas', resumo: 'Vantagem econômica inicial.', concessoes: [{ tipo: 'ouro', quantidadeTotal: 60 }] },
})
const comNivel = (partida: PartidaLocal, nivel: number): PartidaLocal => ({ ...partida, profissoes: { ...partida.profissoes, mineracao: { ...partida.profissoes.mineracao, nivel } } })
const ganhos = (partida: PartidaLocal) => concederPacotesPorMarcos(partida).cartas.pacotesDisponiveis - partida.cartas.pacotesDisponiveis

describe('pacotes por marcos', () => {
  it('paga cada dez níveis de ofício uma vez, mesmo em saltos ou em partidas antigas', () => {
    expect(concederPacotesPorMarcos(comNivel(nova, 9)).cartas).toBe(nova.cartas)
    const salto = concederPacotesPorMarcos(comNivel(nova, 30))
    expect(salto.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10', 'mineracao:20', 'mineracao:30'])
    expect(salto.cartas.pacotesDisponiveis).toBe(nova.cartas.pacotesDisponiveis + 3)
    expect(concederPacotesPorMarcos(salto)).toBe(salto)
    expect(ganhos(comNivel(salto, 1))).toBe(0)
  })
  it('para no nível 80, sem tirar de quem já recebeu o do 90', () => {
    expect(ganhos(comNivel(nova, 99))).toBe(8)
    const antiga = { ...nova, cartas: { ...nova.cartas, marcosDePacoteConcedidos: ['mineracao:90'] } }
    expect(concederPacotesPorMarcos(comNivel(antiga, 90)).cartas.marcosDePacoteConcedidos).toContain('mineracao:90')
  })
  it('paga a primeira vitória sobre cada chefe, inclusive o lobo de partidas antigas', () => {
    expect(ganhos({ ...nova, combate: { ...nova.combate, vitoriasPorInimigo: { 'inimigo.galinha': 30 } } })).toBe(0)
    expect(ganhos({ ...nova, combate: { ...nova.combate, loboDerrotado: true } })).toBe(1)
    const chefes = concederPacotesPorMarcos({ ...nova, combate: { ...nova.combate, vitoriasPorInimigo: { 'inimigo.rei-gosma': 2, 'inimigo.dragao': 1 } } })
    expect(chefes.cartas.marcosDePacoteConcedidos).toEqual(['chefe:inimigo.dragao', 'chefe:inimigo.rei-gosma'])
    expect(ganhos({ ...chefes, combate: { ...chefes.combate, vitoriasPorInimigo: { 'inimigo.rei-gosma': 9, 'inimigo.dragao': 9 } } })).toBe(0)
  })
  it('paga cada dificuldade de Dún Liath uma vez', () => {
    expect(ganhos({ ...nova, masmorra: { ...nova.masmorra, dunLiathFacilConquistado: true } })).toBe(1)
    expect(ganhos({ ...nova, masmorra: { ...nova.masmorra, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil', 'normal', 'dificil', 'impossivel'] } })).toBe(4)
  })
})
