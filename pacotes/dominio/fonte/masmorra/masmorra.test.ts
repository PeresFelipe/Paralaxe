/**
 * @file Testes de transições da expedição usando um mapa mínimo com uma bifurcação.
 * Cobrem contrato, ordem das salas, extração, derrota e recompensas de conclusão;
 * os combates com o conteúdo real são exercitados na matriz do pacote conteudo.
 */
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, type DefinicaoDeClasseDoPersonagem, type DefinicaoDePresente } from '../personagem/personagem'
import { aceitarContratoDeDunLiath, escolherCaminhoNaMasmorra, decidirDestinoDoProtetor, resolverSalaDaMasmorra, iniciarMasmorra } from './masmorra'
import { extrairExpedicaoDaMasmorra, encerrarExpedicaoComDerrota } from './retornoDaMasmorra'
import type { CatalogoDeConteudoDaMasmorra, DefinicaoDeMasmorra } from './tiposDaMasmorra'

const classeDefinicao: DefinicaoDeClasseDoPersonagem = {
  id: "errante",
  nome: 'Errante',
  resumo: 'Equilibrado.',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: "arma.viagem-lanca" },
  idDaHabilidadeInicial: "habilidade.abertura",
}

const presenteDefinicao: DefinicaoDePresente = {
  id: "nenhum",
  nome: 'Nenhum',
  resumo: 'Sem presente.',
  concessoes: [],
}

const masmorra: DefinicaoDeMasmorra = {
  id: "masmorra.test.facil",
  nome: "Masmorra Teste",
  dificuldade: "facil",
  idDaSalaInicial: "sala.iniciar",
  salas: [
    { id: "sala.iniciar", nome: 'Entrada', tipo: "entrada", idsDasProximasSalas: ["sala.esquerdo", "sala.right"] },
    { id: "sala.esquerdo", nome: 'Esquerda', tipo: "evento", idsDasProximasSalas: ["sala.recuperacao"] },
    { id: "sala.right", nome: 'Direita', tipo: "evento", idsDasProximasSalas: ["sala.secreta", "sala.armadilha"] },
    { id: "sala.secreta", nome: "Câmara Trancada", tipo: "secreta", requisitoDeItemParaEntrar: "item.lacre-teste", idsDasProximasSalas: ["sala.recuperacao"] },
    { id: "sala.armadilha", nome: "Corredor de Dardos", tipo: "armadilha", fracaoDeDanoDaArmadilha: 0.08, idsDasProximasSalas: ["sala.recuperacao"] },
    { id: "sala.recuperacao", nome: 'Recuperação', tipo: "recuperacao", idsDasProximasSalas: [] },
  ],
}

/** O mapa só usa entrada, eventos e recuperação; não são necessárias definições de combate. */
const catalogo: CatalogoDeConteudoDaMasmorra = {
  obterDefinicaoDeMasmorra: () => masmorra,
  obterDefinicaoDeHabilidade: () => null,
  obterDefinicaoDeInimigo: () => null,
  obterDefinicaoDeEquipamento: () => null,
}

/** Cria um estado novo com identidade e horário fixos, isolando as alterações de cada caso. */
function criarPartida() {
  return criarPartidaLocal({
    idDaPartida: "partida-masmorra",
    criadoEm: '2026-09-09T12:00:00.000Z',
    versaoDoConteudo: '0.1.0-dev',
    nomeDoPersonagem: 'Ailith',
    classeDoPersonagem: classeDefinicao,
    presente: presenteDefinicao,
  })
}

/** Satisfaz o contrato exigido para iniciar a expedição, sem depender da tela da taverna. */
function criarAceitoPartida() {
  return aceitarContratoDeDunLiath(criarPartida(), '2026-09-09T11:59:00.000Z')
}

describe("expedição na masmorra", () => {
  it("concede os suprimentos do contrato uma vez e exige o contrato antes da entrada", () => {
    expect(() => iniciarMasmorra(criarPartida(), masmorra, 1, '2026-09-09T12:00:00.000Z')).toThrow('Aceite primeiro')

    const aceito = criarAceitoPartida()
    const aceitoNovamente = aceitarContratoDeDunLiath(aceito, '2026-09-09T11:59:30.000Z')
    expect(aceitoNovamente.personagem.inventario).toContainEqual({ idDaDefinicao: "item.consumivel.campo-preparacao", quantidade: 2 })
  })

  it("exige a resolução da sala atual e torna as ramificações irreversíveis", () => {
    const iniciado = iniciarMasmorra(criarAceitoPartida(), masmorra, 123, '2026-09-09T12:00:00.000Z')
    expect(() => escolherCaminhoNaMasmorra(iniciado, masmorra, "sala.esquerdo", '2026-09-09T12:00:01.000Z')).toThrow('Resolva a sala atual')
    const resolvido = resolverSalaDaMasmorra(iniciado, masmorra, catalogo, '2026-09-09T12:00:01.000Z').partida
    const esquerdo = escolherCaminhoNaMasmorra(resolvido, masmorra, "sala.esquerdo", '2026-09-09T12:00:02.000Z')
    expect(esquerdo.masmorra.expedicaoAtiva?.ramificacoesEscolhidas["sala.iniciar"]).toBe("sala.esquerdo")
    expect(esquerdo.masmorra.expedicaoAtiva?.idsDasSalasVisitadas).toEqual(["sala.iniciar", "sala.esquerdo"])
    expect(() => escolherCaminhoNaMasmorra(esquerdo, masmorra, "sala.right", '2026-09-09T12:00:03.000Z')).toThrow()
  })

  it("bloqueia desvio secreto sem lacre e libera o acesso quando o item está no inventário", () => {
    let partida = iniciarMasmorra(criarAceitoPartida(), masmorra, 31, '2026-09-09T12:00:00.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:01.000Z').partida
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.right", '2026-09-09T12:00:02.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:03.000Z').partida
    expect(() => escolherCaminhoNaMasmorra(partida, masmorra, "sala.secreta", '2026-09-09T12:00:04.000Z'))
      .toThrow('A passagem está trancada')

    const comLacre = {
      ...partida,
      personagem: {
        ...partida.personagem,
        inventario: [...partida.personagem.inventario, { idDaDefinicao: "item.lacre-teste", quantidade: 1 }],
      },
    }
    const acesso = escolherCaminhoNaMasmorra(comLacre, masmorra, "sala.secreta", '2026-09-09T12:00:04.000Z')
    expect(acesso.masmorra.expedicaoAtiva?.idDaSalaAtual).toBe("sala.secreta")
    const resolvida = resolverSalaDaMasmorra(acesso, masmorra, catalogo, '2026-09-09T12:00:05.000Z').partida
    expect(resolvida.masmorra.expedicaoAtiva?.bolsaDaExpedicao).toContainEqual({ idDaDefinicao: "item.dun-liath.sucata", quantidade: 1 })
  })

  it("aplica dano não letal ao escolher o desvio de armadilha e mantém a rota segura", () => {
    let partida = iniciarMasmorra(criarAceitoPartida(), masmorra, 29, '2026-09-09T12:00:00.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:01.000Z').partida
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.right", '2026-09-09T12:00:02.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:03.000Z').partida

    const vidaAntes = partida.masmorra.expedicaoAtiva?.recursos.vida
    const vidaMaxima = partida.masmorra.expedicaoAtiva?.recursos.vidaMaxima
    if (vidaAntes === undefined || vidaMaxima === undefined) throw new Error("recursos da expedição ausentes")
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.armadilha", '2026-09-09T12:00:04.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:05.000Z').partida
    const vidaDepois = partida.masmorra.expedicaoAtiva?.recursos.vida
    expect(vidaDepois).toBe(vidaAntes - Math.ceil(vidaMaxima * 0.08))
    expect(vidaDepois).toBeGreaterThanOrEqual(1)
    expect(partida.masmorra.expedicaoAtiva?.idsDasSalasResolvidas).toContain("sala.armadilha")

    const caminhoSeguro = escolherCaminhoNaMasmorra(partida, masmorra, "sala.recuperacao", '2026-09-09T12:00:06.000Z')
    expect(caminhoSeguro.masmorra.expedicaoAtiva?.idDaSalaAtual).toBe("sala.recuperacao")
  })

  it("impede resolver a mesma sala duas vezes", () => {
    const iniciado = iniciarMasmorra(criarAceitoPartida(), masmorra, 7, '2026-09-09T12:00:00.000Z')
    const primeiro = resolverSalaDaMasmorra(iniciado, masmorra, catalogo, '2026-09-09T12:00:01.000Z').partida
    expect(() => resolverSalaDaMasmorra(primeiro, masmorra, catalogo, '2026-09-09T12:00:02.000Z')).toThrow('Essa sala já foi resolvida.')
  })

  it("usa a recuperação como primeiro ponto seguro de extração e transfere a bolsa da expedição", () => {
    let partida = iniciarMasmorra(criarAceitoPartida(), masmorra, 9, '2026-09-09T12:00:00.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:01.000Z').partida
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.esquerdo", '2026-09-09T12:00:02.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:03.000Z').partida
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.recuperacao", '2026-09-09T12:00:04.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:05.000Z').partida
    expect(partida.masmorra.expedicaoAtiva?.extracaoSeguraDisponivel).toBe(true)
    const extraido = extrairExpedicaoDaMasmorra(partida, '2026-09-09T12:00:06.000Z')
    expect(extraido.personagem.inventario).toContainEqual({ idDaDefinicao: "item.consumivel.campo-preparacao", quantidade: 5 })
  })

  it("perde os saques da expedição na derrota mas preserva a decisão sobre o Protetor", () => {
    let partida = iniciarMasmorra(criarAceitoPartida(), masmorra, 11, '2026-09-09T12:00:00.000Z')
    const execucao = partida.masmorra.expedicaoAtiva
    if (!execucao) throw new Error("expedição ausente")
    partida = { ...partida, masmorra: { ...partida.masmorra, expedicaoAtiva: { ...execucao, idDaSalaAtual: "sala.protetor", idsDasSalasVisitadas: [...execucao.idsDasSalasVisitadas, "sala.protetor"], bolsaDaExpedicao: [{ idDaDefinicao: "item.saque", quantidade: 3 }] } } }
    partida = decidirDestinoDoProtetor(partida, "poupado", '2026-09-09T12:00:01.000Z')
    const falhou = encerrarExpedicaoComDerrota(partida, '2026-09-09T12:00:02.000Z')
    expect(falhou.masmorra.dunLiathProtetor).toBe("poupado")
    expect(falhou.personagem.inventario.some((pilha) => pilha.idDaDefinicao === "item.saque")).toBe(false)
  })

  it("concede as recompensas de primeira conclusão e do contrato somente ao concluir a expedição", () => {
    let partida = iniciarMasmorra(criarAceitoPartida(), masmorra, 13, '2026-09-09T12:00:00.000Z')
    const execucao = partida.masmorra.expedicaoAtiva
    if (!execucao) throw new Error("expedição ausente")
    partida = { ...partida, masmorra: { ...partida.masmorra, expedicaoAtiva: { ...execucao, extracaoSeguraDisponivel: true, concluido: true, registroDeSuprimentosRecuperado: true, decisaoSobreOProtetor: "morto", bolsaDaExpedicao: [{ idDaDefinicao: "item.guarnicao-suprimento-registroDeDados", quantidade: 1 }] } } }
    const extraido = extrairExpedicaoDaMasmorra(partida, '2026-09-09T12:00:01.000Z')
    expect(extraido.masmorra.dunLiathFacilConquistado).toBe(true)
    expect(extraido.masmorra.contratoConcluido).toBe(true)
    expect(extraido.masmorra.guardaInstintivaDesbloqueada).toBe(true)
    expect(extraido.personagem.ouro).toBe(150)
    expect(extraido.personagem.xp).toBe(150)
    expect(extraido.personagem.idsDasHabilidadesConhecidas).toContain("habilidade.instintiva-guarda")
    expect(extraido.masmorra.dunLiathProtetor).toBe("morto")
  })
  it("inicia com os máximos de recursos derivados explicitamente quando fornecidos", () => {
    const recursos = { vida: 168, vidaMaxima: 168, mana: 85, manaMaxima: 85, folego: 108, folegoMaximo: 108 }
    const iniciado = iniciarMasmorra(criarAceitoPartida(), masmorra, 5, '2026-09-09T12:00:00.000Z', recursos)
    expect(iniciado.masmorra.expedicaoAtiva?.recursos).toEqual(recursos)
  })


  it("permite extração segura no ponto de recuperação sem premiar conclusão nem contrato", () => {
    let partida = iniciarMasmorra(criarAceitoPartida(), masmorra, 21, '2026-09-09T12:00:00.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:01.000Z').partida
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.esquerdo", '2026-09-09T12:00:02.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:03.000Z').partida
    partida = escolherCaminhoNaMasmorra(partida, masmorra, "sala.recuperacao", '2026-09-09T12:00:04.000Z')
    partida = resolverSalaDaMasmorra(partida, masmorra, catalogo, '2026-09-09T12:00:05.000Z').partida
    expect(partida.masmorra.expedicaoAtiva?.extracaoSeguraDisponivel).toBe(true)
    expect(partida.masmorra.expedicaoAtiva?.concluido).toBe(false)
    const extraido = extrairExpedicaoDaMasmorra(partida, '2026-09-09T12:00:06.000Z')
    expect(extraido.masmorra.expedicaoAtiva).toBeNull()
    expect(extraido.personagem.inventario).toContainEqual({ idDaDefinicao: "item.consumivel.campo-preparacao", quantidade: 5 })
    expect(extraido.personagem.ouro).toBe(partida.personagem.ouro)
    expect(extraido.personagem.xp).toBe(partida.personagem.xp)
    expect(extraido.personagem.idsDasHabilidadesConhecidas).toEqual(partida.personagem.idsDasHabilidadesConhecidas)
    expect(extraido.masmorra.dunLiathFacilConquistado).toBe(false)
    expect(extraido.masmorra.contratoConcluido).toBe(false)
  })
  it("falha a extração de forma atômica quando a bolsa não cabe e preserva a expedição para tentar novamente", () => {
    const iniciado = iniciarMasmorra(criarAceitoPartida(), masmorra, 17, '2026-09-09T12:00:00.000Z')
    const execucao = iniciado.masmorra.expedicaoAtiva
    if (!execucao) throw new Error("expedição ausente")
    const mochilaCheia = {
      ...iniciado,
      personagem: {
        ...iniciado.personagem,
        inventario: Array.from({ length: 24 }, (_, indice) => ({ idDaDefinicao: `item.teste.${indice}`, quantidade: 1 })),
      },
      masmorra: {
        ...iniciado.masmorra,
        expedicaoAtiva: {
          ...execucao,
          extracaoSeguraDisponivel: true,
          bolsaDaExpedicao: [{ idDaDefinicao: "item.saque.novo", quantidade: 1 }],
        },
      },
    }
    const inventarioOriginal = mochilaCheia.personagem.inventario
    const expedicaoOriginal = mochilaCheia.masmorra.expedicaoAtiva
    expect(() => extrairExpedicaoDaMasmorra(mochilaCheia, '2026-09-09T12:00:01.000Z')).toThrow('Não há espaço na bolsa para esse item.')
    expect(mochilaCheia.personagem.inventario).toBe(inventarioOriginal)
    expect(mochilaCheia.masmorra.expedicaoAtiva).toBe(expedicaoOriginal)
    expect(mochilaCheia.masmorra.expedicaoAtiva?.bolsaDaExpedicao).toEqual([{ idDaDefinicao: "item.saque.novo", quantidade: 1 }])

    const comEspaco = {
      ...mochilaCheia,
      personagem: { ...mochilaCheia.personagem, inventario: mochilaCheia.personagem.inventario.slice(1) },
    }
    const extraido = extrairExpedicaoDaMasmorra(comEspaco, '2026-09-09T12:00:02.000Z')
    expect(extraido.personagem.inventario).toContainEqual({ idDaDefinicao: "item.saque.novo", quantidade: 1 })
    expect(extraido.masmorra.expedicaoAtiva).toBeNull()
  })

  it("não transfere nem consome a sequência de equipamento quando a mochila está cheia; permite retry após liberar espaço", () => {
    const partidaBase = criarAceitoPartida()
    let partida = iniciarMasmorra(partidaBase, masmorra, 17, '2026-09-09T12:00:00.000Z')
    const execucao = partida.masmorra.expedicaoAtiva
    if (!execucao) throw new Error("expedição ausente")
    const inventarioCheio = Array.from({ length: 24 }, (_, indice) => ({
      idDaDefinicao: indice === 0 ? "item.consumivel.campo-preparacao" : `item.teste.${indice}`,
      quantidade: indice === 0 ? 2 : 1,
    }))
    partida = {
      ...partida,
      personagem: { ...partida.personagem, inventario: inventarioCheio },
      masmorra: { ...partida.masmorra, expedicaoAtiva: {
        ...execucao, extracaoSeguraDisponivel: true, bolsaDaExpedicao: [],
        equipamentosDaExpedicao: [{ idDaDefinicao: "arma.viagem-lanca", raridade: "comum", idsDosAfixos: [] }],
      } },
    }
    const antes = partida
    const sequenciaAntesDaTentativa = partida.personagem.proximaSequenciaDeEquipamento
    expect(() => extrairExpedicaoDaMasmorra(partida, '2026-09-09T12:00:01.000Z'))
      .toThrow('espaço na bolsa para equipamento')
    expect(partida).toEqual(antes)
    expect(partida.masmorra.expedicaoAtiva?.equipamentosDaExpedicao).toHaveLength(1)
    expect(partida.personagem.proximaSequenciaDeEquipamento).toBe(sequenciaAntesDaTentativa)

    const comEspaco = { ...partida, personagem: {
      ...partida.personagem, inventario: partida.personagem.inventario.slice(1),
    } }
    const extraido = extrairExpedicaoDaMasmorra(comEspaco, '2026-09-09T12:00:02.000Z')
    expect(extraido.masmorra.expedicaoAtiva).toBeNull()
    expect(extraido.personagem.itensDeEquipamento).toHaveLength(partida.personagem.itensDeEquipamento.length + 1)
    expect(extraido.personagem.proximaSequenciaDeEquipamento).toBe(partida.personagem.proximaSequenciaDeEquipamento + 1)
})
})
