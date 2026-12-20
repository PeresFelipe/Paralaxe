import { describe, expect, it } from 'vitest'
import type { DefinicaoDeCartaDaProfissao } from './cartas'
import {
  abrirPacoteDeCartas, aplicarCartaNaAtividade, converterFragmentosEmPacote,
  criarEstadoInicialDeCartas, equiparCartaDaProfissao, concederPacotesPorMarcosDeProfissao,
} from './cartas'
import type { DefinicaoDeAtividadeOciosa, IdDaProfissao, PartidaLocal } from './personagem'

const cartas: readonly DefinicaoDeCartaDaProfissao[] = [
  { id: 'carta.mineracao.xp', idDaProfissao: 'mineracao', nome: 'XP', raridade: 'comum', descricao: 'XP', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.mineracao.tempo', idDaProfissao: 'mineracao', nome: 'Tempo', raridade: 'incomum', descricao: 'Tempo', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.pesca.xp', idDaProfissao: 'pesca', nome: 'Pesca', raridade: 'comum', descricao: 'XP', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.forja.xp', idDaProfissao: 'forja', nome: 'Forja', raridade: 'comum', descricao: 'XP', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
]
function partidaComCartas(ids: string[] = [], pacotes = 1, fragmentos = 0): PartidaLocal {
  return { idDaPartida: 'teste', atualizadoEm: '2026-12-20T00:00:00.000Z',
    cartas: { ...criarEstadoInicialDeCartas(), idsDasCartasObtidas: ids, pacotesDisponiveis: pacotes, fragmentos, marcosDePacoteConcedidos: [] } } as PartidaLocal
}

describe('cartas complementares às profissões', () => {
  it('abre três cartas distintas de forma determinística com a mesma semente', () => {
    const a = abrirPacoteDeCartas(partidaComCartas(), cartas, 1234, '2026-12-20T01:00:00.000Z')
    const b = abrirPacoteDeCartas(partidaComCartas(), cartas, 1234, '2026-12-20T02:00:00.000Z')
    expect(a.cartasReveladas.map(c => c.id)).toEqual(b.cartasReveladas.map(c => c.id))
    expect(new Set(a.cartasReveladas.map(c => c.id)).size).toBe(3)
    expect(a.partida.cartas.pacotesDisponiveis).toBe(0)
  })

  it('converte cartas repetidas em fragmentos e permite reciclar três fragmentos em pacote', () => {
    const catalogo = cartas.slice(0, 3)
    const atual = partidaComCartas(catalogo.map(carta => carta.id), 1)
    const repetido = abrirPacoteDeCartas(atual, catalogo, 42, '2026-12-20T01:00:00.000Z')
    expect(repetido.fragmentosRecebidos).toBe(3)
    const comFragmentos = { ...repetido.partida, cartas: { ...repetido.partida.cartas, pacotesDisponiveis: 0 } }
    expect(converterFragmentosEmPacote(comFragmentos, '2026-12-20T02:00:00.000Z').cartas)
      .toMatchObject({ fragmentos: 0, pacotesDisponiveis: 1 })
  })

  it('concede um pacote nos marcos de nível 10 e nunca repete o mesmo marco', () => {
    const niveis = Object.fromEntries((['mineracao', 'lenhador', 'pesca', 'herbologia', 'metalurgia', 'forja', 'culinaria'] as IdDaProfissao[])
      .map(id => [id, { nivel: 1, xp: 0, prestigio: 0 }]))
    const antes = { ...partidaComCartas([], 1), profissoes: niveis } as PartidaLocal
    const depois = { ...antes, profissoes: { ...antes.profissoes, mineracao: { nivel: 10, xp: 0, prestigio: 0 } } }
    const concedida = concederPacotesPorMarcosDeProfissao(antes, depois)
    expect(concedida.cartas.pacotesDisponiveis).toBe(2)
    expect(concedida.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10'])
    expect(concederPacotesPorMarcosDeProfissao(concedida, concedida).cartas.pacotesDisponiveis).toBe(2)
  })

  it('impede equipar carta não obtida ou de outra profissão e aplica bônus ao motor', () => {
    const base = partidaComCartas([cartas[0].id], 0)
    expect(() => equiparCartaDaProfissao(base, 'pesca', cartas[0].id, cartas, '2026-12-20T01:00:00.000Z')).toThrow()
    const equipada = equiparCartaDaProfissao(base, 'mineracao', cartas[0].id, cartas, '2026-12-20T01:00:00.000Z')
    const atividade: DefinicaoDeAtividadeOciosa = { id: 'atividade.mineracao.teste', idDaProfissao: 'mineracao', nome: 'Pedra', idDaDefinicaoDoItemProduzido: 'material.cloch', nomeDoResultado: 'Pedra', nivelExigidoDaProfissao: 1, segundosPorAcao: 100, xpDeProfissaoPorAcao: 10 }
    expect(aplicarCartaNaAtividade(equipada, atividade, cartas)).toMatchObject({ segundosPorAcao: 100, xpDeProfissaoPorAcao: 12 })
  })
})
