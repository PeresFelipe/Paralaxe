/** Protege o equilíbrio medido em 2026-12-23: prêmios das obras, preços de venda, incursão e classes iniciais. */
import { describe, expect, it } from 'vitest'
import {
  CILL_BHAITE, IDS_DOS_DISTRITOS, aplicarCartaNaAtividade, aplicarCartaNaReceita, calcularValorDeVenda, configurarEstiloDeCombate, simularCombate, configurarEspacoDeConsumivelDeCombate, criarPartidaLocal,
  derivarEstatisticasDeCombateDoJogador, ensinarEEquiparHabilidadesDeCombate, escolherCaminhoNaMasmorra, iniciarMasmorra, decidirDestinoDoProtetor, gerarDunLiathProcedural, podeEntrarNaSala,
  obterLimiteDeAusenciaDaPartida, obterLimiteDeEspacosDoBanco, planejarIncursaoAutomatica, resolverSalaDaMasmorra, type DefinicaoDeMasmorra, type IdDoDistrito, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, DEFINICOES_DE_EQUIPAMENTO, DUN_LIATH_FACIL, DUN_LIATH_DIFICIL, DUN_LIATH_IMPOSSIVEL, OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ, PREMIO_DA_OBRA, PRESENTES_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO, SAQUES,
  obterConjuntoDeHabilidadesAntesDaMasmorra, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo, obterDefinicaoDeMasmorra, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem,
} from '../indice'

const agora = '2026-12-23T12:00:00.000Z'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeMasmorra }
const nova = (classe: (typeof CLASSES_DE_PERSONAGEM)[number] = CLASSES_DE_PERSONAGEM[0]) => criarPartidaLocal({ idDaPartida: 'equilibrio', criadoEm: agora,
  versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: classe, presente: PRESENTES_INICIAIS[0]! })
const comObras = (distrito: IdDoDistrito, nivel: number): PartidaLocal => {
  const partida = nova()
  return { ...partida, legado: { ...partida.legado, distritos: { ...partida.legado.distritos, [distrito]: nivel } } }
}

/** Percorre a fortaleza até o chefe, variando o caminho pela semente. Devolve null em caso de derrota. */
function concluir(inicial: PartidaLocal, base: DefinicaoDeMasmorra, semente: number): PartidaLocal | null {
  const masmorra = base.dificuldade === 'facil' ? base : gerarDunLiathProcedural(base, semente)
  let partida = iniciarMasmorra(inicial, masmorra, semente, agora)
  for (let passo = 0; passo < 40; passo++) {
    const expedicao = partida.masmorra.expedicaoAtiva
    if (!expedicao) return null
    const sala = masmorra.salas.find(item => item.id === expedicao.idDaSalaAtual)!
    if (sala.id === 'sala.protetor' && !expedicao.decisaoSobreOProtetor) partida = decidirDestinoDoProtetor(partida, 'poupado', agora)
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, agora).partida
    if (!partida.masmorra.expedicaoAtiva) return null
    if (partida.masmorra.expedicaoAtiva.concluido) return partida
    const abertas = sala.idsDasProximasSalas.filter(id => podeEntrarNaSala(partida, masmorra.salas.find(item => item.id === id)!))
    partida = escolherCaminhoNaMasmorra(partida, masmorra, abertas[(semente >> passo) % abertas.length]!, agora)
  }
  return null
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

describe('estilo de luta', () => {
  const lutar = (estilo: 'misto' | 'defensivo' | 'agressivo', limite: number, semente: number) => {
    const classe = CLASSES_DE_PERSONAGEM.find(item => item.id === 'acolito')!
    const pronta = ensinarEEquiparHabilidadesDeCombate(nova(classe), obterConjuntoDeHabilidadesAntesDaMasmorra('acolito'), agora)
    return simularCombate(configurarEstiloDeCombate(pronta, estilo, limite, agora), catalogo, 'inimigo.estrada-lobo', semente).registro
  }
  it('as duas escolhas da tela mudam a luta, e misto age igual a defensivo', () => {
    const sementes = [1, 2, 3, 4, 5, 6]
    const lutas = (...escolha: ['misto' | 'defensivo' | 'agressivo', number]) => sementes.map(semente => lutar(...escolha, semente))
    expect(lutas('misto', 60)).toEqual(lutas('defensivo', 60))
    expect(lutas('misto', 90)).not.toEqual(lutas('agressivo', 90))
    expect(lutas('misto', 90)).not.toEqual(lutas('misto', 20))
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
    return concluir(partida, DUN_LIATH_FACIL, semente) !== null
  }

  it('nenhuma classe preparada perde a maioria das tentativas no Fácil', () => {
    for (const classe of CLASSES_DE_PERSONAGEM) {
      const vitorias = Array.from({ length: 200 }, (_, i) => vence(classe, (i + 1) * 104729)).filter(Boolean).length
      expect(vitorias, `${classe.nome}: ${vitorias / 2}%`).toBeGreaterThanOrEqual(100)
    }
  })
})

describe('armas de Fé', () => {
  it('toda maça fica mais forte com a Fé, o atributo do Acólito', () => {
    const macas = DEFINICOES_DE_EQUIPAMENTO.filter(({ id }) => id.startsWith('arma.') && id.includes('maca')).map(({ id }) => obterDefinicaoDeEquipamento(id)!)
    expect(macas.length).toBeGreaterThanOrEqual(8)
    for (const { nome, combateDaArma } of macas) expect(combateDaArma?.escalonamento.fe, nome).toBeDefined()
  })
  it('a Maça de Grianchloch fica entre a do Bastião e a primeira de Prestígio, com o mesmo ataque do cajado', () => {
    const golpe = (id: string) => {
      const { estatisticaPrincipal, combateDaArma } = obterDefinicaoDeEquipamento(id)!
      expect(combateDaArma!.escalonamento.fe).toBeDefined()
      return estatisticaPrincipal!.valor
    }
    const nova = golpe('arma.grianchloch-maca')
    expect(nova).toBeGreaterThan(golpe('arma.bastiao-maca'))
    expect(nova).toBeLessThan(golpe('arma.p1.maca-gealach'))
    expect(nova).toBe(obterDefinicaoDeEquipamento('arma.grianchloch-cajado')!.estatisticaPrincipal!.valor)
  })
})

describe('dificuldades altas', () => {
  it('no nível 25, com a peça da guarnição e poucas poções, toda classe tem chance real no Difícil', () => {
    const POCAO = 'item.consumivel.campo-preparacao'
    const preparo = {
      guerreiro: ['forca', 'arma.guarnicao-espada'], mago: ['inteligencia', 'arma.campanha-cajado'], cacador: ['destreza', 'arma.patrulha-arco'],
      acolito: ['fe', 'arma.bastiao-maca'], ladino: ['destreza', null], errante: ['forca', 'arma.vigia-lanca'],
    } as const
    for (const classe of CLASSES_DE_PERSONAGEM) {
      const [atributo, arma] = preparo[classe.id]
      const inicial = nova(classe)
      const pecas = ['armadura.guarnicao-elmo', 'armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'armadura.guarnicao-perneiras', ...(arma ? [arma] : [])]
        .map(id => ({ idDaDefinicao: id, idDaInstancia: `teste-${id}`, nivelDeReforco: 1 as const }))
      const atributos = { ...inicial.personagem.atributos }
      atributos[atributo] += 14; atributos.vitalidade += 10
      let partida: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem, nivel: 25, atributos,
        inventario: [{ idDaDefinicao: POCAO, quantidade: 5 }],
        itensDeEquipamento: [...inicial.personagem.itensDeEquipamento, ...pecas],
        equipamento: { ...inicial.personagem.equipamento, ...Object.fromEntries(pecas.map(peca => [obterDefinicaoDeEquipamento(peca.idDaDefinicao)!.espaco, peca.idDaInstancia])) } },
        masmorra: { ...inicial.masmorra, contratoAceito: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil', 'normal'] } }
      partida = ensinarEEquiparHabilidadesDeCombate(partida, obterConjuntoDeHabilidadesAntesDaMasmorra(classe.id), agora)
      partida = configurarEspacoDeConsumivelDeCombate(partida, 0, POCAO, 'vida', 50, agora)
      const vitorias = Array.from({ length: 60 }, (_, i) => concluir(partida, DUN_LIATH_DIFICIL, (i + 1) * 104729)).filter(Boolean).length
      expect(vitorias, `${classe.nome}: ${vitorias} de 60`).toBeGreaterThanOrEqual(24)
    }
  })
  it('a Impossível derruba o equipamento da guarnição e cede ao equipamento avançado', () => {
    const lutar = (nivel: number, reforcado: boolean, arma = 'arma.guarnicao-espada') => {
      const inicial = nova(CLASSES_DE_PERSONAGEM.find(item => item.id === 'guerreiro'))
      const pecas = reforcado
        ? [arma, 'armadura.stan-bracadeiras-rebitadas', 'armadura.guarnicao-botas', 'armadura.guarnicao-elmo', 'armadura.guarnicao-perneiras', 'armadura.dair-peitoral-hibrido', 'escudo.vigia-escudo']
        : [arma, 'armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'armadura.guarnicao-elmo', 'armadura.guarnicao-perneiras', 'armadura.iarann-couraca', 'escudo.vigia-escudo']
      const itens = pecas.map(id => ({ idDaDefinicao: id, idDaInstancia: `teste-${id}`, nivelDeReforco: reforcado ? 2 as const : 1 as const }))
      const pontos = nivel - 1
      const atributos = { ...inicial.personagem.atributos }
      atributos.vitalidade += Math.ceil(pontos * 0.4); atributos.vigor += Math.floor(pontos * 0.1); atributos.forca += pontos - Math.ceil(pontos * 0.4) - Math.floor(pontos * 0.1)
      let partida: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem, nivel, atributos, itensDeEquipamento: itens,
        inventario: [{ idDaDefinicao: 'item.comida.doingean-maros', quantidade: 10 }],
        equipamento: Object.fromEntries(itens.map(item => [obterDefinicaoDeEquipamento(item.idDaDefinicao)!.espaco, item.idDaInstancia])) },
        masmorra: { ...inicial.masmorra, contratoAceito: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil', 'normal', 'dificil'] } }
      partida = ensinarEEquiparHabilidadesDeCombate(partida, obterConjuntoDeHabilidadesAntesDaMasmorra('guerreiro'), agora)
      partida = configurarEspacoDeConsumivelDeCombate(partida, 0, 'item.comida.doingean-maros', 'vida', 50, agora)
      return Array.from({ length: 30 }, (_, i) => concluir(partida, DUN_LIATH_IMPOSSIVEL, (i + 1) * 104729)).filter(Boolean).length
    }
    expect(lutar(25, false)).toBe(0)
    expect(lutar(45, true)).toBeGreaterThanOrEqual(20)
    const antes = lutar(35, false)
    const depois = lutar(35, false, 'arma.grianchloch-espada')
    expect(depois, `Espada de Grianchloch: ${antes} para ${depois} de 30`).toBeGreaterThan(antes)
  })
})

describe('equipamentos', () => {
  it('toda peça do catálogo tem de onde vir: classe, presente, loja, forja, caminhos ou masmorras', () => {
    const fontes = new Set<string>([
      ...CLASSES_DE_PERSONAGEM.flatMap(classe => Object.values(classe.equipamentosIniciais)),
      ...PRESENTES_INICIAIS.flatMap(presente => presente.concessoes.flatMap(item => item.tipo === 'equipamento' ? [item.idDaDefinicao] : [])),
      ...OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.map(oferta => oferta.produto.idDaDefinicao),
      ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap(receita => receita.saida.tipo === 'equipamento' ? [receita.saida.idDaDefinicao] : []),
      ...Object.values(SAQUES).flatMap(saque => saque.itens.flatMap(item => item.equipamento ? [item.idDaDefinicao] : [])),
      'escudo.ultimo-vigia', 'reliquia.selo-de-dun-liath', // primeira vitória na Difícil e Arquivo Selado
      ...Object.values(CILL_BHAITE.saques).flatMap(({ peca }) => peca?.ids ?? []), ...Object.values(CILL_BHAITE.premios).map(({ idDaDefinicao }) => idDaDefinicao),
    ])
    const inicial = nova(CLASSES_DE_PERSONAGEM.find(item => item.id === 'guerreiro'))
    const forte: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem, nivel: 99,
      atributos: { vitalidade: 200, mente: 20, vigor: 60, forca: 200, destreza: 60, inteligencia: 5, fe: 5 },
      inventario: [{ idDaDefinicao: 'item.chave.enferrujada', quantidade: 1 }] }, masmorra: { ...inicial.masmorra, contratoAceito: true } }
    for (let semente = 1; semente <= 300; semente++) {
      const fim = concluir(forte, DUN_LIATH_FACIL, semente * 7919)
      for (const item of fim ? fim.masmorra.expedicaoAtiva!.equipamentosDaExpedicao : []) fontes.add(item.idDaDefinicao)
    }
    expect(DEFINICOES_DE_EQUIPAMENTO.map(item => item.id).filter(id => !fontes.has(id))).toEqual([])
  })
})

