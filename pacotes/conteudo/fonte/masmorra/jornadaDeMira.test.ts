/** Mira em Cill Bháite: ordem das cenas, luta em dupla, derrota no meio do caminho e reencontro na Taverna. */
import { describe, expect, it } from 'vitest'
import {
  concluirCenaDeMira, conversarComMiraNaTaverna, criarPartidaLocal, encerrarExpedicaoComDerrota, escolherCaminhoNaMasmorra, extrairExpedicaoDaMasmorra, gerarMosteiro, ID_DE_MIRA, iniciarMasmorra,
  miraAcompanhaEm, obterCenaDeMira, obterEventoDaMasmorra, obterReencontroComMira, podeEntrarNaSala, reforcarInimigoContraDupla, resolverSalaDaMasmorra, simularCombate, type IdDaCenaDeMira, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  CENAS_COM_MIRA, CILL_BHAITE_FACIL, CLASSES_DE_PERSONAGEM, DUN_LIATH_FACIL, MIRA, MIRA_NA_TAVERNA, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo,
  obterDefinicaoDeMasmorra, obterDefinicaoDeParceiro, PRESENTES_INICIAIS, REENCONTRO_COM_MIRA,
} from '../indice'

const agora = '2026-12-27T12:00:00.000Z'
const semParceiro = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeMasmorra }
const catalogo = { ...semParceiro, obterDefinicaoDeParceiro }

function heroi(forca = 400, vitalidade = 400): PartidaLocal {
  const base = criarPartidaLocal({ idDaPartida: 'mira', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
  return { ...base, personagem: { ...base.personagem, nivel: 20, atributos: { ...base.personagem.atributos, forca, vitalidade } },
    masmorra: { ...base.masmorra, contratoAceito: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil'] } }
}

/** Vai até a sala pedida (ou ao fim), conversando sempre que Mira aparece. */
function percorrer(inicial: PartidaLocal, ate = 'sala.mosteiro.campanario', mapa = CILL_BHAITE_FACIL as Parameters<typeof iniciarMasmorra>[1]) {
  let partida = iniciarMasmorra(inicial, mapa, 7, agora)
  const cenas: IdDaCenaDeMira[] = []
  const conversar = () => { const cena = obterCenaDeMira(partida); if (cena) { cenas.push(cena); partida = concluirCenaDeMira(partida, agora) } }
  for (let passo = 0; passo < 25; passo++) {
    conversar()
    const sala = mapa.salas.find(({ id }) => id === partida.masmorra.expedicaoAtiva!.idDaSalaAtual)!
    const comporta = obterEventoDaMasmorra(sala.idDoEvento)?.escolhas.find(({ agua }) => agua === 'baixa')
    partida = resolverSalaDaMasmorra(partida, mapa, catalogo, agora, comporta ? { idDaEscolha: comporta.id } : {}).partida
    conversar()
    if (sala.id === ate) return { partida, cenas }
    partida = escolherCaminhoNaMasmorra(partida, mapa, sala.idsDasProximasSalas.find(id => podeEntrarNaSala(partida, mapa.salas.find(item => item.id === id)!))!, agora)
  }
  throw new Error('A rota não chegou ao fim.')
}
const recrutada = () => {
  const { partida } = percorrer(heroi())
  return conversarComMiraNaTaverna(extrairExpedicaoDaMasmorra(partida, agora), true, agora)
}

describe('cenas', () => {
  it('acontecem na ordem do GDD, na primeira visita e em qualquer variação do mosteiro', () => {
    for (const mapa of [CILL_BHAITE_FACIL, gerarMosteiro(CILL_BHAITE_FACIL, 3)]) {
      const { partida, cenas } = percorrer(heroi(), undefined, mapa)
      expect(cenas).toEqual(['rastros', 'encontro', 'divergencia', 'chefe'])
      expect(partida.grupo).toMatchObject({ marcoDeMira: 'chefe-em-dupla', parceiros: { [ID_DE_MIRA]: { vinculo: 'conhecido', recrutado: false } } })
    }
  })
  it('uma derrota não apaga o acordo: ela volta ao lado do herói e a história segue de onde parou', () => {
    const perdida = encerrarExpedicaoComDerrota(percorrer(heroi(), 'sala.mosteiro.enfermaria').partida, agora)
    expect(perdida.grupo.marcoDeMira).toBe('cooperacao-temporaria')
    expect(obterReencontroComMira(perdida)).toBeNull()
    expect(miraAcompanhaEm(perdida, 'cill-bhaite')).toBe(true)
    expect(percorrer(perdida).cenas).toEqual(['divergencia', 'chefe'])
  })
  it('não aparecem em Dún Liath nem se repetem depois do recrutamento', () => {
    expect(obterCenaDeMira(iniciarMasmorra(heroi(), DUN_LIATH_FACIL, 1, agora))).toBeNull()
    expect(percorrer(recrutada()).cenas).toEqual([])
    expect(() => concluirCenaDeMira(heroi(), agora)).toThrow('Não há conversa')
  })
  it('toda conversa tem resposta, e só a Taverna permite recusar', () => {
    for (const { linhas, respostas } of [...Object.values(CENAS_COM_MIRA), REENCONTRO_COM_MIRA, MIRA_NA_TAVERNA]) {
      expect(linhas.length).toBeGreaterThan(0)
      expect(new Set(respostas.map(({ id }) => id)).size).toBe(respostas.length)
    }
    expect(Object.values(CENAS_COM_MIRA).flatMap(({ respostas }) => respostas).some(({ recusa }) => recusa)).toBe(false)
  })
})

describe('Taverna', () => {
  it('pedir tempo não fecha a porta; aceitar coloca Mira na formação', () => {
    const naCidade = extrairExpedicaoDaMasmorra(percorrer(heroi()).partida, agora)
    expect(obterReencontroComMira(naCidade)).toBe('primeira')
    const pensando = conversarComMiraNaTaverna(naCidade, false, agora)
    expect(obterReencontroComMira(pensando)).toBe('espera')
    expect(pensando.grupo.idsDosParceirosAtivos).toEqual([])
    const aceita = conversarComMiraNaTaverna(pensando, true, agora)
    expect(aceita.grupo).toMatchObject({ idsDosParceirosAtivos: [ID_DE_MIRA], parceiros: { [ID_DE_MIRA]: { vinculo: 'aliado', recrutado: true } } })
    expect(obterReencontroComMira(aceita)).toBeNull()
    expect(() => conversarComMiraNaTaverna(aceita, true, agora)).toThrow('não está na Taverna')
  })
})

describe('luta em dupla', () => {
  const parceiro = { definicao: MIRA, fracaoDeVida: 1 }
  const lutar = (fracaoDeVida = 1, intervencoes: Parameters<typeof simularCombate>[7] = []) =>
    simularCombate(heroi(14, 60), catalogo, 'inimigo.maor', 11, 180, undefined, undefined, intervencoes, { ...parceiro, fracaoDeVida })
  it('repete o mesmo resultado para a mesma semente e registra a Vida dela e o alvo', () => {
    const luta = lutar()
    expect(lutar()).toEqual(luta)
    expect(luta.registro.some(({ agente, dano }) => agente === 'parceira' && dano)).toBe(true)
    expect(luta.registro.some(({ agente, alvo }) => agente === 'inimigo' && alvo === 'parceira')).toBe(true)
    expect(luta.registro.some(({ agente, alvo, tipo }) => agente === 'inimigo' && !alvo && (tipo === 'basico' || tipo === 'habilidade'))).toBe(true)
    expect(luta.registro.every(({ estado }) => !estado || estado.vidaDaParceira !== undefined)).toBe(true)
  })
  it('quando a Vida dela acaba, ela recua uma vez, para de agir e o herói continua', () => {
    const { registro, parceira } = lutar(0.02)
    const recuo = registro.findIndex(({ mensagem }) => mensagem.includes('recua'))
    expect(recuo).toBeGreaterThan(0)
    expect(parceira?.vida).toBe(0)
    const depois = registro.slice(recuo + 1)
    expect(depois.some(({ agente, alvo }) => agente === 'parceira' || alvo === 'parceira')).toBe(false)
    expect(depois.some(({ agente }) => agente === 'jogador')).toBe(true)
  })
  it('erguer a guarda chama o golpe que iria para ela', () => {
    const alvoDela = lutar().registro.find(({ agente, alvo, instanteEmSegundos }) => agente === 'inimigo' && alvo === 'parceira' && instanteEmSegundos > 1)!
    const instanteEmSegundos = alvoDela.instanteEmSegundos - 0.2
    const { registro } = lutar(1, [{ tipo: 'guarda', instanteEmSegundos }])
    expect(registro.some(({ mensagem }) => mensagem.includes('chama Maor'))).toBe(true)
    const golpe = registro.find(e => e.agente === 'inimigo' && (e.tipo === 'basico' || e.tipo === 'habilidade') && e.instanteEmSegundos >= instanteEmSegundos)
    expect(golpe?.alvo).toBeUndefined()
  })
  it('na masmorra, os inimigos ficam mais fortes, ela se recupera entre as salas e Dún Liath segue solo', () => {
    const lobo = obterDefinicaoDeInimigo('inimigo.maor')!
    expect(reforcarInimigoContraDupla(lobo).vidaMaxima).toBeGreaterThan(lobo.vidaMaxima)
    const { masmorra } = percorrer(recrutada(), 'sala.mosteiro.copistas').partida
    expect(masmorra.expedicaoAtiva!.vidaDaParceira).toBeGreaterThanOrEqual(0.5)
    expect(miraAcompanhaEm(recrutada(), 'dun-liath')).toBe(false)
  })
})
