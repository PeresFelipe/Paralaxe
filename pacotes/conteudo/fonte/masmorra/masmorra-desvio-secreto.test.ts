import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, podeEntrarNaSala, type DefinicaoDeSalaDaMasmorra } from '@paralaxe/dominio'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '../personagem/criacaoDePersonagem'
import { DUN_LIATH_FACIL } from './masmorra'

describe('mapa fácil de Dún Liath — desvio da Estante Oculta', () => {
  const salas = new Map(DUN_LIATH_FACIL.salas.map((sala) => [sala.id, sala]))

  it('oferece escolha no Arsenal e mantém a rota direta para a Intendência', () => {
    const arsenal = salas.get('sala.arsenal')
    expect(arsenal?.idsDasProximasSalas).toContain('sala.registroDeDados')
    expect(arsenal?.idsDasProximasSalas).toContain('sala.estante-oculta')
  })

  it('concede a sala secreta pelo tipo existente e converge sem bloquear o chefe', () => {
    const secreta = salas.get('sala.estante-oculta')
    expect(secreta?.tipo).toBe('secreta')
    expect(secreta?.idsDasProximasSalas).toEqual(['sala.registroDeDados'])
    expect(salas.get('sala.registroDeDados')?.idsDasProximasSalas).toContain('sala.inferior-salao')
    expect(salas.get('sala.fairtheoir')?.idsDasProximasSalas).toEqual([])
  })

  it('mantém IDs únicos e todas as saídas apontam para salas definidas', () => {
    expect(salas.size).toBe(DUN_LIATH_FACIL.salas.length)
    for (const sala of DUN_LIATH_FACIL.salas) {
      for (const destino of sala.idsDasProximasSalas) expect(salas.has(destino)).toBe(true)
    }
  })
})

describe('Aposentos do Oficial', () => {
  const salas = new Map<string, DefinicaoDeSalaDaMasmorra>(DUN_LIATH_FACIL.salas.map(sala => [sala.id, sala]))
  const aposentos = salas.get('sala.aposentos-oficial')!
  const com = (...ids: string[]) => {
    const partida = criarPartidaLocal({ idDaPartida: 'chave', criadoEm: '2026-12-23T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
      classeDoPersonagem: CLASSES_DE_PERSONAGEM[0], presente: PRESENTES_INICIAIS.find(item => item.id === 'nenhum')! })
    return { ...partida, personagem: { ...partida.personagem, inventario: ids.map(idDaDefinicao => ({ idDaDefinicao, quantidade: 1 })) } }
  }

  it('abre com a Chave Enferrujada ou com o Lacre, e nunca é obrigatório', () => {
    expect(podeEntrarNaSala(com(), aposentos)).toBe(false)
    expect(podeEntrarNaSala(com('item.chave.enferrujada'), aposentos)).toBe(true)
    expect(podeEntrarNaSala(com('item.dun-liath.lacre-comandante'), aposentos)).toBe(true)
    expect(podeEntrarNaSala(com('item.chave.enferrujada'), salas.get('sala.secreta.lacre')!)).toBe(false)
    expect(salas.get('sala.administracao')?.idsDasProximasSalas).toEqual(['sala.tratado', 'sala.aposentos-oficial'])
    expect(aposentos.idsDasProximasSalas).toEqual(['sala.tratado'])
  })
})
