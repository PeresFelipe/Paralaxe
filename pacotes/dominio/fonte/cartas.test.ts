import { describe, expect, it } from 'vitest'
import type { DefinicaoDeCartaDaProfissao } from './cartas'
import {
  abrirPacoteDeCartas, aplicarCartaNaAtividade, aplicarCartaNaReceita, converterFragmentosEmPacote,
  MOEDAS_POR_PACOTE_EXCEDENTE, obterPacotesExcedentes, trocarPacotesExcedentesPorMoedas,
  criarEstadoInicialDeCartas, equiparCartaDaProfissao, concederPacotesPorMarcosDeProfissao,
} from './cartas'
import type { DefinicaoDeAtividadeOciosa } from './ocioso'
import {
  criarPartidaLocal,
  type DefinicaoDeClasseDoPersonagem,
  type DefinicaoDePresente,
  type PartidaLocal,
} from './personagem'

const cartas: readonly DefinicaoDeCartaDaProfissao[] = [
  { id: 'carta.mineracao.xp', idDaProfissao: 'mineracao', nome: 'XP', raridade: 'comum', descricao: 'XP', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.mineracao.tempo', idDaProfissao: 'mineracao', nome: 'Tempo', raridade: 'incomum', descricao: 'Tempo', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.pesca.xp', idDaProfissao: 'pesca', nome: 'Pesca', raridade: 'comum', descricao: 'XP', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.forja.xp', idDaProfissao: 'forja', nome: 'Forja', raridade: 'comum', descricao: 'XP', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
]

const classeDoTeste: DefinicaoDeClasseDoPersonagem = {
  id: 'errante', nome: 'Errante', resumo: 'Equilibrado.',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca', peitoral: 'armadura.viagem-protecao' },
  idDaHabilidadeInicial: 'habilidade.abertura',
}
const presenteDoTeste: DefinicaoDePresente = {
  id: 'moeda-bolsaDeMoedas', nome: 'Bolsa de Moedas', resumo: 'Vantagem econômica inicial.',
  concessoes: [{ tipo: 'ouro', quantidadeTotal: 60 }],
}
function partidaComCartas(ids: string[] = [], pacotes = 1, fragmentos = 0): PartidaLocal {
  const partida = criarPartidaLocal({
    idDaPartida: 'teste', criadoEm: '2026-12-20T00:00:00.000Z', versaoDoConteudo: 'teste',
    nomeDoPersonagem: 'Ailith', classeDoPersonagem: classeDoTeste, presente: presenteDoTeste,
  })
  return { ...partida, cartas: { ...criarEstadoInicialDeCartas(), idsDasCartasObtidas: ids,
    pacotesDisponiveis: pacotes, fragmentos, marcosDePacoteConcedidos: [] } }
}
function obterCartaDoTeste(id: string): DefinicaoDeCartaDaProfissao {
  const carta = cartas.find(item => item.id === id)
  if (!carta) throw new Error('Carta de teste não encontrada: ' + id)
  return carta
}
describe('cartas complementares às profissões', () => {
  it('troca pacotes por moedas só com a coleção completa, contando fragmentos de três em três', () => {
    const agora = '2026-12-23T01:00:00.000Z'
    const incompleta = partidaComCartas([cartas[0]!.id], 9, 9)
    expect(obterPacotesExcedentes(incompleta, cartas)).toBe(0)
    expect(() => trocarPacotesExcedentesPorMoedas(incompleta, cartas, agora)).toThrow('Complete a coleção')
    const completa = partidaComCartas(cartas.map(carta => carta.id), 4, 8)
    const trocada = trocarPacotesExcedentesPorMoedas(completa, cartas, agora)
    expect(trocada.personagem.ouro).toBe(completa.personagem.ouro + 6 * MOEDAS_POR_PACOTE_EXCEDENTE)
    expect(trocada.cartas).toMatchObject({ pacotesDisponiveis: 0, fragmentos: 2 })
    expect(() => trocarPacotesExcedentesPorMoedas(trocada, cartas, agora)).toThrow()
  })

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
    const antes = partidaComCartas([], 1)
    const depois = { ...antes, profissoes: { ...antes.profissoes, mineracao: { ...antes.profissoes.mineracao, nivel: 10 } } }
    const concedida = concederPacotesPorMarcosDeProfissao(antes, depois)
    expect(concedida.cartas.pacotesDisponiveis).toBe(2)
    expect(concedida.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10'])
    expect(concederPacotesPorMarcosDeProfissao(concedida, concedida).cartas.pacotesDisponiveis).toBe(2)
  })
  it('impede equipar carta não obtida ou de outra profissão e aplica bônus ao motor', () => {
    const carta = obterCartaDoTeste('carta.mineracao.xp')
    const base = partidaComCartas([carta.id], 0)
    expect(() => equiparCartaDaProfissao(base, 'pesca', carta.id, cartas, '2026-12-20T01:00:00.000Z')).toThrow()
    const equipada = equiparCartaDaProfissao(base, 'mineracao', carta.id, cartas, '2026-12-20T01:00:00.000Z')
    const atividade: DefinicaoDeAtividadeOciosa = { id: 'atividade.mineracao.teste', idDaProfissao: 'mineracao',
      nome: 'Pedra', idDaDefinicaoDoItemProduzido: 'material.cloch', nomeDoResultado: 'Pedra',
      nivelExigidoDaProfissao: 1, segundosPorAcao: 100, xpDeProfissaoPorAcao: 10 }
    expect(aplicarCartaNaAtividade(equipada, atividade, cartas)).toMatchObject({ segundosPorAcao: 100, xpDeProfissaoPorAcao: 12 })
  })
  it('rejeita seed fora do intervalo uint32 e horário inválido sem consumir pacote', () => {
    const partida = partidaComCartas()
    for (const seed of [-1, 1.5, 0x100000000, Number.MAX_SAFE_INTEGER]) {
      expect(() => abrirPacoteDeCartas(partida, cartas, seed, '2026-12-20T01:00:00.000Z')).toThrow()
    }
    expect(() => abrirPacoteDeCartas(partida, cartas, 7, 'horário-inválido')).toThrow()
    expect(partida.cartas.pacotesDisponiveis).toBe(1)
  })
  it('não consome pacote se faltar pacote ou catálogo mínimo', () => {
    expect(() => abrirPacoteDeCartas(partidaComCartas([], 0), cartas, 1, '2026-12-20T01:00:00.000Z')).toThrow()
    expect(() => abrirPacoteDeCartas(partidaComCartas(), cartas.slice(0, 2), 1, '2026-12-20T01:00:00.000Z')).toThrow()
  })
  it('exige fragmentos suficientes e carta descoberta para equipar', () => {
    const partida = partidaComCartas([], 0, 2)
    expect(() => converterFragmentosEmPacote(partida, '2026-12-20T01:00:00.000Z')).toThrow()
    expect(() => equiparCartaDaProfissao(partida, 'mineracao', cartas[0]!.id, cartas, '2026-12-20T01:00:00.000Z')).toThrow()
    expect(partida.cartas.fragmentos).toBe(2)
  })

  it('não muta partida nem catálogo ao abrir pacote e mantém o sorteio independente da ordem do catálogo', () => {
    const base = partidaComCartas([], 2)
    const idsAntes = [...base.cartas.idsDasCartasObtidas]
    const catalogoAntes = cartas.map(c => c.id)
    const a = abrirPacoteDeCartas(base, cartas, 9876, '2026-12-20T01:00:00.000Z')
    const b = abrirPacoteDeCartas(base, [...cartas].reverse(), 9876, '2026-12-20T02:00:00.000Z')
    expect(a.cartasReveladas.map(c => c.id)).toEqual(b.cartasReveladas.map(c => c.id))
    expect(base.cartas.pacotesDisponiveis).toBe(2)
    expect(base.cartas.idsDasCartasObtidas).toEqual(idsAntes)
    expect(cartas.map(c => c.id)).toEqual(catalogoAntes)
  })

  it('aplica bônus da carta equipada também à receita, sem mutar definição original', () => {
    const carta = obterCartaDoTeste('carta.mineracao.xp')
    const equipada = equiparCartaDaProfissao(partidaComCartas([carta.id], 0), 'mineracao', carta.id, cartas, '2026-12-20T01:00:00.000Z')
    const receita = {
      id: 'receita.mineracao.teste', idDaProfissao: 'mineracao' as const, nome: 'Teste',
      nivelExigidoDaProfissao: 1, segundosPorAcao: 50, xpDeProfissaoPorAcao: 10,
      ingredientes: [], saida: { tipo: 'item' as const, idDaDefinicao: 'material.cloch', nome: 'Pedra', quantidade: 1 },
    }
    expect(aplicarCartaNaReceita(equipada, receita, cartas)).toMatchObject({ segundosPorAcao: 50, xpDeProfissaoPorAcao: 12 })
    expect(receita.xpDeProfissaoPorAcao).toBe(10)
    expect(receita.segundosPorAcao).toBe(50)
  })

  it('permite remover carta equipada sem alterar descobertas ou pacotes', () => {
    const id = 'carta.mineracao.xp'
    const equipada = equiparCartaDaProfissao(partidaComCartas([id], 2, 1), 'mineracao', id, cartas, '2026-12-20T01:00:00.000Z')
    const removida = equiparCartaDaProfissao(equipada, 'mineracao', null, cartas, '2026-12-20T02:00:00.000Z')
    expect(removida.cartas.cartasEquipadasPorProfissao).toEqual({})
    expect(removida.cartas.idsDasCartasObtidas).toEqual([id])
    expect(removida.cartas).toMatchObject({ pacotesDisponiveis: 2, fragmentos: 1 })
  })

  it('concede todos os marcos atravessados em um salto de nível e não duplica os já registrados', () => {
    const partidaInicial = partidaComCartas([], 0)
    const antes = { ...partidaInicial, profissoes: { ...partidaInicial.profissoes,
      mineracao: { ...partidaInicial.profissoes.mineracao, nivel: 9 },
    } }
    const depois = { ...antes, profissoes: { ...antes.profissoes,
      mineracao: { ...antes.profissoes.mineracao, nivel: 30 },
    } }
    const resultado = concederPacotesPorMarcosDeProfissao(antes, depois)
    expect(resultado.cartas.pacotesDisponiveis).toBe(3)
    expect(resultado.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10', 'mineracao:20', 'mineracao:30'])
    expect(concederPacotesPorMarcosDeProfissao(resultado, depois).cartas.pacotesDisponiveis).toBe(3)
  })


  it('recupera marcos não registrados em save com profissão já acima dos níveis', () => {
    const partida = partidaComCartas([], 0)
    const comNivelAlto = { ...partida, profissoes: { ...partida.profissoes,
      mineracao: { ...partida.profissoes.mineracao, nivel: 30 },
    } }
    const resultado = concederPacotesPorMarcosDeProfissao(comNivelAlto, comNivelAlto)
    expect(resultado.cartas.pacotesDisponiveis).toBe(3)
    expect(resultado.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10', 'mineracao:20', 'mineracao:30'])
    expect(concederPacotesPorMarcosDeProfissao(resultado, comNivelAlto).cartas.pacotesDisponiveis).toBe(3)
  })
})