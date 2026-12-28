/** Protege a promessa das telas: saque em dobro, mais peças raras e nenhum prejuízo para quem não tem Ânimo. */
import { describe, expect, it } from 'vitest'
import {
  ANIMO_MAXIMO, concluirLutaNoCaminho, criarPartidaLocal, iniciarMasmorra, obterAnimo, resolverSalaDaMasmorra, sortearSaque, type PartidaLocal, type ResultadoDeCombate,
} from '@paralaxe/dominio'
import {
  CLASSES_DE_PERSONAGEM, DUN_LIATH_FACIL, PRESENTES_INICIAIS, SAQUES, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo,
  obterDefinicaoDeMasmorra, obterSaque,
} from '../indice'

const agora = '2026-12-25T12:00:00.000Z'
const base = criarPartidaLocal({ idDaPartida: 'animo', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const nova = { ...base, combate: { ...base.combate, loboDerrotado: true, vitoriasPorInimigo: Object.fromEntries(Object.keys(SAQUES).map(id => [id, 5])) } }
const animada: PartidaLocal = { ...nova, animo: { pontos: ANIMO_MAXIMO, segundos: 0 } }
const luta = (semente: number, desfecho: 'vitoria' | 'derrota' = 'vitoria') => ({ desfecho, semente, xpConcedido: 5, duracaoEmSegundos: 10, registro: [], itensConsumidos: [], jogador: { vida: 10, vidaMaxima: 10, mana: 1, manaMaxima: 1, folego: 1, folegoMaximo: 1 } }) as unknown as ResultadoDeCombate

describe('Ânimo nos caminhos', () => {
  it('dobra moedas e itens de toda criatura e não mexe na XP', () => {
    for (const id of Object.keys(SAQUES)) for (let semente = 0; semente < 60; semente++) {
      const [sem, com] = [nova, animada].map(partida => concluirLutaNoCaminho(partida, id, obterSaque(id), luta(semente), agora))
      const total = (fim: typeof sem) => fim!.itens.reduce((soma, item) => soma + item.quantidade, 0)
      const saiu = total(sem) > 0 || sem!.moedas > 0
      expect([total(com), com!.moedas, com!.xp], `${id} ${semente}`).toEqual([total(sem) * 2, sem!.moedas * 2, sem!.xp])
      expect(com!.usouAnimo).toBe(saiu)
      expect(obterAnimo(com!.partida).pontos).toBe(ANIMO_MAXIMO - Number(saiu))
      expect(sem!.usouAnimo).toBe(false)
      expect(new Set(com!.partida.personagem.itensDeEquipamento.map(peca => peca.idDaInstancia)).size).toBe(com!.partida.personagem.itensDeEquipamento.length)
    }
  })
  it('derrota não gasta', () => {
    const fim = concluirLutaNoCaminho(animada, 'inimigo.galinha', obterSaque('inimigo.galinha'), luta(1, 'derrota'), agora)
    expect([fim.usouAnimo, obterAnimo(fim.partida).pontos]).toEqual([false, ANIMO_MAXIMO])
  })
  it('oito de Ânimo duram de 8 a 40 vitórias, conforme a criatura', () => {
    for (const [id, saque] of Object.entries(SAQUES)) {
      const total = 4000
      const comSaque = Array.from({ length: total }, (_, i) => sortearSaque(saque, i * 7919)).filter(({ moedas, itens }) => moedas > 0 || itens.length > 0).length
      const vitorias = ANIMO_MAXIMO / (comSaque / total)
      expect(vitorias, id).toBeGreaterThanOrEqual(ANIMO_MAXIMO)
      expect(vitorias, id).toBeLessThan(40)
    }
  })
})

describe('Ânimo em Dún Liath', () => {
  const catalogo = { obterDefinicaoDeMasmorra, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate }
  const pronta = (partida: PartidaLocal): PartidaLocal => ({ ...partida, masmorra: { ...partida.masmorra, contratoAceito: true } })
  /** Peça garantida do Arsenal, com a expedição já na porta. */
  const raras = (partida: PartidaLocal) => {
    let contagem = 0
    for (let semente = 0; semente < 2000; semente++) {
      const iniciada = iniciarMasmorra(pronta(partida), DUN_LIATH_FACIL, semente * 7919, agora)
      const noArsenal = { ...iniciada, masmorra: { ...iniciada.masmorra, expedicaoAtiva: { ...iniciada.masmorra.expedicaoAtiva!, idDaSalaAtual: 'sala.arsenal' } } }
      const { partida: depois } = resolverSalaDaMasmorra(noArsenal, DUN_LIATH_FACIL, catalogo, agora)
      contagem += depois.masmorra.expedicaoAtiva!.equipamentosDaExpedicao.filter(peca => peca.raridade === 'raro').length
    }
    return contagem / 2000
  }
  it('leva até quatro e soma 5% de chance de peça rara por Ânimo', () => {
    const iniciada = iniciarMasmorra(pronta(animada), DUN_LIATH_FACIL, 1, agora)
    expect(iniciada.masmorra.expedicaoAtiva!.animoUsado).toBe(4)
    expect(obterAnimo(iniciada).pontos).toBe(ANIMO_MAXIMO - 4)
    expect(iniciarMasmorra(pronta(nova), DUN_LIATH_FACIL, 1, agora).masmorra.expedicaoAtiva).not.toHaveProperty('animoUsado')
    expect(raras(nova)).toBe(0)
    expect(raras(animada)).toBeGreaterThan(0.17)
    expect(raras(animada)).toBeLessThan(0.23)
  })
})
