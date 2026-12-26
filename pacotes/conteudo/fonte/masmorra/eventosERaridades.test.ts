/** GDD §§31, 32, 34 e 35: Selo de Dún Liath, eventos com escolha, raridades por dificuldade e trava de item. */
import { describe, expect, it } from 'vitest'
import {
  alternarTrava, CHANCES_POR_DIFICULDADE, criarPartidaLocal, derivarEstatisticasDeCombateDoJogador, depositarEquipamentoNoBanco, DIFICULDADES_DE_DUN_LIATH,
  ensinarEEquiparHabilidadesDeCombate, estaTravado, EVENTOS_DA_MASMORRA, gerarDunLiathProcedural, iniciarMasmorra, lerAfixo, RARIDADES_DO_EQUIPAMENTO,
  MEMORIAS_DA_PEDRA, NOME_DA_PEDRA, ID_DA_PEDRA_SEM_NOME, obterEventosQueAPedraProcura, resolverSalaDaMasmorra, salaPermiteBusca, simularCombate, TREGUA_INSTAVEL, venderEquipamentoNoMercado, venderPilhaNoMercado,
  type DefinicaoDeMasmorra, type DefinicaoDeSalaDaMasmorra, type DificuldadeDaMasmorra, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  atualizarCodiceEConquistas, CLASSES_DE_PERSONAGEM, MASMORRAS, obterConjuntoDeHabilidadesAntesDaMasmorra, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento,
  obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeMasmorra, obterPrecoDeVendaDoEquipamento, PRESENTES_INICIAIS,
} from '../indice'

const agora = '2026-12-23T12:00:00.000Z'
const SELO = 'reliquia.selo-de-dun-liath'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeMasmorra }
const nova = (): PartidaLocal => {
  const partida = criarPartidaLocal({ idDaPartida: 'raridades', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
    classeDoPersonagem: CLASSES_DE_PERSONAGEM.find(item => item.id === 'guerreiro')!, presente: PRESENTES_INICIAIS.find(item => item.id === 'nenhum')! })
  return { ...partida, masmorra: { ...partida.masmorra, contratoAceito: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil', 'normal', 'dificil'] } }
}
const comPeca = (partida: PartidaLocal, idDaDefinicao: string, vestir = false): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem,
  itensDeEquipamento: [...partida.personagem.itensDeEquipamento, { idDaInstancia: 'eq-900', idDaDefinicao, nivelDeReforco: 0 }],
  equipamento: vestir ? { ...partida.personagem.equipamento, [obterDefinicaoDeEquipamento(idDaDefinicao)!.espaco]: 'eq-900' } : partida.personagem.equipamento } })
const base = (dificuldade: DificuldadeDaMasmorra): DefinicaoDeMasmorra => MASMORRAS.find(item => item.dificuldade === dificuldade)!

/** Coloca o personagem diretamente numa sala do mapa gerado. */
function entrar(partida: PartidaLocal, dificuldade: DificuldadeDaMasmorra, semente: number, achar: (sala: DefinicaoDeSalaDaMasmorra) => boolean, fragmento = false,
  opcoes: Parameters<typeof gerarDunLiathProcedural>[2] = {}) {
  const mapa = gerarDunLiathProcedural(base(dificuldade), semente, { possuiLacreDoComandante: true, ...opcoes })
  const sala = mapa.salas.find(achar)
  if (!sala) return null
  const iniciada = iniciarMasmorra(partida, mapa, semente, agora)
  const expedicao = iniciada.masmorra.expedicaoAtiva!
  return { mapa, sala, partida: { ...iniciada, masmorra: { ...iniciada.masmorra, expedicaoAtiva: { ...expedicao, idDaSalaAtual: sala.id, fragmentoDoTratadoRecuperado: fragmento,
    recursos: { ...expedicao.recursos, vida: 50, mana: 10, folego: expedicao.recursos.folegoMaximo / 2 } } } } }
}

describe('Selo de Dún Liath', () => {
  const abrir = (partida: PartidaLocal, dificuldade: DificuldadeDaMasmorra, semente: number, fragmento = true) => {
    const cena = entrar(partida, dificuldade, semente, sala => sala.id === 'sala.procedural.arquivo-selado', fragmento)!
    return resolverSalaDaMasmorra(cena.partida, cena.mapa, catalogo, agora)
  }

  it('sai só na Impossível, com o fragmento da mesma expedição, em cerca de uma a cada quatro visitas', () => {
    let selos = 0
    for (let semente = 1; semente <= 2000; semente++) {
      const { compartimento, partida } = abrir(nova(), 'impossivel', semente * 7919)
      const achou = partida.masmorra.expedicaoAtiva!.equipamentosDaExpedicao.some(item => item.idDaDefinicao === SELO)
      expect(achou).toBe(compartimento === 'selo')
      selos += Number(achou)
    }
    expect(selos / 2000).toBeGreaterThan(0.21)
    expect(selos / 2000).toBeLessThan(0.29)
    for (let semente = 1; semente <= 40; semente++) {
      expect(abrir(nova(), 'impossivel', semente, false).compartimento).toBe('sem-fragmento')
      expect(abrir(nova(), 'dificil', semente).compartimento).toBe('dificuldade')
      expect(abrir(comPeca(nova(), SELO), 'impossivel', semente).compartimento).toBe('ja-possui')
      expect(abrir(depositarEquipamentoNoBanco(comPeca(nova(), SELO), 'eq-900', agora), 'impossivel', semente).compartimento).toBe('ja-possui')
    }
    expect(obterPrecoDeVendaDoEquipamento(SELO)).toBeNull()
  })

  it('sempre existe um trajeto que passa pelo Fragmento e depois pelo Arquivo', () => {
    for (let semente = 1; semente <= 500; semente++) {
      const { salas } = gerarDunLiathProcedural(base('impossivel'), semente * 7919, { possuiLacreDoComandante: true })
      const alcanca = (de: string, ate: string): boolean => de === ate || salas.find(sala => sala.id === de)!.idsDasProximasSalas.some(id => alcanca(id, ate))
      expect(alcanca(salas[0]!.id, 'sala.tratado') && alcanca('sala.tratado', 'sala.procedural.arquivo-selado'), String(semente)).toBe(true)
    }
  })

  it('fortalece a técnica que alterna de perfil e não faz nada sem o Selo', () => {
    const preparada = (selo: boolean) => {
      const partida = ensinarEEquiparHabilidadesDeCombate(selo ? comPeca(nova(), SELO, true) : nova(), obterConjuntoDeHabilidadesAntesDaMasmorra('guerreiro'), agora)
      return { ...partida, combate: { ...partida.combate, preferencias: { ...partida.combate.preferencias, porcentagemDoLimiarDeVidaDefensiva: 100 } } }
    }
    const lutar = (selo: boolean) => simularCombate(preparada(selo), catalogo, 'inimigo.crubach', 11)
    expect(lutar(false).registro.some(item => item.mensagem.includes('Trégua'))).toBe(false)
    const registro = lutar(true).registro.map(item => item.mensagem)
    expect(registro.some(mensagem => mensagem.includes('com a Trégua Instável'))).toBe(true)
    expect(registro.some(mensagem => /^Trégua Instável recupera \d+ de Vida/.test(mensagem))).toBe(true)
    expect(TREGUA_INSTAVEL.multiplicadorDeDano).toBeGreaterThan(1)
  })
})

describe('eventos com escolha', () => {
  it('cada mapa gerado troca a busca de uma ou duas salas por eventos diferentes, mais a porta rara; todos aparecem', () => {
    const vistos = new Set<string>()
    for (let semente = 1; semente <= 300; semente++) {
      const eventos = gerarDunLiathProcedural(base('normal'), semente * 104729).salas.filter(sala => sala.idDoEvento)
      expect([1, 2]).toContain(eventos.filter(sala => sala.idDoEvento !== 'porta-sem-insignia').length)
      expect(new Set(eventos.map(sala => sala.idDoEvento)).size).toBe(eventos.length)
      for (const sala of eventos) { vistos.add(sala.idDoEvento!); expect(salaPermiteBusca(sala)).toBe(false) }
    }
    expect(vistos).toEqual(new Set(EVENTOS_DA_MASMORRA.filter(evento => !evento.destinoDoProtetor && evento.id !== 'porta-reconhecida').map(evento => evento.id)))
    expect(base('facil').salas.some(sala => sala.idDoEvento)).toBe(false)
  })

  it('toda escolha muda algo, nenhuma gasta Vida, e atravessar sem escolher não bloqueia', () => {
    for (const evento of EVENTOS_DA_MASMORRA) for (const escolha of [...evento.escolhas, null]) {
      let cena: ReturnType<typeof entrar> = null
      for (let semente = 1; !cena; semente++) cena = entrar(nova(), 'normal', semente * 104729, sala => sala.idDoEvento === evento.id, false,
        { destinoDoProtetor: evento.destinoDoProtetor ?? null, possuiLacreDoComandante: evento.id !== 'porta-sem-insignia' })
      const antes = cena.partida.masmorra.expedicaoAtiva!
      const { partida, escolha: feita } = resolverSalaDaMasmorra(cena.partida, cena.mapa, catalogo, agora, escolha ? { idDaEscolha: escolha.id } : {})
      const depois = partida.masmorra.expedicaoAtiva!
      expect(depois.idsDasSalasResolvidas).toContain(cena.sala.id)
      const resumo = (expedicao: typeof antes) => JSON.stringify([expedicao.recursos, expedicao.bolsaDaExpedicao, expedicao.equipamentosDaExpedicao])
      expect(resumo(depois) !== resumo(antes)).toBe(escolha !== null)
      expect(depois.recursos.vida).toBeGreaterThanOrEqual(antes.recursos.vida)
      expect(depois.recursos.folego).toBeGreaterThanOrEqual(0)
      expect(feita?.id).toBe(escolha?.id)
      if (!escolha) expect(() => resolverSalaDaMasmorra(cena.partida, cena.mapa, catalogo, agora, { idDaEscolha: 'outra' })).toThrow('não existe')
    }
  })
})

describe('Pedra Sem Nome', () => {
  const comPedra = (partida: PartidaLocal): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem, inventario: [{ idDaDefinicao: ID_DA_PEDRA_SEM_NOME, quantidade: 1 }] } })
  const naSala = (partida: PartidaLocal, achar: (sala: DefinicaoDeSalaDaMasmorra) => boolean) => {
    let cena: ReturnType<typeof entrar> = null
    for (let semente = 1; !cena; semente++) cena = entrar(partida, 'normal', semente * 104729, achar)
    return cena
  }

  it('ouve uma memória em cada evento e no Arquivo Partido, e a última revela o nome e paga uma vez', () => {
    let partida = comPedra(nova())
    const ouro = atualizarCodiceEConquistas(partida).personagem.ouro
    for (const { id, evento } of MEMORIAS_DA_PEDRA) {
      expect(partida.codice.idsDescobertos).not.toContain(NOME_DA_PEDRA.id)
      const cena = naSala(partida, sala => evento ? sala.idDoEvento === evento : sala.id === 'sala.tratado')
      const acoes = evento ? { idDaEscolha: 'pedra' } : {}
      const resolvida = resolverSalaDaMasmorra(cena.partida, cena.mapa, catalogo, agora, acoes)
      expect(resolvida.memoria?.id).toBe(id)
      const conhecida = { ...cena.partida, codice: resolvida.partida.codice }
      expect(resolverSalaDaMasmorra(conhecida, cena.mapa, catalogo, agora, acoes).memoria).toBeUndefined()
      partida = atualizarCodiceEConquistas({ ...partida, codice: resolvida.partida.codice })
    }
    expect(partida.codice.idsDescobertos).toContain(NOME_DA_PEDRA.id)
    expect(partida.desafios.idsConcluidos).toContain('desafio.nome-da-pedra')
    expect(partida.personagem.ouro).toBeGreaterThanOrEqual(ouro + 60)
    expect(atualizarCodiceEConquistas(partida)).toBe(partida)
  })

  it('sem a pedra na bolsa não há escolha extra nem memória', () => {
    const evento = naSala(nova(), sala => Boolean(sala.idDoEvento))
    expect(() => resolverSalaDaMasmorra(evento.partida, evento.mapa, catalogo, agora, { idDaEscolha: 'pedra' })).toThrow('não existe')
    const arquivo = naSala(nova(), sala => sala.id === 'sala.tratado')
    expect(resolverSalaDaMasmorra(arquivo.partida, arquivo.mapa, catalogo, agora).memoria).toBeUndefined()
  })

  it('aparece na Estante Oculta só para quem não tem uma', () => {
    const abrir = (partida: PartidaLocal) => {
      const cena = naSala(partida, sala => sala.id === 'sala.estante-oculta')
      return resolverSalaDaMasmorra(cena.partida, cena.mapa, catalogo, agora).partida.masmorra.expedicaoAtiva!.bolsaDaExpedicao.some(item => item.idDaDefinicao === ID_DA_PEDRA_SEM_NOME)
    }
    expect(abrir(nova())).toBe(true)
    expect(abrir(comPedra(nova()))).toBe(false)
    const guardada = nova()
    expect(abrir({ ...guardada, personagem: { ...guardada.personagem, banco: { ...guardada.personagem.banco, inventario: [{ idDaDefinicao: ID_DA_PEDRA_SEM_NOME, quantidade: 1 }] } } })).toBe(false)
  })

  it('puxa para o mapa os eventos que ainda não ouviu', () => {
    const quase = { ...comPedra(nova()), codice: { idsDescobertos: MEMORIAS_DA_PEDRA.filter(item => item.evento !== 'vozes').map(item => item.id) as string[] } }
    expect(obterEventosQueAPedraProcura(quase)).toEqual(['vozes'])
    expect(obterEventosQueAPedraProcura(nova())).toEqual([])
    for (let semente = 1; semente <= 50; semente++) {
      const { salas } = gerarDunLiathProcedural(base('normal'), semente * 104729, { eventosProcurados: ['vozes'] })
      const eventos = salas.flatMap(sala => sala.idDoEvento ?? [])
      expect(eventos).toContain('vozes')
      expect(new Set(eventos).size).toBe(eventos.length)
    }
  })
})

describe('raridades', () => {
  it('segue as chances de cada dificuldade, e a raridade define quantos bônus a peça tem', () => {
    const quantidades = { comum: 1, incomum: 2, raro: 3, epico: 4, lendario: 5, reliquia: 0 }
    for (const dificuldade of DIFICULDADES_DE_DUN_LIATH) {
      const contagem = Object.fromEntries(RARIDADES_DO_EQUIPAMENTO.map(raridade => [raridade, 0]))
      for (let semente = 1; semente <= 3000; semente++) {
        const cena = entrar(nova(), dificuldade, semente * 7919, sala => sala.id === 'sala.arsenal')!
        const peca = resolverSalaDaMasmorra(cena.partida, cena.mapa, catalogo, agora).partida.masmorra.expedicaoAtiva!.equipamentosDaExpedicao[0]!
        contagem[peca.raridade]!++
        expect(peca.idsDosAfixos).toHaveLength(quantidades[peca.raridade])
        expect(new Set(peca.idsDosAfixos.map(id => lerAfixo(id)!.alvo)).size).toBe(peca.idsDosAfixos.length)
      }
      const { raro, epico, lendario } = CHANCES_POR_DIFICULDADE[dificuldade]
      expect(Math.abs(contagem.raro! / 3000 - raro), dificuldade).toBeLessThan(0.03)
      expect(Math.abs(contagem.epico! / 3000 - epico), dificuldade).toBeLessThan(0.03)
      expect(Math.abs(contagem.lendario! / 3000 - lendario), dificuldade).toBeLessThan(0.02)
    }
  })

  it('os bônus antigos valem o mesmo de antes, e os novos somam o que está escrito', () => {
    const estatisticas = (...idsDosAfixos: string[]) => {
      const partida = nova()
      return derivarEstatisticasDeCombateDoJogador({ ...partida, personagem: { ...partida.personagem,
        itensDeEquipamento: partida.personagem.itensDeEquipamento.map((item, indice) => indice === 0 ? { ...item, idsDosAfixos } : item) } }, catalogo)
    }
    const puro = estatisticas()
    expect(estatisticas('afixo.forca-1').atributos.forca - puro.atributos.forca).toBe(1)
    expect(estatisticas('afixo.precisao-4').precisao - puro.precisao).toBe(4)
    expect(estatisticas('afixo.defesa-2').defesa - puro.defesa).toBe(2)
    const lendaria = estatisticas('afixo.vitalidade-3', 'afixo.defesa-6')
    expect([lendaria.vidaMaxima - puro.vidaMaxima, lendaria.defesa - puro.defesa]).toEqual([36, 6])
    expect(estatisticas('afixo.desconhecido-9')).toEqual(puro)
  })
})

describe('trava de item', () => {
  it('impede a venda da peça e da pilha até destravar, inclusive depois de passar pelo banco', () => {
    const original = comPeca(nova(), 'armadura.guarnicao-elmo')
    const inicial = { ...original, personagem: { ...original.personagem, inventario: [{ idDaDefinicao: 'material.cloch', quantidade: 200 }] } }
    const travada = alternarTrava(alternarTrava(inicial, 'eq-900', agora), 'material.cloch', agora)
    expect(() => venderEquipamentoNoMercado(travada, 'eq-900', 3, agora)).toThrow('travada')
    expect(() => venderPilhaNoMercado(travada, 'material.cloch', 100, 1, agora)).toThrow('travado')
    expect(estaTravado(depositarEquipamentoNoBanco(travada, 'eq-900', agora), 'eq-900')).toBe(true)
    const livre = alternarTrava(alternarTrava(travada, 'eq-900', agora), 'material.cloch', agora)
    expect(venderEquipamentoNoMercado(livre, 'eq-900', 3, agora).personagem.ouro).toBe(inicial.personagem.ouro + 3)
    expect(venderPilhaNoMercado(livre, 'material.cloch', 100, 1, agora).personagem.ouro).toBe(inicial.personagem.ouro + 100)
    expect(() => alternarTrava(inicial, 'eq-desconhecido', agora)).toThrow('não tem')
  })
})
