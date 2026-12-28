/** Protege o catálogo de cartas: escolhas de verdade em cada espaço, pacotes suficientes e efeitos ligados à luta e aos caminhos. */
import { describe, expect, it } from 'vitest'
import {
  CHEFES_QUE_DAO_PACOTE, DIFICULDADES_DE_DUN_LIATH, NIVEIS_QUE_DAO_PACOTE, ESPACOS_DAS_CARTAS, IDS_DAS_PROFISSOES, abrirPacoteDeCartas, colecaoEstaNoMaximo, concluirLutaNoCaminho, criarPartidaLocal, derivarEstatisticasDeCombateDoJogador, equiparCarta,
  obterBonusNosCaminhos, obterCopiasDaCarta, simularCombate, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  CAMINHOS, CARTAS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, obterDefinicaoDeCarta, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterSaque,
} from '../indice'

const agora = '2026-12-24T12:00:00.000Z'
const catalogo = { obterDefinicaoDeCarta, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate }
const nova = criarPartidaLocal({ idDaPartida: 'cartas', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const usando = (nome: string, copias = 7) => {
  const { id, espaco } = CARTAS.find(carta => carta.nome === nome)!
  return equiparCarta({ ...nova, cartas: { ...nova.cartas, idsDasCartasObtidas: [id], copiasPorCarta: { [id]: copias } } }, espaco, id, CARTAS, agora)
}
const corpo = (partida: PartidaLocal) => derivarEstatisticasDeCombateDoJogador(partida, catalogo)

describe('catálogo de cartas', () => {
  it('tem nomes únicos e, em cada espaço, nenhum efeito repetido', () => {
    for (const lista of [CARTAS.map(({ id }) => id), CARTAS.map(({ nome }) => nome)]) expect(new Set(lista).size).toBe(CARTAS.length)
    for (const espaco of ESPACOS_DAS_CARTAS) {
      const tipos = CARTAS.filter(carta => carta.espaco === espaco).map(({ efeito }) => efeito.tipo)
      expect(tipos).toHaveLength(espaco === 'combate' ? 6 : 3)
      expect(new Set(tipos).size).toBe(tipos.length)
    }
  })
  it('cada nível melhora a carta e nenhuma passa de 25%', () => {
    for (const { id, efeito: { valores } } of CARTAS) {
      expect([...valores].sort((a, b) => a - b), id).toEqual(valores)
      expect(new Set(valores).size, id).toBe(4)
      expect(valores[3], id).toBeLessThanOrEqual(25)
    }
  })
  it('mantém os IDs de quem já tinha as 21 cartas', () => {
    for (const oficio of IDS_DAS_PROFISSOES) expect(obterDefinicaoDeCarta(`carta.${oficio}.ritmo-e-maestria`)?.espaco).toBe(oficio)
  })
  it('ofícios, chefes e Dún Liath somam 65 pacotes, e os chefes são os dos caminhos', () => {
    expect([...CHEFES_QUE_DAO_PACOTE]).toEqual(CAMINHOS.map(({ idDoChefe }) => idDoChefe))
    expect(1 + IDS_DAS_PROFISSOES.length * NIVEIS_QUE_DAO_PACOTE.length + CHEFES_QUE_DAO_PACOTE.length + DIFICULDADES_DE_DUN_LIATH.length).toBe(65)
  })
  it('64 pacotes levam todas as cartas ao máximo, sem sobrar quase nada', () => {
    for (let semente = 1; semente <= 20; semente += 1) {
      let partida: PartidaLocal = { ...nova, cartas: { ...nova.cartas, pacotesDisponiveis: 64 } }
      while (!colecaoEstaNoMaximo(partida, CARTAS)) partida = abrirPacoteDeCartas(partida, CARTAS, semente * 1000 + partida.cartas.pacotesDisponiveis, agora).partida
      expect(partida.cartas.pacotesDisponiveis).toBe(1)
      for (const { id } of CARTAS) expect(obterCopiasDaCarta(partida, id)).toBe(7)
    }
  })
})

describe('cartas de luta', () => {
  it('mudam os números do personagem', () => {
    expect(corpo(usando('Pele de Carvalho')).vidaMaxima).toBe(Math.round(corpo(nova).vidaMaxima * 1.12))
    expect(corpo(usando('Golpe Firme')).multiplicadorDeDano).toBeCloseTo(1.1)
    expect(corpo(usando('Pé Firme')).multiplicadorDeDanoRecebido).toBeCloseTo(0.93)
    expect(corpo(usando('Olho do Falcão')).chanceDeCritico - corpo(nova).chanceDeCritico).toBeCloseTo(0.1)
    expect(corpo(usando('Veio Farto'))).toEqual(corpo(nova))
  })
  it('valem dentro da luta', () => {
    const somar = (partida: PartidaLocal, agente: string) => Array.from({ length: 30 }, (_, semente) => simularCombate(partida, catalogo, 'inimigo.estrada-lobo', semente + 1).registro)
      .flat().filter(entrada => entrada.agente === agente && entrada.dano && !entrada.critico).map(entrada => entrada.dano!)
    const media = (valores: number[]) => valores.reduce((soma, valor) => soma + valor, 0) / valores.length
    expect(media(somar(usando('Golpe Firme'), 'jogador')) / media(somar(nova, 'jogador'))).toBeGreaterThan(1.05)
    expect(media(somar(usando('Pé Firme'), 'inimigo'))).toBeLessThanOrEqual(media(somar(nova, 'inimigo')))
  })
  it('Faro de Caçador e Lição da Estrada valem nos caminhos, com a conta exata', () => {
    const id = 'inimigo.porco'
    const repetir = (inicial: PartidaLocal, vezes: number) => {
      let partida: PartidaLocal = { ...inicial, combate: { ...inicial.combate, vitoriasPorInimigo: { [id]: 1 } } }
      let [xp, itens] = [0, 0]
      for (let semente = 1; semente <= vezes; semente += 1) {
        const luta = { ...simularCombate(nova, catalogo, id, 1), semente, desfecho: 'vitoria' as const, xpConcedido: 7, itensConsumidos: [] }
        const fim = concluirLutaNoCaminho(partida, id, obterSaque(id), luta, agora, obterBonusNosCaminhos(partida, CARTAS))
        partida = { ...fim.partida, personagem: { ...fim.partida.personagem, inventario: [] } }
        xp += fim.xp; itens += fim.itens.length
      }
      return { xp, itens }
    }
    const comum = repetir(nova, 400)
    expect(comum.xp).toBe(2800)
    expect(repetir(usando('Lição da Estrada'), 400).xp).toBe(3500)
    expect(repetir(usando('Faro de Caçador'), 400).itens).toBeGreaterThan(comum.itens * 1.1)
  })
})
