/** Cill Bháite, a segunda masmorra: abertura, água, prêmios, chefe, variação e equilíbrio. */
import { describe, expect, it } from 'vitest'
import {
  adaptarInimigoParaDificuldade, aguaPermiteEntrar, CILL_BHAITE, configurarEspacoDeConsumivelDeCombate, criarPartidaLocal, DIFICULDADES_DE_DUN_LIATH, DUN_LIATH, ECO_DO_SINO, ensinarEEquiparHabilidadesDeCombate,
  escolherCaminhoNaMasmorra, extrairExpedicaoDaMasmorra, gerarMosteiro, iniciarMasmorra, iniciarReceitaDeFabricacao, obterDificuldadesDesbloqueadasDaMasmorra, obterEventoDaMasmorra, obterLugarDaMasmorra, podeEntrarNaSala,
  receitaEstaLiberada, resolverSalaDaMasmorra, simularCombate, concederPacotesPorMarcos, type DefinicaoDeMasmorra, type DefinicaoDeSalaDaMasmorra, type NivelDaAgua, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  atualizarCodiceEConquistas, CILL_BHAITE_DIFICIL, CILL_BHAITE_FACIL, CILL_BHAITE_NORMAL, CLASSES_DE_PERSONAGEM, DEFINICOES_DE_EQUIPAMENTO, DUN_LIATH_FACIL, INIMIGOS, MASMORRAS, obterConjuntoDeHabilidadesAntesDaMasmorra,
  obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeMasmorra, PRESENTES_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO,
} from '../indice'

const agora = '2026-12-27T12:00:00.000Z'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeMasmorra }
const POCAO = 'item.consumivel.campo-preparacao'
const PREPARO = {
  guerreiro: ['forca', 'arma.guarnicao-espada'], mago: ['inteligencia', 'arma.campanha-cajado'], cacador: ['destreza', 'arma.patrulha-arco'],
  acolito: ['fe', 'arma.bastiao-maca'], ladino: ['destreza', null], errante: ['forca', 'arma.vigia-lanca'],
} as const

/** Herói com o traje da guarnição +1, o que se tem ao sair de Dún Liath. */
function heroi(classe: (typeof CLASSES_DE_PERSONAGEM)[number], nivel: number, extras: string[] = [], nivelDeReforco: 0 | 1 = 1): PartidaLocal {
  const [atributo, arma] = PREPARO[classe.id]
  const inicial = criarPartidaLocal({ idDaPartida: 'mosteiro', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: classe, presente: PRESENTES_INICIAIS[0]! })
  const pecas = ['armadura.guarnicao-elmo', 'armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'armadura.guarnicao-perneiras', ...(arma ? [arma] : []), ...extras]
    .map(id => ({ idDaDefinicao: id, idDaInstancia: `teste-${id}`, nivelDeReforco }))
  const atributos = { ...inicial.personagem.atributos }
  atributos[atributo] += Math.round((nivel - 1) * 0.58); atributos.vitalidade += Math.round((nivel - 1) * 0.42)
  const partida: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem, nivel, atributos, inventario: [{ idDaDefinicao: POCAO, quantidade: 5 }],
    itensDeEquipamento: [...inicial.personagem.itensDeEquipamento, ...pecas],
    equipamento: { ...inicial.personagem.equipamento, ...Object.fromEntries(pecas.map(peca => [obterDefinicaoDeEquipamento(peca.idDaDefinicao)!.espaco, peca.idDaInstancia])) } },
    masmorra: { ...inicial.masmorra, contratoAceito: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil'] } }
  return configurarEspacoDeConsumivelDeCombate(ensinarEEquiparHabilidadesDeCombate(partida, obterConjuntoDeHabilidadesAntesDaMasmorra(classe.id), agora), 0, POCAO, 'vida', 50, agora)
}
const guerreiro = CLASSES_DE_PERSONAGEM.find(({ id }) => id === 'guerreiro')!
const forte = () => { const base = heroi(guerreiro, 60); return { ...base, personagem: { ...base.personagem, atributos: { ...base.personagem.atributos, vitalidade: 400, forca: 400 } } } }
const sala = (id: string, masmorra: DefinicaoDeMasmorra = CILL_BHAITE_FACIL) => masmorra.salas.find(item => item.id === id)!

/** Percorre o mosteiro com as duas águas dadas; devolve a partida na última sala, ou null na derrota. */
function percorrer(inicial: PartidaLocal, masmorra: DefinicaoDeMasmorra, aguas: readonly [NivelDaAgua, NivelDaAgua], semente: number, ate = 'sala.mosteiro.campanario') {
  let partida = iniciarMasmorra(inicial, masmorra, semente, agora)
  for (let passo = 0, comporta = 0; passo < 25; passo++) {
    const atual = sala(partida.masmorra.expedicaoAtiva!.idDaSalaAtual, masmorra)
    const doNivel = obterEventoDaMasmorra(atual.idDoEvento)?.escolhas.find(({ agua }) => agua && agua === aguas[comporta])
    if (doNivel) comporta++
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, agora, doNivel ? { idDaEscolha: doNivel.id } : {}).partida
    if (!partida.masmorra.expedicaoAtiva) return null
    if (atual.id === ate) return partida
    const abertas = atual.idsDasProximasSalas.filter(id => podeEntrarNaSala(partida, sala(id, masmorra)))
    expect(abertas, atual.id).toHaveLength(1)
    partida = escolherCaminhoNaMasmorra(partida, masmorra, abertas[0]!, agora)
  }
  throw new Error('A rota não chegou ao fim.')
}
const ROTAS = [['baixa', 'baixa'], ['baixa', 'alta'], ['alta', 'baixa'], ['alta', 'alta']] as const

describe('abertura', () => {
  it('abre depois do Fácil de Dún Liath, e cada dificuldade depende da anterior no próprio mosteiro', () => {
    const { masmorra } = forte()
    expect(obterDificuldadesDesbloqueadasDaMasmorra({ ...masmorra, dunLiathFacilConquistado: false }, 'cill-bhaite')).toEqual([])
    expect(obterDificuldadesDesbloqueadasDaMasmorra({ ...masmorra, dificuldadesConcluidas: ['facil', 'normal', 'dificil'] }, 'cill-bhaite')).toEqual(['facil'])
    expect(obterDificuldadesDesbloqueadasDaMasmorra({ ...masmorra, dificuldadesDoMosteiro: ['facil'] }, 'cill-bhaite')).toEqual(['facil', 'normal'])
    expect(() => iniciarMasmorra({ ...forte(), masmorra: { ...masmorra, dunLiathFacilConquistado: false } }, CILL_BHAITE_FACIL, 1, agora)).toThrow('Dún Liath')
    expect(() => iniciarMasmorra(forte(), CILL_BHAITE_NORMAL, 1, agora)).toThrow('dificuldade anterior')
  })
})

describe('água', () => {
  it('as quatro combinações chegam ao chefe por 15 salas ou menos, sem beco', () => {
    const salas = ROTAS.map(rota => percorrer(forte(), CILL_BHAITE_FACIL, rota, 7)!.masmorra.expedicaoAtiva!)
    for (const { idsDasSalasVisitadas, fragmentoDoTratadoRecuperado, concluido } of salas) {
      expect(idsDasSalasVisitadas.length).toBeGreaterThanOrEqual(13)
      expect(idsDasSalasVisitadas.length).toBeLessThanOrEqual(15)
      expect(fragmentoDoTratadoRecuperado && concluido).toBe(true)
    }
    expect(new Set(salas.map(({ idsDasSalasVisitadas }) => idsDasSalasVisitadas.join())).size).toBe(4)
  })
  it('a comporta exige uma escolha, e a porta errada continua fechada', () => {
    const naComporta = percorrer(forte(), CILL_BHAITE_FACIL, ROTAS[0], 3, 'sala.mosteiro.portaria')!
    const dentro = escolherCaminhoNaMasmorra(naComporta, CILL_BHAITE_FACIL, 'sala.mosteiro.claustro', agora)
    expect(() => resolverSalaDaMasmorra(dentro, CILL_BHAITE_FACIL, catalogo, agora)).toThrow('água')
    const { partida } = resolverSalaDaMasmorra(dentro, CILL_BHAITE_FACIL, catalogo, agora, { idDaEscolha: 'baixar' })
    expect(partida.masmorra.expedicaoAtiva!.agua).toBe('baixa')
    expect(partida.masmorra.expedicaoAtiva!.recursos.folego).toBeLessThan(dentro.masmorra.expedicaoAtiva!.recursos.folego)
    expect(() => escolherCaminhoNaMasmorra(partida, CILL_BHAITE_FACIL, 'sala.mosteiro.passarela', agora)).toThrow('Sem água')
  })
  it('sem registro, a água conta como alta', () => {
    expect(aguaPermiteEntrar(null, { agua: 'alta' })).toBe(true)
    expect(aguaPermiteEntrar(null, { agua: 'baixa' })).toBe(false)
  })
  it('nenhuma sala do mosteiro diz quem fechou as comportas', () => {
    const textos = [...CILL_BHAITE_FACIL.salas.map(item => (item as DefinicaoDeSalaDaMasmorra).descricao ?? ''), ...['comporta-do-claustro', 'comporta-da-nave', 'marca-da-cheia'].map(id => obterEventoDaMasmorra(id)!.descricao)]
    expect(textos.filter(texto => /quem\s?(fechou)?\?/i.test(texto)).length).toBeGreaterThanOrEqual(2)
  })
})

describe('prêmios', () => {
  it('cada dificuldade paga uma vez, sem mexer no que é de Dún Liath', () => {
    let partida = forte()
    for (const dificuldade of DIFICULDADES_DE_DUN_LIATH) {
      const fim = percorrer(partida, MASMORRAS.find(item => item.id === `masmorra.cill-bhaite.${dificuldade}`)!, ROTAS[1], 11)
      expect(fim, dificuldade).not.toBeNull()
      const pacotes = partida.cartas.pacotesDisponiveis
      partida = concederPacotesPorMarcos(extrairExpedicaoDaMasmorra(fim!, agora))
      expect(partida.cartas.pacotesDisponiveis, dificuldade).toBeGreaterThan(pacotes)
    }
    expect(partida.masmorra.dificuldadesDoMosteiro).toEqual([...DIFICULDADES_DE_DUN_LIATH])
    expect(partida.masmorra.dificuldadesConcluidas).toEqual(['facil'])
    expect(partida.masmorra.contratoConcluido).toBe(false)
    const pecas = [...partida.personagem.itensDeEquipamento, ...partida.personagem.banco.itensDeEquipamento].map(item => item.idDaDefinicao)
    for (const id of ['escudo.da-comporta', 'reliquia.sino-mudo']) expect(pecas.filter(peca => peca === id), id).toHaveLength(1)
    const { desafios, codice } = atualizarCodiceEConquistas(partida)
    for (const dificuldade of DIFICULDADES_DE_DUN_LIATH) expect(desafios.idsConcluidos).toContain(`conquista.mosteiro-${dificuldade}`)
    expect(codice.idsDescobertos).toContain('masmorra.masmorra.cill-bhaite.facil')
  })
  it('o Anel da Maré pede o Normal do mosteiro, não o de Dún Liath', () => {
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(({ id }) => id === 'receita.forja.anel-da-mare')!
    const base = forte()
    const comDunLiath = { ...base, masmorra: { ...base.masmorra, dificuldadesConcluidas: ['facil' as const, 'normal' as const] } }
    expect(receitaEstaLiberada(comDunLiath, receita)).toBe(false)
    expect(() => iniciarReceitaDeFabricacao(comDunLiath, receita, agora)).toThrow('Cill Bháite')
    expect(receitaEstaLiberada({ ...base, masmorra: { ...base.masmorra, dificuldadesDoMosteiro: ['facil', 'normal'] } }, receita)).toBe(true)
  })
  it('toda peça e todo inimigo dos dois lugares existe no catálogo', () => {
    for (const lugar of [DUN_LIATH, CILL_BHAITE]) {
      const pecas = [...lugar.pecasDosEventos, ...Object.values(lugar.saques).flatMap(({ peca }) => peca?.ids ?? []), ...Object.values(lugar.premios).flatMap(premio => premio?.equipamento ? [premio.idDaDefinicao] : [])]
      for (const id of pecas) expect(obterDefinicaoDeEquipamento(id), id).not.toBeNull()
      for (const id of [...Object.keys(lugar.saques), ...lugar.chefe.fases]) expect(obterDefinicaoDeInimigo(id), id).not.toBeNull()
    }
    const doMosteiro = DEFINICOES_DE_EQUIPAMENTO.map(({ id }) => id).filter(id => /copista|arma\.mare/.test(id))
    const saem = new Set(Object.values(CILL_BHAITE.saques).flatMap(({ peca }) => peca?.ids ?? []))
    expect(doMosteiro.filter(id => !saem.has(id))).toEqual([])
    for (const { id } of INIMIGOS.filter(({ id }) => /baite|siocan|eascann|maor|clogaire/.test(id))) for (const dificuldade of ['normal', 'dificil', 'impossivel'] as const) {
      const base = obterDefinicaoDeInimigo(id)!
      expect(adaptarInimigoParaDificuldade(base, dificuldade).habilidades.length, id).toBeGreaterThan(base.habilidades.length)
    }
  })
  it('o Sino Mudo faz um golpe certeiro em cada quatro ecoar', () => {
    const com = (extras: string[]) => simularCombate(heroi(guerreiro, 30, extras), catalogo, 'inimigo.maor', 5).registro.filter(({ agente, dano }) => agente === 'jogador' && dano)
    const golpes = com(['reliquia.sino-mudo'])
    expect(golpes.map(({ mensagem }) => mensagem.includes('Eco do Sino'))).toEqual(golpes.map((_, i) => (i + 1) % ECO_DO_SINO.golpes === 0))
    expect(com([]).some(({ mensagem }) => mensagem.includes('Eco do Sino'))).toBe(false)
  })
})

describe('variação', () => {
  it('a mesma semente repete o mosteiro; salas, saídas e comportas nunca mudam', () => {
    const mapas = Array.from({ length: 60 }, (_, i) => gerarMosteiro(CILL_BHAITE_DIFICIL, i * 7919))
    expect(gerarMosteiro(CILL_BHAITE_DIFICIL, 7919)).toEqual(mapas[1])
    const forma = (mapa: DefinicaoDeMasmorra) => mapa.salas.map(({ id, tipo, idsDasProximasSalas, agua }) => ({ id, tipo, idsDasProximasSalas, agua }))
    for (const mapa of mapas) {
      expect(forma(mapa)).toEqual(forma(CILL_BHAITE_DIFICIL))
      expect(sala('sala.mosteiro.claustro', mapa).idDoEvento).toBe('comporta-do-claustro')
      expect(mapa.salas.filter(item => item.idDoEvento)).toHaveLength(3)
    }
    expect(new Set(mapas.map(mapa => sala('sala.mosteiro.copistas', mapa).idDaDefinicaoDoInimigo)).size).toBe(3)
  })
  it('mapa sem lugar conhecido continua valendo como Dún Liath', () => {
    expect(obterLugarDaMasmorra('masmorra.teste')).toBe(DUN_LIATH)
    expect(obterLugarDaMasmorra(DUN_LIATH_FACIL.id)).toBe(DUN_LIATH)
  })
})

describe('equilíbrio medido em 2026-12-27', () => {
  const vitorias = (classe: (typeof CLASSES_DE_PERSONAGEM)[number], nivel: number, reforco: 0 | 1 = 1) =>
    Array.from({ length: 40 }, (_, i) => percorrer(heroi(classe, nivel, [], reforco), i % 2 ? gerarMosteiro(CILL_BHAITE_FACIL, i) : CILL_BHAITE_FACIL, ROTAS[i % 4]!, (i + 1) * 104729)).filter(Boolean).length
  it('no nível 18, com o traje da guarnição, toda classe vence a maioria das tentativas no Fácil', () => {
    for (const classe of CLASSES_DE_PERSONAGEM) expect(vitorias(classe, 18), classe.nome).toBeGreaterThanOrEqual(24)
  })
  it('no nível 10, sem reforço, o mosteiro ainda derruba metade das classes', () => {
    expect(CLASSES_DE_PERSONAGEM.filter(classe => vitorias(classe, 10, 0) < 20).length).toBeGreaterThanOrEqual(3)
  })
})
