import { describe, expect, it } from 'vitest'
import { configurarEstiloDeCombate, criarPartidaLocal, renomearPersonagem } from '../indice'

const criadoEm = '2026-12-24T12:00:00.000Z'
const partida = criarPartidaLocal({ idDaPartida: 'p', criadoEm, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
  classeDoPersonagem: { id: 'errante', nome: 'Errante', resumo: 'Teste', idDaHabilidadeInicial: 'habilidade.abertura',
    atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
    equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca', peitoral: 'armadura.viagem-protecao' } },
  presente: { id: 'nenhum', nome: 'Nenhum', resumo: 'Teste', concessoes: [] } })

describe('preferências do jogador', () => {
  it('renomear muda só o nome e não conta como tempo jogado', () => {
    const renomeada = renomearPersonagem(partida, '  Brigid  ')
    expect(renomeada).toEqual({ ...partida, personagem: { ...partida.personagem, nome: 'Brigid' } })
    expect(renomeada.atualizadoEm).toBe(criadoEm)
    expect(() => renomearPersonagem(partida, '   ')).toThrow('nome')
    expect(() => renomearPersonagem(partida, 'a'.repeat(41))).toThrow('40')
  })
  it('guarda o estilo e o limite de Vida sem tocar nas comidas e poções', () => {
    const { preferencias } = configurarEstiloDeCombate(partida, 'agressivo', 30, criadoEm).combate
    expect(preferencias).toEqual({ ...partida.combate.preferencias, estilo: 'agressivo', porcentagemDoLimiarDeVidaDefensiva: 30 })
    for (const limite of [0, 101, Number.NaN]) expect(() => configurarEstiloDeCombate(partida, 'misto', limite, criadoEm)).toThrow('1%')
  })
})
