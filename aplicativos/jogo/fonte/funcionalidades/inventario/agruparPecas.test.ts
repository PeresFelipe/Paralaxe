import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { alternarTrava, criarPartidaLocal, type InstanciaDeEquipamento } from '@paralaxe/dominio'
import { agruparPecas } from './agruparPecas'

const nova = criarPartidaLocal({ idDaPartida: 'grupos', criadoEm: '2026-12-27T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const peca = (numero: number, extra: Partial<InstanciaDeEquipamento> = {}): InstanciaDeEquipamento => ({ idDaInstancia: `eq-${numero}`, idDaDefinicao: 'arma.viagem-lanca', nivelDeReforco: 0, ...extra })
const comPecas = (itensDeEquipamento: InstanciaDeEquipamento[]) => ({ ...nova, personagem: { ...nova.personagem, itensDeEquipamento } })
const contar = (partida: typeof nova) => agruparPecas(partida, partida.personagem.itensDeEquipamento).map(({ peca: { idDaInstancia }, quantidade }) => [idDaInstancia, quantidade])

describe('peças iguais', () => {
  it('ficam juntas, inclusive a comum sem raridade anotada e os mesmos afixos em outra ordem', () => {
    expect(contar(comPecas([peca(91), peca(92, { raridade: 'comum' }), peca(93, { raridade: 'raro', idsDosAfixos: ['afixo.fe-1', 'afixo.vigor-1'] }), peca(94, { raridade: 'raro', idsDosAfixos: ['afixo.vigor-1', 'afixo.fe-1'] })])))
      .toEqual([['eq-91', 2], ['eq-93', 2]])
  })
  it('reforço, raridade, afixo e trava separam', () => {
    const partida = comPecas([peca(91), peca(92), peca(93, { nivelDeReforco: 1 }), peca(94, { raridade: 'raro' }), peca(95, { raridade: 'raro', idsDosAfixos: ['afixo.fe-1'] })])
    expect(contar(partida)).toHaveLength(4)
    expect(contar(alternarTrava(partida, 'eq-92', '2026-12-27T12:00:00.000Z'))).toHaveLength(5)
  })
  it('o grupo é o mesmo depois que a primeira peça sai', () => {
    const chaves = [comPecas([peca(91), peca(92)]), comPecas([peca(92)])].map(partida => agruparPecas(partida, partida.personagem.itensDeEquipamento)[0]?.chave)
    expect(chaves[0]).toBe(chaves[1])
  })
})
