import { describe, expect, it } from 'vitest'
import {
  criarPartidaLocal, iniciarAtividadeOciosa, iniciarReceitaDeFabricacao, obterLimiteDeAusenciaDaPartida,
  processarProgressoDeFabricacao, processarProgressoOcioso, type PartidaLocal,
} from '@paralaxe/dominio'
import { ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO } from '../indice'

const INICIO = Date.parse('2026-12-25T12:00:00.000Z')
const em = (milissegundos: number) => new Date(INICIO + milissegundos).toISOString()
const HORA = 3_600_000
const partida = criarPartidaLocal({
  idDaPartida: 'relogio', criadoEm: em(0), versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]!,
})
const atividade = ATIVIDADES_OCIOSAS_INICIAIS[0]!
/** Uma hora de jogo aberto, atualizado em intervalos que nunca caem no segundo exato. */
function jogarAberto(inicial: PartidaLocal, passo: number, processar: (atual: PartidaLocal, agora: string) => { partida: PartidaLocal; acoesConcluidas: number; segundosProcessados: number }) {
  let [atual, acoes, segundos] = [inicial, 0, 0]
  for (let tempo = passo; ; tempo += passo) {
    const resultado = processar(atual, em(Math.min(tempo, HORA)))
    atual = resultado.partida
    acoes += resultado.acoesConcluidas
    segundos += resultado.segundosProcessados
    if (tempo >= HORA) return { acoes, segundos }
  }
}

describe('relógio do trabalho', () => {
  it.each([4_995, 5_012, 700, 5_000])('coletar com o jogo aberto rende o mesmo que fechado (passo de %i ms)', passo => {
    const trabalhando = iniciarAtividadeOciosa(partida, atividade, em(0))
    const fechado = processarProgressoOcioso(trabalhando, atividade, em(HORA))
    expect(jogarAberto(trabalhando, passo, (atual, agora) => processarProgressoOcioso(atual, atividade, agora)))
      .toEqual({ acoes: fechado.acoesConcluidas, segundos: fechado.segundosProcessados })
  })
  it('produzir com o jogo aberto rende o mesmo que fechado', () => {
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(({ saida, nivelExigidoDaProfissao }) => saida.tipo === 'item' && nivelExigidoDaProfissao === 1)!
    const abastecida = { ...partida, personagem: { ...partida.personagem, inventario: receita.ingredientes.map(({ idDaDefinicao }) => ({ idDaDefinicao, quantidade: 5_000 })) } }
    const trabalhando = iniciarReceitaDeFabricacao(abastecida, receita, em(0))
    const fechado = processarProgressoDeFabricacao(trabalhando, receita, em(HORA))
    expect(fechado.acoesConcluidas).toBeGreaterThan(10)
    expect(jogarAberto(trabalhando, 4_995, (atual, agora) => processarProgressoDeFabricacao(atual, receita, agora)).acoes).toBe(fechado.acoesConcluidas)
  })
  it('o tempo além do limite de ausência não volta na atualização seguinte', () => {
    const trabalhando = iniciarAtividadeOciosa(partida, atividade, em(0))
    const volta = (obterLimiteDeAusenciaDaPartida(partida) + 600) * 1000
    const { partida: depois, segundosLimitados } = processarProgressoOcioso(trabalhando, { ...atividade, segundosPorAcao: 3_000 }, em(volta))
    expect(segundosLimitados).toBe(600)
    expect(processarProgressoOcioso(depois, atividade, em(volta + 900)).segundosProcessados).toBe(0)
  })
})
