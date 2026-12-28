/** Protege os caminhos da Aventura: catálogo coerente, saque entregue como a tela promete e lutas vencíveis no nível sugerido. */
import { describe, expect, it } from 'vitest'
import {
  LIMITE_DE_PILHA_DE_MATERIAIS_V01, caminhoEstaAberto, concluirLutaNoCaminho, contarVitorias, criarPartidaLocal, ensinarEEquiparHabilidadesDeCombate, obterLimiteDeEspacosDoBanco, obterLimiteDeEspacosDoInventario, obterVitoriasAteAGarantia, obterVitoriasDaGarantia,
  simularCombate, sortearSaque, type AtributosDoPersonagem, type IdDaClasseDoPersonagem, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  atualizarQuadroDePedidos, CAMINHOS, CLASSES_DE_PERSONAGEM, EQUIPAMENTOS_DOS_CAMINHOS, ESPOLIOS_DOS_CAMINHOS, INIMIGOS_DOS_CAMINHOS, PRESENTES_INICIAIS, SAQUES, obterConjuntoDeHabilidadesAntesDaMasmorra,
  obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem, obterSaque,
} from '../indice'

const agora = '2026-12-24T12:00:00.000Z'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate }
const nova = (classe: (typeof CLASSES_DE_PERSONAGEM)[number] = CLASSES_DE_PERSONAGEM[0]) => criarPartidaLocal({ idDaPartida: 'caminhos', criadoEm: agora,
  versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: classe, presente: PRESENTES_INICIAIS[0]! })
const vencer = (partida: PartidaLocal, id: string, semente = 1) => {
  const luta = simularCombate(partida, catalogo, id, semente)
  return concluirLutaNoCaminho(partida, id, obterSaque(id), { ...luta, desfecho: 'vitoria' }, agora)
}
const quantidade = (partida: PartidaLocal, id: string) => partida.personagem.inventario.find(item => item.idDaDefinicao === id)?.quantidade ?? 0

describe('catálogo dos caminhos', () => {
  it('cada criatura existe, vive em um só lugar e tem saque que o Mercado compra', () => {
    const ids = CAMINHOS.flatMap(caminho => [...caminho.idsDosInimigos])
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(ids)).toEqual(new Set(Object.keys(SAQUES)))
    expect(new Set(ids)).toEqual(new Set([...INIMIGOS_DOS_CAMINHOS.map(inimigo => inimigo.id), 'inimigo.estrada-lobo']))
    for (const id of ids) {
      expect(obterDefinicaoDeInimigo(id), id).not.toBeNull()
      for (const item of obterSaque(id).itens) {
        expect(item.equipamento ? obterPrecoDeVendaDoEquipamento(item.idDaDefinicao) : obterPrecoDeVendaDoItem(item.idDaDefinicao), item.idDaDefinicao).toBeGreaterThan(0)
      }
    }
  })
  it('todo espólio e toda peça sai de alguma criatura', () => {
    const saem = new Set(Object.values(SAQUES).flatMap(saque => saque.itens.map(item => item.idDaDefinicao)))
    for (const { id } of [...ESPOLIOS_DOS_CAMINHOS, ...EQUIPAMENTOS_DOS_CAMINHOS]) expect(saem.has(id), id).toBe(true)
  })
  it('o chefe de cada lugar abre o seguinte', () => {
    expect(CAMINHOS[0]!.idDoInimigoQueAbre).toBeNull()
    CAMINHOS.forEach((caminho, indice) => {
      expect(caminho.idsDosInimigos).toContain(caminho.idDoChefe)
      if (indice > 0) expect(caminho.idDoInimigoQueAbre).toBe(CAMINHOS[indice - 1]!.idDoChefe)
    })
  })
})

describe('vitória em um caminho', () => {
  it('soma a vitória e paga o prêmio da primeira só uma vez', () => {
    const primeira = vencer(nova(), 'inimigo.porco')
    const segunda = vencer(primeira.partida, 'inimigo.porco')
    expect([primeira.primeiraVitoria, segunda.primeiraVitoria]).toEqual([true, false])
    expect(primeira.xp - segunda.xp).toBe(20)
    expect(primeira.moedas - segunda.moedas).toBe(6)
    let nivel = nova()
    for (let i = 0; i < 60; i++) nivel = vencer(nivel, 'inimigo.porco', i).partida
    expect(nivel.personagem.nivel).toBeGreaterThan(1)
    expect(contarVitorias(segunda.partida, 'inimigo.porco')).toBe(2)
  })
  it('o lobo mantém o prêmio da introdução e abre o Bosque, também em partidas antigas', () => {
    const bosque = CAMINHOS.find(({ id }) => id === 'bosque')!
    const inicial = nova()
    expect(caminhoEstaAberto(inicial, bosque)).toBe(false)
    const { partida, moedas } = vencer(inicial, 'inimigo.estrada-lobo')
    expect(moedas).toBe(40)
    expect(caminhoEstaAberto(partida, bosque)).toBe(true)
    const antiga: PartidaLocal = { ...inicial, combate: { ...inicial.combate, loboDerrotado: true } }
    expect(caminhoEstaAberto(antiga, bosque)).toBe(true)
    expect(contarVitorias(vencer(antiga, 'inimigo.estrada-lobo').partida, 'inimigo.estrada-lobo')).toBe(2)
  })
  it('derrota não dá saque nem conta vitória', () => {
    const luta = simularCombate(nova(), catalogo, 'inimigo.dragao', 3)
    expect(luta.desfecho).toBe('derrota')
    const fim = concluirLutaNoCaminho(nova(), 'inimigo.dragao', obterSaque('inimigo.dragao'), luta, agora)
    expect(fim.itens).toEqual([])
    expect(fim.moedas).toBeLessThanOrEqual(0)
    expect(contarVitorias(fim.partida, 'inimigo.dragao')).toBe(0)
  })
  it('entrega cada item e cada peça sorteada', () => {
    const semente = Array.from({ length: 500 }, (_, i) => i).find(i => sortearSaque(obterSaque('inimigo.estrada-lobo'), i).itens.length === 2)!
    const inicial = nova()
    const fim = vencer(inicial, 'inimigo.estrada-lobo', semente)
    expect(fim.itens.map(item => item.idDaDefinicao)).toEqual(['item.espolio.couro', 'caminho.colar-de-presas'])
    expect(quantidade(fim.partida, 'item.espolio.couro')).toBe(1)
    expect(fim.partida.personagem.itensDeEquipamento.at(-1)?.idDaDefinicao).toBe('caminho.colar-de-presas')
    expect(fim.partida.personagem.proximaSequenciaDeEquipamento).toBe(inicial.personagem.proximaSequenciaDeEquipamento + 1)
  })
  it('com a bolsa cheia, o saque vai para o banco; com os dois cheios, a vitória vale e a tela sabe o que ficou para trás', () => {
    const inicial = nova()
    const cheia: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem,
      inventario: Array.from({ length: obterLimiteDeEspacosDoInventario(inicial) }, (_, i) => ({ idDaDefinicao: `item.teste-${i}`, quantidade: 1 })) } }
    const semente = Array.from({ length: 500 }, (_, i) => i).find(i => sortearSaque(obterSaque('inimigo.galinha'), i).itens.length === 1)!
    const guardada = vencer(cheia, 'inimigo.galinha', semente)
    expect(guardada.itens).toEqual([{ idDaDefinicao: 'item.espolio.pena', quantidade: 1, equipamento: false }])
    expect(guardada.noBanco).toEqual(guardada.itens)
    expect(guardada.partida.personagem.banco.inventario).toEqual([{ idDaDefinicao: 'item.espolio.pena', quantidade: 1 }])
    const semLugar: PartidaLocal = { ...cheia, personagem: { ...cheia.personagem, banco: { itensDeEquipamento: [],
      inventario: Array.from({ length: obterLimiteDeEspacosDoBanco(inicial) }, (_, i) => ({ idDaDefinicao: `item.guardado-${i}`, quantidade: 1 })) } } }
    const fim = vencer(semLugar, 'inimigo.galinha', semente)
    expect(fim.itens).toEqual([])
    expect(fim.deixados).toEqual([{ idDaDefinicao: 'item.espolio.pena', quantidade: 1, equipamento: false }])
    expect(contarVitorias(fim.partida, 'inimigo.galinha')).toBe(1)
    const quase: PartidaLocal = { ...inicial, personagem: { ...inicial.personagem, inventario: [{ idDaDefinicao: 'item.espolio.pena', quantidade: LIMITE_DE_PILHA_DE_MATERIAIS_V01 }] } }
    expect(quantidade(vencer(quase, 'inimigo.galinha', semente).partida, 'item.espolio.pena')).toBe(LIMITE_DE_PILHA_DE_MATERIAIS_V01)
  })
  it('a peça rara sai com certeza na vitória prometida, uma vez, mesmo sem espaço e sem gastar Ânimo', () => {
    for (const [id, saque] of Object.entries(SAQUES)) for (const item of saque.itens.filter(({ equipamento }) => equipamento)) {
      const intervalo = obterVitoriasDaGarantia(item)
      const com = (vitorias: number, extra: Partial<PartidaLocal> = {}): PartidaLocal => {
        const base = nova()
        return { ...base, ...extra, combate: { ...base.combate, loboDerrotado: vitorias > 0, vitoriasPorInimigo: { [id]: vitorias } } }
      }
      const azar = Array.from({ length: 500 }, (_, i) => i).find(i => sortearSaque(saque, i).moedas === 0 && sortearSaque(saque, i).itens.length === 0) ?? -1
      const semente = azar >= 0 ? azar : Array.from({ length: 500 }, (_, i) => i).find(i => sortearSaque(saque, i).itens.length === 0)!
      const quantas = (partida: PartidaLocal) => [...partida.personagem.itensDeEquipamento, ...partida.personagem.banco.itensDeEquipamento].filter(peca => peca.idDaDefinicao === item.idDaDefinicao).length
      expect(obterVitoriasAteAGarantia(com(0), id, item)).toBe(intervalo)
      expect(quantas(vencer(com(intervalo - 2), id, semente).partida), item.idDaDefinicao).toBe(0)
      const antes = com(intervalo - 1, { animo: { pontos: 8, segundos: 0 } })
      expect(obterVitoriasAteAGarantia(antes, id, item)).toBe(1)
      const fim = vencer(antes, id, semente)
      expect(quantas(fim.partida), item.idDaDefinicao).toBe(1)
      expect(fim.garantidos.map(({ idDaDefinicao }) => idDaDefinicao)).toContain(item.idDaDefinicao)
      if (azar >= 0) expect(fim.usouAnimo).toBe(false)
      const dona = { ...fim.partida, combate: { ...fim.partida.combate, vitoriasPorInimigo: { [id]: intervalo * 2 - 1 } } }
      expect(obterVitoriasAteAGarantia(dona, id, item)).toBeNull()
      expect(vencer(dona, id, semente).garantidos.map(({ idDaDefinicao }) => idDaDefinicao)).not.toContain(item.idDaDefinicao)
      const cheia: PartidaLocal = { ...antes, personagem: { ...antes.personagem,
        inventario: Array.from({ length: obterLimiteDeEspacosDoInventario(antes) }, (_, i) => ({ idDaDefinicao: `item.teste-${i}`, quantidade: 1 })),
        banco: { itensDeEquipamento: [], inventario: Array.from({ length: obterLimiteDeEspacosDoBanco(antes) }, (_, i) => ({ idDaDefinicao: `item.guardado-${i}`, quantidade: 1 })) } } }
      expect(quantas(vencer(cheia, id, semente).partida), item.idDaDefinicao).toBe(1)
    }
  })
  it('o sorteio segue as chances mostradas', () => {
    for (const [id, saque] of Object.entries(SAQUES)) for (const item of saque.itens) {
      const total = 4000
      const saiu = Array.from({ length: total }, (_, i) => sortearSaque(saque, i * 7919)).filter(({ itens }) => itens.some(obtido => obtido.idDaDefinicao === item.idDaDefinicao)).length
      expect(Math.abs(saiu / total - item.chance), `${id} ${item.idDaDefinicao}`).toBeLessThan(0.035)
    }
  })
})

describe('dificuldade medida em 2026-12-24', () => {
  const principal: Record<IdDaClasseDoPersonagem, keyof AtributosDoPersonagem> = { guerreiro: 'forca', mago: 'inteligencia', cacador: 'destreza', acolito: 'fe', ladino: 'destreza', errante: 'forca' }
  const armas: Partial<Record<IdDaClasseDoPersonagem, string>> = { guerreiro: 'arma.guarnicao-espada', mago: 'arma.campanha-cajado', cacador: 'arma.beith-arco', acolito: 'arma.bastiao-maca', errante: 'arma.vigia-lanca' }
  /** Personagem do nível com equipamento comum da fase, sem poções, sem guarda e sem Prestígio. */
  function montar(classe: (typeof CLASSES_DE_PERSONAGEM)[number], nivel: number): PartidaLocal {
    const base = ensinarEEquiparHabilidadesDeCombate(nova(classe), obterConjuntoDeHabilidadesAntesDaMasmorra(classe.id), agora)
    const pontos = nivel - 1
    const atributos = { ...base.personagem.atributos }
    atributos[principal[classe.id]] += Math.ceil(pontos * 0.55)
    atributos.vitalidade += Math.floor(pontos * 0.45)
    const pecas = nivel < 2 ? [] : nivel < 12 ? ['armadura.simples-luvas', 'armadura.simples-botas']
      : ['armadura.guarnicao-elmo', 'armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'armadura.guarnicao-perneiras', ...(armas[classe.id] ? [armas[classe.id]!] : []), ...(nivel >= 30 ? ['armadura.iarann-couraca'] : [])]
    const itensDeEquipamento = [...base.personagem.itensDeEquipamento]
    const equipamento = { ...base.personagem.equipamento }
    pecas.forEach((idDaDefinicao, indice) => {
      const idDaInstancia = `eq-teste-${indice}`
      itensDeEquipamento.push({ idDaInstancia, idDaDefinicao, nivelDeReforco: nivel >= 12 ? 1 : 0 })
      equipamento[obterDefinicaoDeEquipamento(idDaDefinicao)!.espaco] = idDaInstancia
    })
    return { ...base, personagem: { ...base.personagem, nivel, atributos, itensDeEquipamento, equipamento } }
  }
  const taxa = (partida: PartidaLocal, id: string) => Array.from({ length: 30 }, (_, i) => simularCombate(partida, catalogo, id, i * 77 + 1)).filter(luta => luta.desfecho === 'vitoria').length / 30

  it('qualquer classe nova vence tudo na Estrada Baixa', () => {
    for (const classe of CLASSES_DE_PERSONAGEM) for (const id of CAMINHOS[0]!.idsDosInimigos) expect(taxa(nova(classe), id), `${classe.id} ${id}`).toBe(1)
  })
  it('no nível sugerido, criaturas comuns são seguras e o chefe é possível', () => {
    for (const caminho of CAMINHOS) for (const classe of CLASSES_DE_PERSONAGEM) {
      const partida = montar(classe, caminho.nivelSugerido)
      for (const id of caminho.idsDosInimigos) if (id !== caminho.idDoChefe) expect(taxa(partida, id), `${classe.id} ${id}`).toBeGreaterThan(0.6)
      const doChefe = montar(classe, obterDefinicaoDeInimigo(caminho.idDoChefe)!.nivelDeCombate)
      expect(taxa(doChefe, caminho.idDoChefe), `${classe.id} ${caminho.idDoChefe}`).toBeGreaterThan(0.4)
    }
  })
  it('o pedido de luta do quadro leva de 2 a 7 minutos no nível sugerido', () => {
    const PAUSA = 2.2
    for (const caminho of CAMINHOS) {
      const comum = caminho.idsDosInimigos.filter(id => id !== caminho.idDoChefe)
      const anterior = CAMINHOS.slice(0, CAMINHOS.indexOf(caminho)).map(({ idDoChefe }) => [idDoChefe, 1])
      comum.forEach((id, vez) => {
        const base = nova()
        const abrir = (quadrosFechados: number) => atualizarQuadroDePedidos({ ...base, personagem: { ...base.personagem, nivel: caminho.nivelSugerido },
          combate: { ...base.combate, loboDerrotado: true, vitoriasPorInimigo: Object.fromEntries(anterior) }, pedidos: { quadrosFechados, trocaUsada: false, pedidos: [] } })
        // Nem todo quadro tem pedido de luta: vale o primeiro que tiver, com a mesma vez.
        const pedido = Array.from({ length: 7 }, (_, volta) => abrir(vez + volta * comum.length)).flatMap(({ pedidos }) => pedidos!.pedidos).find(({ modo }) => modo === 'luta')!
        expect(pedido.alvo).toBe(id)
        const lutas = CLASSES_DE_PERSONAGEM.flatMap(classe => Array.from({ length: 5 }, (_, i) => simularCombate(montar(classe, caminho.nivelSugerido), catalogo, id, i * 77 + 1).duracaoEmSegundos))
        const segundos = pedido.quantidade * (lutas.reduce((soma, valor) => soma + valor, 0) / lutas.length + PAUSA)
        expect(segundos, id).toBeGreaterThan(120)
        expect(segundos, id).toBeLessThan(420)
      })
    }
  })
  it('lutar paga mais que trabalhar, e subir de lugar paga mais que ficar', () => {
    const PAUSA = 2.2
    const COLETA_POR_HORA = 90
    const valer = (id: string) => {
      const { moedas, itens } = obterSaque(id)
      const media = ({ chance, minimo, maximo }: { chance: number; minimo: number; maximo: number }) => chance * (minimo + maximo) / 2
      return (moedas ? media(moedas) : 0) + itens.reduce((soma, item) =>
        soma + media(item) * (item.equipamento ? obterPrecoDeVendaDoEquipamento(item.idDaDefinicao) : obterPrecoDeVendaDoItem(item.idDaDefinicao))!, 0)
    }
    const porHora = (id: string, nivel: number) => {
      const lutas = CLASSES_DE_PERSONAGEM.flatMap(classe => Array.from({ length: 5 }, (_, i) => simularCombate(montar(classe, nivel), catalogo, id, i * 77 + 1)))
      const segundos = lutas.reduce((soma, luta) => soma + luta.duracaoEmSegundos + PAUSA, 0)
      return lutas.filter(luta => luta.desfecho === 'vitoria').length * valer(id) * 3600 / segundos
    }
    for (const caminho of CAMINHOS) for (const id of caminho.idsDosInimigos) expect(porHora(id, caminho.nivelSugerido), id).toBeGreaterThan(COLETA_POR_HORA * 1.5)
    const FORTE = 45
    const chefes = CAMINHOS.map(({ idDoChefe }) => porHora(idDoChefe, FORTE))
    const comuns = CAMINHOS.map(({ idsDosInimigos, idDoChefe }) => {
      const rendas = idsDosInimigos.filter(id => id !== idDoChefe).map(id => porHora(id, FORTE))
      return rendas.reduce((soma, renda) => soma + renda, 0) / rendas.length
    })
    for (let i = 1; i < CAMINHOS.length; i++) {
      expect(chefes[i], CAMINHOS[i]!.nome).toBeGreaterThan(chefes[i - 1]!)
      expect(comuns[i], CAMINHOS[i]!.nome).toBeGreaterThan(comuns[i - 1]!)
    }
  })
  it('o Punhal do Duende é a melhor arma do Ladino nos caminhos', () => {
    const ladino = montar(CLASSES_DE_PERSONAGEM.find(({ id }) => id === 'ladino')!, 36)
    const comArma = (id: string): PartidaLocal => ({ ...ladino, personagem: { ...ladino.personagem,
      itensDeEquipamento: [...ladino.personagem.itensDeEquipamento, { idDaInstancia: 'arma', idDaDefinicao: id, nivelDeReforco: 0 }], equipamento: { ...ladino.personagem.equipamento, maoPrincipal: 'arma' } } })
    const segundos = (id: string) => ['inimigo.ogro', 'inimigo.golem', 'inimigo.dragao-jovem'].flatMap(alvo => Array.from({ length: 20 }, (_, i) => simularCombate(comArma(id), catalogo, alvo, i * 77 + 1).duracaoEmSegundos)).reduce((soma, valor) => soma + valor, 0) / 60
    const tempos = Object.fromEntries(['caminho.punhal-do-duende', 'arma.caca-adaga', 'caminho.adaga-viscosa', 'caminho.lamina-de-geada', 'caminho.espada-do-dragao'].map(id => [id, segundos(id)]))
    for (const id of ['arma.caca-adaga', 'caminho.adaga-viscosa']) expect(tempos['caminho.punhal-do-duende']).toBeLessThan(tempos[id]!)
  })
  it('um personagem novo não passa do Castelo na força', () => {
    for (const classe of CLASSES_DE_PERSONAGEM) expect(taxa(nova(classe), 'inimigo.rei-esquecido')).toBe(0)
  })
})
