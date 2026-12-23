/** Protege o equilíbrio medido em 2026-12-23: prêmios das obras, preços de venda, incursão e classes iniciais. */
import { describe, expect, it } from 'vitest'
import {
  IDS_DOS_DISTRITOS, aplicarCartaNaAtividade, aplicarCartaNaReceita, calcularValorDeVenda, configurarEspacoDeConsumivelDeCombate, criarPartidaLocal,
  derivarEstatisticasDeCombateDoJogador, ensinarEEquiparHabilidadesDeCombate, escolherCaminhoNaMasmorra, iniciarMasmorra, decidirDestinoDoProtetor,
  obterLimiteDeAusenciaDaPartida, obterLimiteDeEspacosDoBanco, planejarIncursaoAutomatica, resolverSalaDaMasmorra, type DefinicaoDeMasmorra, type IdDoDistrito, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, DUN_LIATH_FACIL, PREMIO_DA_OBRA, PRESENTES_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO,
  obterConjuntoDeHabilidadesAntesDaMasmorra, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo, obterDefinicaoDeMasmorra, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem,
} from './indice'

const agora = '2026-12-23T12:00:00.000Z'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeMasmorra }
const nova = (classe: (typeof CLASSES_DE_PERSONAGEM)[number] = CLASSES_DE_PERSONAGEM[0]) => criarPartidaLocal({ idDaPartida: 'equilibrio', criadoEm: agora,
  versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: classe, presente: PRESENTES_INICIAIS[0]! })
const comObras = (distrito: IdDoDistrito, nivel: number): PartidaLocal => {
  const partida = nova()
  return { ...partida, legado: { ...partida.legado, distritos: { ...partida.legado.distritos, [distrito]: nivel } } }
}

describe('prêmio das obras', () => {
  it('cada lugar entrega exatamente o que a tela promete', () => {
    const base = nova()
    const atividade = ATIVIDADES_OCIOSAS_INICIAIS.find(item => item.id === 'coletar.mineracao.cloch')!
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(item => item.idDaProfissao === 'metalurgia')!
    const corpo = (partida: PartidaLocal) => derivarEstatisticasDeCombateDoJogador(partida, catalogo)
    expect(aplicarCartaNaAtividade(comObras('praca', 4), atividade, []).segundosPorAcao).toBeCloseTo(atividade.segundosPorAcao * 0.96)
    expect(aplicarCartaNaReceita(comObras('ferreiro', 4), receita, []).segundosPorAcao).toBeCloseTo(receita.segundosPorAcao * 0.92)
    expect(aplicarCartaNaAtividade(comObras('ferreiro', 4), atividade, [])).toBe(atividade)
    expect(obterLimiteDeAusenciaDaPartida(comObras('taverna', 4)) - obterLimiteDeAusenciaDaPartida(base)).toBe(2 * 3600)
    expect(calcularValorDeVenda(comObras('mercado', 4), 1, 100)).toBe(120)
    expect(obterLimiteDeEspacosDoBanco(comObras('banco', 4))).toBe(100)
    expect(corpo(comObras('relicario', 4)).vidaMaxima - corpo(base).vidaMaxima).toBe(20)
    expect(corpo(comObras('codice', 4)).precisao - corpo(base).precisao).toBe(8)
    expect(corpo(comObras('muralhas', 4)).defesa - corpo(base).defesa).toBe(8)
    expect(PREMIO_DA_OBRA.banco(4)).toBe('+20 espaços no banco')
    for (const id of IDS_DOS_DISTRITOS) expect(PREMIO_DA_OBRA[id](1)).toMatch(/\d/)
  })
})

describe('venda e incursão', () => {
  it('toda coleta rende 90 moedas por hora no Mercado, nunca mais', () => {
    for (const { idDaDefinicaoDoItemProduzido: id } of ATIVIDADES_OCIOSAS_INICIAIS) {
      const rendas = ATIVIDADES_OCIOSAS_INICIAIS.filter(item => item.idDaDefinicaoDoItemProduzido === id)
        .map(item => obterPrecoDeVendaDoItem(id)! * 3600 / item.segundosPorAcao)
      expect(Math.max(...rendas), id).toBeCloseTo(90)
    }
  })

  it('não compra itens de história nem a recompensa única, e comprar para revender dá prejuízo', () => {
    for (const id of ['item.chave.enferrujada', 'item.tratado-fragmento', 'item.dun-liath.lacre-comandante', 'item.fairtheoir-fragmento', 'item.consumivel.campo-preparacao']) {
      expect(obterPrecoDeVendaDoItem(id), id).toBeNull()
    }
    expect(obterPrecoDeVendaDoEquipamento('escudo.ultimo-vigia')).toBeNull()
    expect(obterPrecoDeVendaDoEquipamento('armadura.simples-luvas')).toBeLessThan(20)
  })

  it('incursão mais arriscada rende mais por hora, e todas pagam mais que coletar', () => {
    const porHora = (['cautelosa', 'equilibrada', 'ousada'] as const).map(preset => {
      const plano = planejarIncursaoAutomatica(preset, 0, 1, agora, true)
      const horas = (Date.parse(plano.terminaEm) - Date.parse(plano.iniciadaEm)) / 3_600_000
      return plano.recompensaPossivel[0]!.quantidade * plano.chanceDeSucesso / horas * obterPrecoDeVendaDoItem('item.dun-liath.viga')!
    })
    expect(porHora[0]).toBeGreaterThan(90)
    expect(porHora[1]).toBeGreaterThan(porHora[0]!)
    expect(porHora[2]).toBeGreaterThan(porHora[1]!)
  })
})

describe('primeira masmorra', () => {
  const masmorra: DefinicaoDeMasmorra = DUN_LIATH_FACIL
  const pocao = 'item.consumivel.neantog-preparacao'
  function vence(classe: (typeof CLASSES_DE_PERSONAGEM)[number], semente: number) {
    const inicial = nova(classe)
    const pecas = ([['armadura.simples-luvas', 'luvas'], ['armadura.simples-botas', 'botas']] as const)
      .map(([idDaDefinicao, espaco]) => ({ idDaDefinicao, espaco, idDaInstancia: `teste-${espaco}`, nivelDeReforco: 0 as const }))
    let partida: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem, nivel: 2,
      atributos: { ...inicial.personagem.atributos, vitalidade: inicial.personagem.atributos.vitalidade + 1 },
      inventario: [{ idDaDefinicao: pocao, quantidade: 6 }],
      itensDeEquipamento: [...inicial.personagem.itensDeEquipamento, ...pecas.map(({ idDaDefinicao, idDaInstancia, nivelDeReforco }) => ({ idDaDefinicao, idDaInstancia, nivelDeReforco }))],
      equipamento: { ...inicial.personagem.equipamento, luvas: 'teste-luvas', botas: 'teste-botas' } },
      masmorra: { ...inicial.masmorra, contratoAceito: true } }
    partida = ensinarEEquiparHabilidadesDeCombate(partida, obterConjuntoDeHabilidadesAntesDaMasmorra(classe.id), agora)
    partida = configurarEspacoDeConsumivelDeCombate(partida, 0, pocao, 'vida', 50, agora)
    partida = iniciarMasmorra(partida, masmorra, semente, agora)
    for (let passo = 0; passo < 40; passo++) {
      const expedicao = partida.masmorra.expedicaoAtiva
      if (!expedicao) return false
      const sala = masmorra.salas.find(item => item.id === expedicao.idDaSalaAtual)!
      if (sala.id === 'sala.protetor' && !expedicao.decisaoSobreOProtetor) partida = decidirDestinoDoProtetor(partida, 'poupado', agora)
      partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, agora).partida
      if (!partida.masmorra.expedicaoAtiva) return false
      if (partida.masmorra.expedicaoAtiva.concluido) return true
      const abertas = sala.idsDasProximasSalas.filter(id => !masmorra.salas.find(item => item.id === id)!.requisitoDeItemParaEntrar)
      partida = escolherCaminhoNaMasmorra(partida, masmorra, abertas[(semente >> passo) % abertas.length]!, agora)
    }
    return false
  }

  it('nenhuma classe preparada perde a maioria das tentativas no Fácil', () => {
    for (const classe of CLASSES_DE_PERSONAGEM) {
      const vitorias = Array.from({ length: 200 }, (_, i) => vence(classe, (i + 1) * 104729)).filter(Boolean).length
      expect(vitorias, `${classe.nome}: ${vitorias / 2}%`).toBeGreaterThanOrEqual(100)
    }
  })
})
