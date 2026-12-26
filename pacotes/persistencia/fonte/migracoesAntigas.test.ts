/** @file Quem jogou nas primeiras versões reabre o personagem inteiro: esquemas 1 a 6, gravados no formato da época. */
import { beforeEach, describe, expect, it } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { criarPartidaLocal, type DefinicaoDeClasseDoPersonagem, type DefinicaoDePresente, type PartidaLocal } from '@paralaxe/dominio'
import { criarRepositorioDePartidasIndexedDb } from './repositorioDePartidasIndexedDb'

const classeDoPersonagem: DefinicaoDeClasseDoPersonagem = {
  id: 'guerreiro', nome: 'Guerreiro', resumo: 'Teste.',
  atributos: { vitalidade: 7, mente: 2, vigor: 7, forca: 8, destreza: 4, inteligencia: 2, fe: 5 },
  equipamentosIniciais: { maoPrincipal: 'arma.guarnicao-espada', maoSecundaria: 'escudo.madeira' },
  idDaHabilidadeInicial: 'habilidade.golpe',
}
const presente: DefinicaoDePresente = { id: 'nenhum', nome: 'Nenhum', resumo: 'Sem presente.', concessoes: [] }
const INVENTARIO = [{ idDaDefinicao: 'material.cloch', quantidade: 37 }]

/** Personagem com progresso de verdade: perder qualquer parte dele aparece no teste. */
function criarPartida(): PartidaLocal {
  const nova = criarPartidaLocal({ idDaPartida: 'antiga', criadoEm: '2026-09-01T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Aedan', classeDoPersonagem, presente })
  return {
    ...nova,
    segundosDeJogo: 5400,
    personagem: { ...nova.personagem, nivel: 6, xp: 900, ouro: 345, pontosDeAtributoDisponiveis: 2, inventario: INVENTARIO },
    profissoes: { ...nova.profissoes, mineracao: { ...nova.profissoes.mineracao, nivel: 8, xp: 640 } },
  }
}
function tirar<T extends object>(objeto: T, ...campos: string[]) {
  return Object.fromEntries(Object.entries(objeto).filter(([campo]) => !campos.includes(campo)))
}
const DEPOIS_DO_SEIS = ['jornada', 'codice', 'desafios', 'cartas', 'grupo', 'legado', 'vigilia']

function criarAntiga(versao: number): Record<string, unknown> {
  const atual = criarPartida()
  const preferencias = tirar(atual.combate.preferencias, 'espacosDeConsumiveis')
  const combate = { ...atual.combate, loboDerrotado: true, preferencias }
  const semBanco = tirar(atual.personagem, 'banco', 'prestigio')
  const doPrimeiroFormato = { ...tirar(semBanco, 'itensDeEquipamento', 'proximaSequenciaDeEquipamento'), equipamento: classeDoPersonagem.equipamentosIniciais }
  const base = { ...tirar(atual, ...DEPOIS_DO_SEIS), versaoDoEsquemaDaPartida: versao, ocioso: { atividadeAtiva: null }, fabricacao: { receitaAtiva: null } }
  switch (versao) {
    case 6: return { ...base, personagem: semBanco, combate: { ...atual.combate, loboDerrotado: true } }
    case 5: return { ...base, personagem: semBanco, combate, masmorra: { ...tirar(atual.masmorra, 'contratoAceito'), contratoConcluido: true } }
    case 4: return { ...tirar(base, 'masmorra'), personagem: semBanco, combate }
    case 3: return { ...tirar(base, 'masmorra', 'combate'), personagem: semBanco }
    case 2: return { ...tirar(base, 'masmorra', 'combate', 'fabricacao'), personagem: doPrimeiroFormato }
    default: return { ...tirar(base, 'masmorra', 'combate', 'fabricacao', 'profissoes', 'ocioso'), personagem: doPrimeiroFormato }
  }
}

beforeEach(() => { Object.defineProperty(globalThis, 'indexedDB', { configurable: true, writable: true, value: new IDBFactory() }) })

describe('personagens das primeiras versões', () => {
  it.each([1, 2, 3, 4, 5, 6])('o esquema %i abre com nível, moedas, bolsa e equipamento, e pode ser salvo de novo', async versao => {
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(criarAntiga(versao) as unknown as PartidaLocal)
    const lida = (await repositorio.obter('antiga'))!
    expect(lida.versaoDoEsquemaDaPartida).toBe(19)
    expect(lida.segundosDeJogo).toBe(5400)
    expect(lida.personagem).toMatchObject({ nome: 'Aedan', idDaClasse: 'guerreiro', nivel: 6, xp: 900, ouro: 345, pontosDeAtributoDisponiveis: 2, inventario: INVENTARIO })
    const emUso = (idDaInstancia: string | null | undefined) => lida.personagem.itensDeEquipamento.find(item => item.idDaInstancia === idDaInstancia)?.idDaDefinicao
    expect(emUso(lida.personagem.equipamento.maoPrincipal)).toBe('arma.guarnicao-espada')
    expect(emUso(lida.personagem.equipamento.maoSecundaria)).toBe('escudo.madeira')
    expect(lida.personagem.banco).toEqual({ inventario: [], itensDeEquipamento: [] })
    // A abertura não regrava nada; o primeiro salvamento precisa aceitar o que ela montou.
    await repositorio.salvar(lida)
    expect(await repositorio.obter('antiga')).toEqual(lida)
  })

  it.each([2, 3, 4, 5, 6])('o esquema %i mantém o nível dos ofícios', async versao => {
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(criarAntiga(versao) as unknown as PartidaLocal)
    expect((await repositorio.obter('antiga'))!.profissoes.mineracao).toMatchObject({ nivel: 8, xp: 640 })
  })

  it('guarda a vitória contra o lobo e reconhece o contrato já concluído', async () => {
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(criarAntiga(5) as unknown as PartidaLocal)
    const { combate, masmorra } = (await repositorio.obter('antiga'))!
    expect(combate.loboDerrotado).toBe(true)
    expect(combate.preferencias.espacosDeConsumiveis).toHaveLength(2)
    expect(masmorra).toMatchObject({ contratoConcluido: true, contratoAceito: true })
  })

  it('recusa um esquema que não conhece sem tocar no que está guardado', async () => {
    const repositorio = criarRepositorioDePartidasIndexedDb()
    const doFuturo = { ...criarPartida(), versaoDoEsquemaDaPartida: 99 } as unknown as PartidaLocal
    await repositorio.salvar(doFuturo)
    await expect(repositorio.obter('antiga')).rejects.toThrow('não suportado: 99')
    await repositorio.salvar({ ...criarPartida(), idDaPartida: 'boa' })
    expect((await repositorio.listar()).map(({ idDaPartida }) => idDaPartida)).toEqual(['boa'])
    expect(repositorio.quantidadeIlegivel?.()).toBe(1)
  })
})

describe('restauração de cópias', () => {
  it('não grava nada quando há personagem repetido ou de outra versão do jogo', async () => {
    const repositorio = criarRepositorioDePartidasIndexedDb()
    const boa = criarPartida()
    await expect(repositorio.salvarVarias!([boa, boa])).rejects.toThrow('repetidos')
    await expect(repositorio.salvarVarias!([boa, { ...boa, idDaPartida: 'outra', versaoDoEsquemaDaPartida: 18 } as unknown as PartidaLocal])).rejects.toThrow('incompatível')
    await repositorio.salvarVarias!([])
    expect(await repositorio.listar()).toEqual([])
  })

  it('explica quando o navegador não permite guardar', async () => {
    Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: undefined })
    await expect(criarRepositorioDePartidasIndexedDb().salvar(criarPartida())).rejects.toThrow('não está disponível')
  })
})
