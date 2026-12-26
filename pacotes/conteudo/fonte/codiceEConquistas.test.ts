import { describe, expect, it } from 'vitest'
import { atualizarCodiceEConquistas, ENTRADAS_DO_CODICE, obterDescobertasComprovadas } from './codiceEConquistas'
import { CONQUISTAS } from './conquistas'
import { criarPartidaLocal } from '@paralaxe/dominio'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from './criacaoDePersonagem'

function partidaInicial() {
  const classe = CLASSES_DE_PERSONAGEM.find((item) => item.id === 'errante')!
  const presente = PRESENTES_INICIAIS.find((item) => item.id === 'nenhum')!
  return criarPartidaLocal({ idDaPartida: 'codice-teste', criadoEm: '2026-10-29T12:00:00.000Z', versaoDoConteudo: 'test', nomeDoPersonagem: 'Teste', classeDoPersonagem: classe, presente })
}

describe('Códice e conquistas', () => {
  it('descobre a classe e equipamento inicial sem inferir fabricações não realizadas', () => {
    const partida = partidaInicial()
    const ids = obterDescobertasComprovadas(partida)
    expect(ids).toContain('classe.errante')
    expect(ids.some((id) => id.startsWith('equipamento.'))).toBe(true)
    expect(ids.some((id) => id.startsWith('receita.'))).toBe(false)
  })

  it('registra fabricação, progresso do Códice e conclusão de conquista de forma persistente', () => {
    const partida = partidaInicial()
    const comFabricacao = { ...partida, jornada: { meta: null, idsDasReceitasFabricadas: ['receita.metalurgia.tratada-cloch'] } }
    const atualizado = atualizarCodiceEConquistas(comFabricacao)
    expect(atualizado.codice.idsDescobertos).toContain('receita.receita.metalurgia.tratada-cloch')
    expect(atualizado.desafios.idsConcluidos).toContain('desafio.primeira-receita')
    expect(atualizarCodiceEConquistas(atualizado)).toBe(atualizado)
    expect(ENTRADAS_DO_CODICE.length).toBeGreaterThan(60)
    expect(CONQUISTAS.length).toBeGreaterThan(0)
  })

  it('paga cada conquista uma única vez, inclusive as concluídas antes de existir prêmio', () => {
    const partida = partidaInicial()
    const primeira = atualizarCodiceEConquistas({ ...partida, jornada: { meta: null, idsDasReceitasFabricadas: ['receita.metalurgia.tratada-cloch'] } })
    const moedas = CONQUISTAS.find(item => item.id === 'desafio.primeira-receita')!.moedas
    expect(primeira.personagem.ouro).toBe(partida.personagem.ouro + moedas)
    expect(primeira.desafios.idsPremiados).toEqual(['desafio.primeira-receita'])
    expect(atualizarCodiceEConquistas(primeira)).toBe(primeira)
    const antiga = { ...partida, desafios: { idsConcluidos: CONQUISTAS.map(item => item.id) } }
    const paga = atualizarCodiceEConquistas(antiga)
    expect(paga.personagem.ouro).toBe(partida.personagem.ouro + CONQUISTAS.reduce((soma, item) => soma + item.moedas, 0))
    expect(atualizarCodiceEConquistas(paga)).toBe(paga)
  })
})
