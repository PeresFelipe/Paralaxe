/** O quadro precisa caber no que a pessoa já abriu, nunca travar e sempre pagar o que promete. */
import { describe, expect, it } from 'vitest'
import {
  criarPartidaLocal, ehEntrega, entregarPedido, fecharQuadro, IDS_DOS_DISTRITOS, MOEDAS_DO_QUADRO_SEM_CARTAS, obterCopiasDaCarta, obterProgressoDoPedido, obterTipoDoProximoPacote, abrirPacoteDeCartas, PEDIDOS_POR_QUADRO,
  contarPedidosConcluidos, obterNivelMaximoDoDistrito, MODOS_DOS_PEDIDOS, type PartidaLocal, type PedidoDoQuadro,
} from '@paralaxe/dominio'
import {
  atualizarQuadroDePedidos, CAMINHOS, CARTAS, CLASSES_DE_PERSONAGEM, descreverPedido, MORADORES_DOS_PEDIDOS, obterPedidoMaisProximo, obterPrecoDeVendaDoItem, obterSubstitutoDoPedido, pedidoEstaPronto,
  PRESENTES_INICIAIS, trocarPedidoDoQuadro,
} from '../indice'

const agora = '2026-12-25T12:00:00.000Z'
const nova = criarPartidaLocal({ idDaPartida: 'quadro', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const noNivel = (oficio: number, heroi = 1, caminhos = 1): PartidaLocal => ({
  ...nova, personagem: { ...nova.personagem, nivel: heroi },
  profissoes: Object.fromEntries(Object.entries(nova.profissoes).map(([id, valor]) => [id, { ...valor, nivel: oficio }])) as PartidaLocal['profissoes'],
  combate: { ...nova.combate, loboDerrotado: true, vitoriasPorInimigo: Object.fromEntries(CAMINHOS.slice(0, caminhos - 1).map(({ idDoChefe }) => [idDoChefe, 1])) },
})
const comMasmorra = (partida: PartidaLocal): PartidaLocal => ({ ...partida, masmorra: { ...partida.masmorra, dunLiathFacilConquistado: true } })
const abrir = (partida: PartidaLocal, quadrosFechados = 0) => atualizarQuadroDePedidos({ ...partida, pedidos: { quadrosFechados, trocaUsada: false, pedidos: [] } })
const pedidos = (partida: PartidaLocal) => partida.pedidos!.pedidos
const pedido = (partida: PartidaLocal, modo: PedidoDoQuadro['modo']) => pedidos(partida).find(item => item.modo === modo)!
const comItens = (partida: PartidaLocal, idDaDefinicao: string, quantidade: number): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem, inventario: [{ idDaDefinicao, quantidade }] } })
const concluirTres = (partida: PartidaLocal): PartidaLocal => ({ ...partida, pedidos: { ...partida.pedidos!, pedidos: pedidos(partida).map((item, i) => ({ ...item, concluido: i < 3 })) } })
const cartasCheias = (partida: PartidaLocal, tipo?: 'luta'): PartidaLocal => {
  const cheias = CARTAS.filter(({ espaco }) => !tipo || espaco === 'combate')
  return { ...partida, cartas: { ...partida.cartas, idsDasCartasObtidas: cheias.map(({ id }) => id), copiasPorCarta: Object.fromEntries(cheias.map(({ id }) => [id, 7])) } }
}

describe('abertura do quadro', () => {
  it('espera a primeira vitória na Estrada Baixa', () => {
    expect(atualizarQuadroDePedidos(nova)).toBe(nova)
    expect(pedidos(atualizarQuadroDePedidos(noNivel(1)))).toHaveLength(PEDIDOS_POR_QUADRO)
  })
  it('tem sempre cinco modos diferentes, com três possíveis sem depender de carta ou obra', () => {
    const casos = [noNivel(1), comMasmorra(noNivel(20, 12, 2)), cartasCheias(comMasmorra(noNivel(99, 60, 4)))]
    casos.push({ ...casos[2]!, legado: { ...nova.legado, distritos: Object.fromEntries(IDS_DOS_DISTRITOS.map(id => [id, obterNivelMaximoDoDistrito(id)])) as PartidaLocal['legado']['distritos'] } })
    for (const caso of casos) {
      const modos = pedidos(abrir(caso)).map(({ modo }) => modo)
      expect(new Set(modos).size).toBe(PEDIDOS_POR_QUADRO)
      expect(modos.filter(modo => modo !== 'carta' && modo !== 'obra').length).toBeGreaterThanOrEqual(3)
    }
  })
  it('não pede masmorra antes de Dún Liath nem criatura de caminho acima do nível', () => {
    const partida = abrir(noNivel(1, 3, 2))
    expect(pedidos(partida).some(({ modo }) => modo === 'masmorra')).toBe(false)
    expect(CAMINHOS[0]!.idsDosInimigos).toContain(pedido(partida, 'luta').alvo)
    expect(CAMINHOS[1]!.idsDosInimigos).toContain(pedido(abrir(noNivel(1, 5, 2)), 'luta').alvo)
  })
  it('todo pedido tem morador, texto claro e entrega de 3 a 23 minutos de trabalho, paga pelo preço do Mercado', () => {
    for (const nivel of [1, 10, 20, 30, 45, 60, 75, 90]) for (let quadro = 0; quadro < 8; quadro++) for (const item of pedidos(abrir(comMasmorra(noNivel(nivel)), quadro))) {
      expect(MORADORES_DOS_PEDIDOS[item.modo].nome).not.toBe('')
      expect(descreverPedido(item)).not.toMatch(/itens|uma criatura|undefined/)
      if (!ehEntrega(item) || item.modo === 'masmorra') continue
      const minutos = obterPrecoDeVendaDoItem(item.alvo)! * item.quantidade * 40 / 60
      expect(minutos, descreverPedido(item)).toBeGreaterThan(3)
      expect(minutos, descreverPedido(item)).toBeLessThan(23)
      expect(Math.abs(item.moedas - obterPrecoDeVendaDoItem(item.alvo)! * item.quantidade)).toBeLessThanOrEqual(0.5)
    }
  })
  it('todos os moradores aparecem em dois quadros seguidos', () => {
    const cheia = comMasmorra(noNivel(20, 12, 2))
    for (let quadro = 0; quadro < 14; quadro++) {
      const modos = [quadro, quadro + 1].flatMap(numero => pedidos(abrir(cheia, numero)).map(({ modo }) => modo))
      expect(new Set(modos), `quadro ${quadro}`).toEqual(new Set(MODOS_DOS_PEDIDOS))
    }
  })
  it('não repete a criatura do quadro anterior', () => {
    expect(pedido(abrir(noNivel(1), 0), 'luta').alvo).not.toBe(pedido(abrir(noNivel(1), 1), 'luta').alvo)
  })
})

describe('Prestígio com o quadro aberto', () => {
  it('troca o que ficou fora de alcance, guarda o que já foi feito e não gasta a troca', () => {
    for (let quadro = 0; quadro < 7; quadro += 1) {
      const aberto = abrir(comMasmorra(noNivel(99, 60, 4)), quadro)
      const feito = { ...aberto, pedidos: { ...aberto.pedidos!, pedidos: pedidos(aberto).map((item, i) => ({ ...item, concluido: i === 0 })) } }
      expect(atualizarQuadroDePedidos(feito)).toBe(feito)
      const base = noNivel(1, 1, 4)
      const depois = atualizarQuadroDePedidos({ ...feito, personagem: { ...feito.personagem, nivel: 1 }, profissoes: base.profissoes })
      expect(pedidos(depois).map(({ modo }) => modo)).toEqual(pedidos(feito).map(({ modo }) => modo))
      expect(pedidos(depois)[0]).toEqual(pedidos(feito)[0])
      expect(depois.pedidos!.trocaUsada).toBe(false)
      const luta = pedidos(depois).find(({ modo, concluido }) => modo === 'luta' && !concluido)
      if (luta) expect(CAMINHOS[0]!.idsDosInimigos).toContain(luta.alvo)
      expect(atualizarQuadroDePedidos(depois)).toBe(depois)
    }
  })
  it('não troca o que a pessoa já tem guardado para entregar', () => {
    const aberto = Array.from({ length: 7 }, (_, i) => abrir(noNivel(99, 60), i)).find(partida => pedido(partida, 'coleta'))!
    const alvo = pedido(aberto, 'coleta')
    const depois = atualizarQuadroDePedidos({ ...comItens(aberto, alvo.alvo, alvo.quantidade), profissoes: nova.profissoes })
    expect(pedido(depois, 'coleta')).toEqual(alvo)
  })
})

describe('conclusão', () => {
  it('a entrega conta o que já está na bolsa e no banco, retira só o pedido e paga uma vez', () => {
    const partida = abrir(noNivel(1))
    const { alvo, quantidade, moedas } = pedido(partida, 'comida')
    const comEstoque = comItens(partida, alvo, quantidade - 5)
    expect(() => entregarPedido(comEstoque, 'comida', agora)).toThrow('Ainda falta')
    const completo: PartidaLocal = { ...comEstoque, personagem: { ...comEstoque.personagem, banco: { ...nova.personagem.banco, inventario: [{ idDaDefinicao: alvo, quantidade: 8 }] } } }
    expect(pedidoEstaPronto(completo, pedido(completo, 'comida'))).toBe(true)
    const entregue = entregarPedido(completo, 'comida', agora)
    expect(entregue.personagem.inventario).toEqual([])
    expect(entregue.personagem.banco.inventario).toEqual([{ idDaDefinicao: alvo, quantidade: 3 }])
    expect(entregue.personagem.ouro - partida.personagem.ouro).toBe(moedas)
    expect(() => entregarPedido(entregue, 'comida', agora)).toThrow('já foi concluído')
  })
  it('luta, carta e obra contam a partir da abertura e se concluem sozinhas, pagando uma vez', () => {
    const inicial = noNivel(1)
    const partida = abrir({ ...inicial, combate: { ...inicial.combate, vitoriasPorInimigo: { 'inimigo.galinha': 50 } },
      cartas: { ...inicial.cartas, idsDasCartasObtidas: [CARTAS[0]!.id], copiasPorCarta: { [CARTAS[0]!.id]: 1 } } })
    const { alvo, quantidade } = pedido(partida, 'luta')
    expect(alvo).toBe('inimigo.galinha')
    expect(obterProgressoDoPedido(partida, pedido(partida, 'luta'))).toBe(0)
    expect(atualizarQuadroDePedidos(partida)).toBe(partida)
    const feita = atualizarQuadroDePedidos({ ...partida,
      combate: { ...partida.combate, vitoriasPorInimigo: { [alvo]: 50 + quantidade } },
      cartas: { ...partida.cartas, copiasPorCarta: { [CARTAS[0]!.id]: 2 } },
      legado: { ...partida.legado, distritos: { ...partida.legado.distritos, praca: 1 } } })
    expect(contarPedidosConcluidos(feita)).toBe(3)
    expect(feita.personagem.ouro - partida.personagem.ouro).toBe(45)
    expect(atualizarQuadroDePedidos(feita)).toBe(feita)
  })
})

describe('troca e fechamento', () => {
  it('troca uma vez por quadro por um modo que não estava nele', () => {
    const partida = abrir(noNivel(1))
    const trocada = trocarPedidoDoQuadro(partida, 'carta', agora)
    expect(pedidos(trocada).map(({ modo }) => modo)).toEqual(['comida', 'luta', 'metalurgia', 'obra', 'coleta'])
    expect(obterSubstitutoDoPedido(trocada, 'obra')).toBeNull()
    expect(() => trocarPedidoDoQuadro(trocada, 'obra', agora)).toThrow()
  })
  it('sem modo livre, troca o alvo', () => {
    const cheia = cartasCheias(comMasmorra(noNivel(99, 60, 4)))
    const partida = abrir({ ...cheia, legado: { ...nova.legado, distritos: Object.fromEntries(IDS_DOS_DISTRITOS.map(id => [id, obterNivelMaximoDoDistrito(id)])) as PartidaLocal['legado']['distritos'] } })
    const novo = obterSubstitutoDoPedido(partida, 'luta')!
    expect(novo.modo).toBe('luta')
    expect(novo.alvo).not.toBe(pedido(partida, 'luta').alvo)
  })
  it('fecha com três, dá o pacote escolhido e abre o próximo', () => {
    const partida = abrir(noNivel(1))
    expect(() => fecharQuadro(partida, 'luta', CARTAS, agora)).toThrow('Conclua 3')
    const fechada = atualizarQuadroDePedidos(fecharQuadro(concluirTres(partida), 'luta', CARTAS, agora))
    expect(fechada.pedidos).toMatchObject({ quadrosFechados: 1, trocaUsada: false })
    expect(contarPedidosConcluidos(fechada)).toBe(0)
    expect(fechada.cartas.pacotesDisponiveis).toBe(partida.cartas.pacotesDisponiveis + 1)
    expect(obterTipoDoProximoPacote(fechada)).toBe('luta')
  })
  it('o pacote escolhido só traz cartas do tipo, enquanto houver', () => {
    for (const tipo of ['luta', 'oficio'] as const) for (let semente = 1; semente < 30; semente++) {
      const fechada = fecharQuadro(concluirTres(abrir(noNivel(1))), tipo, CARTAS, agora)
      const { partida, reveladas } = abrirPacoteDeCartas({ ...fechada, cartas: { ...fechada.cartas, idsDasCartasObtidas: [CARTAS[0]!.id], copiasPorCarta: { [CARTAS[0]!.id]: 1 } } }, CARTAS, semente, agora)
      expect(reveladas).toHaveLength(3)
      expect(reveladas.every(({ carta }) => (carta.espaco === 'combate') === (tipo === 'luta'))).toBe(true)
      expect(partida.cartas.pacotesEscolhidos).toEqual({ oficio: 0, luta: 0 })
      expect(partida.cartas.pacotesDisponiveis).toBe(1)
    }
    const quase = cartasCheias(fecharQuadro(concluirTres(abrir(noNivel(1))), 'luta', CARTAS, agora), 'luta')
    const { reveladas, partida } = abrirPacoteDeCartas(quase, CARTAS, 7, agora)
    expect(reveladas).toHaveLength(3)
    expect(obterCopiasDaCarta(partida, 'carta.combate.golpe-firme')).toBe(7)
  })
  it('com as cartas do tipo no máximo, paga moedas', () => {
    const partida = concluirTres(cartasCheias(abrir(noNivel(1)), 'luta'))
    expect(fecharQuadro(partida, 'luta', CARTAS, agora).personagem.ouro - partida.personagem.ouro).toBe(MOEDAS_DO_QUADRO_SEM_CARTAS)
    expect(fecharQuadro(partida, 'oficio', CARTAS, agora).cartas.pacotesDisponiveis).toBe(partida.cartas.pacotesDisponiveis + 1)
  })
})

describe('pedido mais perto de terminar', () => {
  it('escolhe pelo que falta e ignora o que já foi feito', () => {
    const semPacote = noNivel(1)
    const partida = abrir({ ...semPacote, cartas: { ...semPacote.cartas, pacotesDisponiveis: 0 } })
    expect(obterPedidoMaisProximo(partida)?.modo).toBe('comida')
    const { alvo, quantidade } = pedido(partida, 'coleta')
    expect(obterPedidoMaisProximo(comItens(partida, alvo, quantidade - 1))?.modo).toBe('coleta')
    expect(obterPedidoMaisProximo({ ...partida, cartas: { ...partida.cartas, pacotesDisponiveis: 1 } })?.modo).toBe('carta')
    expect(obterPedidoMaisProximo(concluirTres(partida))?.modo).toBe('obra')
  })
})
