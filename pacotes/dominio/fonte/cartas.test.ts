import { describe, expect, it } from 'vitest'
import {
  COPIAS_POR_NIVEL, MOEDAS_POR_PACOTE_EXCEDENTE, abrirPacoteDeCartas, aplicarCartaNaAtividade, aplicarCartaNaReceita, atualizarColecaoDeCartas, concederPacotesPorMarcosDeProfissao,
  criarEstadoInicialDeCartas, equiparCarta, obterCartaEquipada, obterCopiasParaProximoNivel, obterNivelDaCarta, trocarPacotesExcedentesPorMoedas, type DefinicaoDeCarta, type EstadoDeCartas,
} from './cartas'
import { iniciarReceitaDeFabricacao, processarProgressoDeFabricacao, type DefinicaoDeReceitaDeFabricacao } from './fabricacao'
import { iniciarAtividadeOciosa, processarProgressoOcioso, type DefinicaoDeAtividadeOciosa } from './ocioso'
import { criarPartidaLocal, type DefinicaoDeClasseDoPersonagem, type DefinicaoDePresente, type PartidaLocal } from './personagem'

const agora = '2026-12-20T01:00:00.000Z'
const depoisDe = (segundos: number) => new Date(Date.parse(agora) + segundos * 1000).toISOString()
const carta = (id: string, espaco: DefinicaoDeCarta['espaco'], tipo: DefinicaoDeCarta['efeito']['tipo'], raridade: DefinicaoDeCarta['raridade'] = 'comum'): DefinicaoDeCarta =>
  ({ id, espaco, nome: id, raridade, descricao: id, efeito: { tipo, valores: [12, 16, 20, 25] } })
const cartas = [
  carta('mineracao.xp', 'mineracao', 'xp'), carta('mineracao.tempo', 'mineracao', 'tempo', 'incomum'), carta('mineracao.itens', 'mineracao', 'itens', 'incomum'),
  carta('forja.xp', 'forja', 'xp'), carta('forja.material', 'forja', 'material', 'incomum'), carta('combate.dano', 'combate', 'dano'),
]
const ids = cartas.map(({ id }) => id)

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
function partidaComCartas(copias: Record<string, number> = {}, pacotes = 1): PartidaLocal {
  const partida = criarPartidaLocal({
    idDaPartida: 'teste', criadoEm: '2026-12-20T00:00:00.000Z', versaoDoConteudo: 'teste',
    nomeDoPersonagem: 'Ailith', classeDoPersonagem: classeDoTeste, presente: presenteDoTeste,
  })
  return { ...partida, cartas: { ...criarEstadoInicialDeCartas(), pacotesDisponiveis: pacotes, idsDasCartasObtidas: Object.keys(copias).sort(), copiasPorCarta: copias } }
}
const usando = (id: string, copias = 1) => equiparCarta(partidaComCartas({ [id]: copias }), cartas.find(item => item.id === id)!.espaco, id, cartas, agora)

const pedra: DefinicaoDeAtividadeOciosa = { id: 'coletar.mineracao.pedra', idDaProfissao: 'mineracao', nome: 'Pedra', idDaDefinicaoDoItemProduzido: 'material.pedra',
  nomeDoResultado: 'Pedra', nivelExigidoDaProfissao: 1, segundosPorAcao: 4, xpDeProfissaoPorAcao: 4 }
const espada: DefinicaoDeReceitaDeFabricacao = { id: 'receita.forja.barra', idDaProfissao: 'forja', nome: 'Barra', nivelExigidoDaProfissao: 1, segundosPorAcao: 10, xpDeProfissaoPorAcao: 7,
  ingredientes: [{ idDaDefinicao: 'material.ferro', quantidade: 2 }, { idDaDefinicao: 'item.fairtheoir-fragmento', quantidade: 1 }],
  saida: { tipo: 'item', idDaDefinicao: 'material.barra', nome: 'Barra', quantidade: 1 } }
const quantidade = (partida: PartidaLocal, id: string) => partida.personagem.inventario.find(item => item.idDaDefinicao === id)?.quantidade ?? 0

describe('pacotes e níveis', () => {
  it('abre três cartas diferentes, iguais para a mesma semente e qualquer ordem do catálogo, sem alterar a entrada', () => {
    const base = partidaComCartas()
    const a = abrirPacoteDeCartas(base, cartas, 1234, agora)
    const b = abrirPacoteDeCartas(base, [...cartas].reverse(), 1234, agora)
    expect(a.reveladas).toEqual(b.reveladas)
    expect(new Set(a.reveladas.map(item => item.carta.id)).size).toBe(3)
    expect(a.partida.cartas.pacotesDisponiveis).toBe(0)
    expect(base.cartas).toEqual(partidaComCartas().cartas)
  })
  it('repetida soma cópia e sobe de nível em 2, 4 e 7', () => {
    const so = [cartas[0]!]
    let partida = partidaComCartas({}, 5)
    const niveis: number[] = []
    while (partida.cartas.pacotesDisponiveis > 0 && obterNivelDaCarta(partida, ids[0]!) < 4) {
      const aberta = abrirPacoteDeCartas(partida, so, 9, agora)
      partida = aberta.partida
      niveis.push(...aberta.reveladas.map(({ nivel }) => nivel))
    }
    expect(niveis).toEqual([1, 2, 2, 3, 3, 3, 4])
    expect(COPIAS_POR_NIVEL.map(copias => obterCopiasParaProximoNivel(copias))).toEqual([1, 2, 3, null])
    expect(() => abrirPacoteDeCartas(partida, so, 9, agora)).toThrow('nível máximo')
  })
  it('carta no nível máximo não sai mais', () => {
    const partida = partidaComCartas(Object.fromEntries(ids.slice(1).map(id => [id, 7])))
    expect(abrirPacoteDeCartas(partida, cartas, 3, agora).reveladas.map(({ carta: { id } }) => id)).toEqual([ids[0], ids[0], ids[0]])
  })
  it('o primeiro pacote traz uma carta do trabalho em curso; os outros não garantem nada', () => {
    for (let semente = 0; semente < 60; semente += 1) {
      expect(abrirPacoteDeCartas(partidaComCartas(), cartas, semente, agora, 'forja').reveladas[0]!.carta.espaco).toBe('forja')
    }
    const primeiras = Array.from({ length: 60 }, (_, semente) => abrirPacoteDeCartas(partidaComCartas({ [ids[0]!]: 1 }), cartas, semente, agora, 'forja').reveladas[0]!.carta.espaco)
    expect(primeiras.some(espaco => espaco !== 'forja')).toBe(true)
  })
  it('recusa semente, horário e falta de pacote', () => {
    for (const semente of [-1, 1.5, 0x100000000]) expect(() => abrirPacoteDeCartas(partidaComCartas(), cartas, semente, agora)).toThrow()
    expect(() => abrirPacoteDeCartas(partidaComCartas(), cartas, 7, 'ontem')).toThrow()
    expect(() => abrirPacoteDeCartas(partidaComCartas({}, 0), cartas, 7, agora)).toThrow('não possui pacotes')
  })
  it('só troca pacotes por moedas com tudo no nível máximo', () => {
    const quase = partidaComCartas(Object.fromEntries(ids.map((id, indice) => [id, indice ? 7 : 6])), 4)
    expect(() => trocarPacotesExcedentesPorMoedas(quase, cartas, agora)).toThrow('nível máximo')
    const completa = partidaComCartas(Object.fromEntries(ids.map(id => [id, 7])), 4)
    const trocada = trocarPacotesExcedentesPorMoedas(completa, cartas, agora)
    expect(trocada.personagem.ouro - completa.personagem.ouro).toBe(4 * MOEDAS_POR_PACOTE_EXCEDENTE)
    expect(() => trocarPacotesExcedentesPorMoedas(trocada, cartas, agora)).toThrow()
  })
})

describe('coleção de partidas anteriores aos níveis', () => {
  const antiga = (parte: Partial<EstadoDeCartas>): EstadoDeCartas => {
    const { copiasPorCarta: _sem, ...resto } = criarEstadoInicialDeCartas()
    return { ...resto, ...parte }
  }
  const marcos = (total: number) => Array.from({ length: total }, (_, indice) => `marco:${indice}`)

  it('conta uma cópia por carta e transforma fragmentos em pacotes', () => {
    // Três pacotes abertos: seis cartas novas e três repetidas.
    const nova = atualizarColecaoDeCartas(antiga({ pacotesDisponiveis: 0, fragmentos: 3, idsDasCartasObtidas: ids, marcosDePacoteConcedidos: marcos(2) }))
    expect(nova).toMatchObject({ pacotesDisponiveis: 1, fragmentos: 0, copiasPorCarta: { [ids[0]!]: 1 } })
    expect(atualizarColecaoDeCartas(nova)).toBe(nova)
    expect(atualizarColecaoDeCartas(antiga({ pacotesDisponiveis: 0, fragmentos: 1, idsDasCartasObtidas: ids.slice(0, 2) })).pacotesDisponiveis).toBe(1)
  })
  it('devolve os pacotes que tinham virado moedas e nunca tira nenhum', () => {
    expect(atualizarColecaoDeCartas(antiga({ pacotesDisponiveis: 0, idsDasCartasObtidas: ids, marcosDePacoteConcedidos: marcos(9) })).pacotesDisponiveis).toBe(8)
    expect(atualizarColecaoDeCartas(antiga({ pacotesDisponiveis: 30 })).pacotesDisponiveis).toBe(30)
  })
  it('abrir um pacote já atualiza a coleção antiga', () => {
    const base = partidaComCartas()
    const aberta = abrirPacoteDeCartas({ ...base, cartas: antiga({ fragmentos: 4, idsDasCartasObtidas: ids.slice(0, 2), marcosDePacoteConcedidos: marcos(2) }) }, cartas, 1, agora)
    expect(aberta.partida.cartas).toMatchObject({ pacotesDisponiveis: 2, fragmentos: 0 })
  })
})

describe('efeitos', () => {
  it('só equipa carta descoberta e no espaço dela, e deixa tirar', () => {
    const base = partidaComCartas({ [ids[0]!]: 1 })
    expect(() => equiparCarta(base, 'forja', ids[0]!, cartas, agora)).toThrow('não serve')
    expect(() => equiparCarta(base, 'forja', ids[3]!, cartas, agora)).toThrow('não descobriu')
    const equipada = equiparCarta(base, 'mineracao', ids[0]!, cartas, agora)
    expect(equiparCarta(equipada, 'mineracao', null, cartas, agora).cartas).toEqual(base.cartas)
  })
  it('o valor acompanha o nível', () => {
    expect([1, 2, 4, 7].map(copias => obterCartaEquipada(usando(ids[0]!, copias), 'mineracao', id => cartas.find(item => item.id === id))?.valor)).toEqual([12, 16, 20, 25])
    expect(aplicarCartaNaAtividade(usando('mineracao.tempo', 2), pedra, cartas).segundosPorAcao).toBeCloseTo(4 * 0.84)
    expect(aplicarCartaNaAtividade(partidaComCartas(), pedra, cartas)).toBe(pedra)
  })
  it('entrega exatamente o percentual, de uma vez ou aos poucos', () => {
    const processar = (partida: PartidaLocal, segundos: number) => processarProgressoOcioso(partida, aplicarCartaNaAtividade(partida, pedra, cartas), depoisDe(segundos))
    for (const id of ['mineracao.xp', 'mineracao.itens']) {
      const inicio = iniciarAtividadeOciosa(usando(id), pedra, agora)
      const deUmaVez = processar(inicio, 400)
      let aosPoucos = inicio
      for (let segundos = 7; segundos < 400; segundos += 7) aosPoucos = processar(aosPoucos, segundos).partida
      aosPoucos = processar(aosPoucos, 400).partida
      expect(aosPoucos.profissoes).toEqual(deUmaVez.partida.profissoes)
      expect(quantidade(aosPoucos, 'material.pedra')).toBe(quantidade(deUmaVez.partida, 'material.pedra'))
      expect(deUmaVez).toMatchObject({ acoesConcluidas: 100, itensConcedidos: id.endsWith('itens') ? 112 : 100, xpDeProfissaoConcedido: id.endsWith('xp') ? 448 : 400 })
      expect(quantidade(deUmaVez.partida, 'material.pedra')).toBe(deUmaVez.itensConcedidos)
    }
  })
  it('item em dobro respeita a bolsa', () => {
    const base = iniciarAtividadeOciosa(usando('mineracao.itens'), pedra, agora)
    const cheia = { ...base, personagem: { ...base.personagem, inventario: [{ idDaDefinicao: 'material.pedra', quantidade: 9_894 }] } }
    const resultado = processarProgressoOcioso(cheia, aplicarCartaNaAtividade(cheia, pedra, cartas), depoisDe(400))
    expect(resultado).toMatchObject({ itensConcedidos: 105, interrompidoPorCapacidade: true })
    expect(quantidade(resultado.partida, 'material.pedra')).toBe(9_999)
  })
  it('economiza material comum, nunca a peça de chefe', () => {
    const base = usando('forja.material')
    const abastecida = { ...base, personagem: { ...base.personagem, inventario: [{ idDaDefinicao: 'material.ferro', quantidade: 500 }, { idDaDefinicao: 'item.fairtheoir-fragmento', quantidade: 200 }] } }
    const inicio = iniciarReceitaDeFabricacao(abastecida, espada, agora)
    const { partida, itensProduzidos } = processarProgressoDeFabricacao(inicio, aplicarCartaNaReceita(inicio, espada, cartas), depoisDe(1000))
    expect(itensProduzidos).toBe(100)
    expect(quantidade(partida, 'material.ferro')).toBe(500 - 88 * 2)
    expect(quantidade(partida, 'item.fairtheoir-fragmento')).toBe(100)
  })
  it('XP de receita também é exato', () => {
    const base = usando('forja.xp', 7)
    const inicio = iniciarReceitaDeFabricacao({ ...base, personagem: { ...base.personagem, inventario: [{ idDaDefinicao: 'material.ferro', quantidade: 200 }, { idDaDefinicao: 'item.fairtheoir-fragmento', quantidade: 100 }] } }, espada, agora)
    expect(processarProgressoDeFabricacao(inicio, aplicarCartaNaReceita(inicio, espada, cartas), depoisDe(1000)).xpDeProfissaoConcedido).toBe(875)
  })
})

describe('pacotes por marcos', () => {
  it('concede um pacote nos marcos de nível 10 e nunca repete o mesmo marco', () => {
    const antes = partidaComCartas({}, 1)
    const depois = { ...antes, profissoes: { ...antes.profissoes, mineracao: { ...antes.profissoes.mineracao, nivel: 10 } } }
    const concedida = concederPacotesPorMarcosDeProfissao(antes, depois)
    expect(concedida.cartas.pacotesDisponiveis).toBe(2)
    expect(concedida.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10'])
    expect(concederPacotesPorMarcosDeProfissao(concedida, concedida).cartas.pacotesDisponiveis).toBe(2)
  })

  it('concede todos os marcos atravessados em um salto de nível e não duplica os já registrados', () => {
    const partidaInicial = partidaComCartas({}, 0)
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
    const partida = partidaComCartas({}, 0)
    const comNivelAlto = { ...partida, profissoes: { ...partida.profissoes,
      mineracao: { ...partida.profissoes.mineracao, nivel: 30 },
    } }
    const resultado = concederPacotesPorMarcosDeProfissao(comNivelAlto, comNivelAlto)
    expect(resultado.cartas.pacotesDisponiveis).toBe(3)
    expect(resultado.cartas.marcosDePacoteConcedidos).toEqual(['mineracao:10', 'mineracao:20', 'mineracao:30'])
    expect(concederPacotesPorMarcosDeProfissao(resultado, comNivelAlto).cartas.pacotesDisponiveis).toBe(3)
  })
})