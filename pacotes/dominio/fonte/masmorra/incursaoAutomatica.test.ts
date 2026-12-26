import { describe, expect, it } from 'vitest'
import { consultarResultadoDaIncursaoAutomatica, iniciarIncursaoAutomatica, finalizarIncursaoAutomatica, planejarIncursaoAutomatica } from './incursaoAutomatica'
import { criarPartidaLocal, type DefinicaoDeClasseDoPersonagem, type DefinicaoDePresente } from '../personagem/personagem'

const inicio = '2026-11-04T12:00:00.000Z'

const classe: DefinicaoDeClasseDoPersonagem = {
  id: 'errante', nome: 'Errante', resumo: 'Teste',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca' },
  idDaHabilidadeInicial: 'habilidade.abertura',
}
const presente: DefinicaoDePresente = { id: 'nenhum', nome: 'Nenhum', resumo: 'Sem presente', concessoes: [] }
function partidaComMochilaQuaseCheia() {
  const partida = criarPartidaLocal({
    idDaPartida: 'teste-incursao-capacidade', criadoEm: inicio, versaoDoConteudo: '0.1.0-dev',
    nomeDoPersonagem: 'Ailith', classeDoPersonagem: classe, presente,
  })
  return {
    ...partida,
    masmorra: { ...partida.masmorra, dunLiathFacilConquistado: true },
    personagem: {
      ...partida.personagem,
      inventario: Array.from({ length: 23 }, (_, indice) => ({
        idDaDefinicao: 'item.teste.capacidade-' + indice, quantidade: 1,
      })),
    },
  }
}

describe('Incursão Automática — núcleo determinístico', () => {
  it('exige conclusão da Fácil antes de liberar o modo separado', () => {
    expect(() => planejarIncursaoAutomatica('cautelosa', 10, 1, inicio, false)).toThrow('Conclua Dún Liath')
  })

  it('define duração, chance e saques comuns para os três presets', () => {
    const planos = (['cautelosa', 'equilibrada', 'ousada'] as const)
      .map(preset => planejarIncursaoAutomatica(preset, 0, 1, inicio, true))
    expect(planos.map(plano => (Date.parse(plano.terminaEm) - Date.parse(inicio)) / 60000)).toEqual([15, 30, 60])
    expect(planos.map(plano => plano.chanceDeSucesso)).toEqual([0.82, 0.67, 0.52])
    expect(planos.map(plano => plano.recompensaPossivel[0]?.quantidade)).toEqual([1, 3, 8])
    expect(planos.flatMap(plano => plano.recompensaPossivel.map(item => item.idDaDefinicao)))
      .toEqual(['item.dun-liath.viga', 'item.dun-liath.viga', 'item.dun-liath.viga'])
  })

  it('não conclui nem concede saques antes da duração e mantém resultado reproduzível', () => {
    const plano = planejarIncursaoAutomatica('equilibrada', 20, 17, inicio, true)
    expect(consultarResultadoDaIncursaoAutomatica(plano, '2026-11-04T12:29:59.999Z')).toEqual({
      concluida: false, sucesso: null, recompensa: [],
    })
    const resultado = consultarResultadoDaIncursaoAutomatica(plano, plano.terminaEm)
    expect(resultado.concluida).toBe(true)
    expect(consultarResultadoDaIncursaoAutomatica(plano, '2026-11-05T12:00:00Z')).toEqual(resultado)
  })

  it('valida recompensas cumulativamente e preserva a incursão quando o total excede a capacidade', () => {
    const partida = partidaComMochilaQuaseCheia()
    const plano = planejarIncursaoAutomatica('cautelosa', 5000, 0, inicio, true)
    const planoComDuasPilhas = {
      ...plano,
      recompensaPossivel: [
        { idDaDefinicao: 'item.dun-liath.viga', quantidade: 1 },
        { idDaDefinicao: 'item.dun-liath.sucata', quantidade: 1 },
      ],
    }
    expect(consultarResultadoDaIncursaoAutomatica(planoComDuasPilhas, planoComDuasPilhas.terminaEm).sucesso).toBe(true)
    const ativa = { ...partida, masmorra: { ...partida.masmorra, incursaoAutomaticaAtiva: planoComDuasPilhas } }
    expect(() => finalizarIncursaoAutomatica(ativa, planoComDuasPilhas.terminaEm))
      .toThrow('Não há espaço na bolsa para esse item.')
    expect(ativa.masmorra.incursaoAutomaticaAtiva).toEqual(planoComDuasPilhas)
    expect(ativa.personagem.inventario).toHaveLength(23)
    expect(ativa.personagem.inventario).not.toContainEqual({ idDaDefinicao: 'item.dun-liath.viga', quantidade: 1 })
  })

  it('rejeita planos persistidos com chance, semente ou recompensa inválidas antes do sorteio', () => {
    const plano = planejarIncursaoAutomatica('cautelosa', 0, 2, inicio, true)
    expect(() => consultarResultadoDaIncursaoAutomatica({ ...plano, chanceDeSucesso: 1.1 }, plano.terminaEm)).toThrow('Chance')
    expect(() => consultarResultadoDaIncursaoAutomatica({ ...plano, semente: -1 }, plano.terminaEm)).toThrow('Semente')
    expect(() => consultarResultadoDaIncursaoAutomatica({ ...plano, recompensaPossivel: [{ idDaDefinicao: '', quantidade: 1 }] }, plano.terminaEm)).toThrow('Recompensa')
    expect(() => consultarResultadoDaIncursaoAutomatica({ ...plano, recompensaPossivel: [{ idDaDefinicao: 'item.x', quantidade: 0 }] }, plano.terminaEm)).toThrow('Recompensa')
  })

  it('não permite concluir antes do início e rejeita término anterior ao início', () => {
    const planoFuturo = planejarIncursaoAutomatica('cautelosa', 0, 1, '2026-11-04T13:00:00.000Z', true)
    expect(consultarResultadoDaIncursaoAutomatica(planoFuturo, '2026-11-04T12:59:59.999Z')).toEqual({
      concluida: false, sucesso: null, recompensa: [],
    })

    const linhaTemporalCorrompida = { ...planoFuturo, terminaEm: '2026-11-04T12:59:00.000Z' }
    expect(() => consultarResultadoDaIncursaoAutomatica(
      linhaTemporalCorrompida, '2026-11-04T14:00:00.000Z',
    )).toThrow('linha temporal')
  })

  it('respeita o limite exato de início e só conclui no término planejado', () => {
    const plano = planejarIncursaoAutomatica('cautelosa', 0, 1, inicio, true)
    expect(consultarResultadoDaIncursaoAutomatica(plano, plano.iniciadaEm)).toEqual({
      concluida: false, sucesso: null, recompensa: [],
    })
    expect(consultarResultadoDaIncursaoAutomatica(plano, plano.terminaEm).concluida).toBe(true)
  })

  it('limita chance máxima e rejeita dados inválidos', () => {
    expect(planejarIncursaoAutomatica('cautelosa', 5000, 0, inicio, true).chanceDeSucesso).toBe(0.94)
    expect(() => planejarIncursaoAutomatica('ousada', -1, 0, inicio, true)).toThrow('Poder')
    expect(() => planejarIncursaoAutomatica('ousada', 1, -1, inicio, true)).toThrow('Semente')
    expect(() => planejarIncursaoAutomatica('ousada', 1, 0, 'invalido', true)).toThrow('Horário')
  })

  it('rejeita duração persistida alterada mesmo quando preset e horários são válidos', () => {
    const plano = planejarIncursaoAutomatica('cautelosa', 0, 8, inicio, true)
    const terminoAdiantado = { ...plano, terminaEm: '2026-11-04T12:01:00.000Z' }
    expect(() => consultarResultadoDaIncursaoAutomatica(terminoAdiantado, terminoAdiantado.terminaEm))
      .toThrow('duração')
    const presetTrocado = { ...plano, preset: 'ousada' as const }
    expect(() => consultarResultadoDaIncursaoAutomatica(presetTrocado, presetTrocado.terminaEm))
      .toThrow('duração')
  })



const classeTeste: DefinicaoDeClasseDoPersonagem = {
  id: 'errante', nome: 'Errante', resumo: 'Classe de teste.',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca' }, idDaHabilidadeInicial: 'habilidade.abertura',
}
const presenteTeste: DefinicaoDePresente = { id: 'nenhum', nome: 'Nenhum', resumo: 'Sem presente.', concessoes: [] }
function partidaComIncursaoConcluida() {
  let partida = criarPartidaLocal({ idDaPartida: 'teste-incursao-atomica', criadoEm: inicio,
    versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem: classeTeste,
    presente: presenteTeste })
  partida = { ...partida, masmorra: { ...partida.masmorra, dunLiathFacilConquistado: true } }
  partida = iniciarIncursaoAutomatica(partida, 'cautelosa', 0, 0, inicio)
  return { ...partida, personagem: { ...partida.personagem,
    inventario: Array.from({ length: 24 }, (_, indice) => ({ idDaDefinicao: `material.teste-${indice}`, quantidade: 1 })) } }
}

describe('Incursão Automática — resgate transacional', () => {
  it('preserva plano e inventário se a recompensa não couber, permite liberar espaço e resgatar uma única vez', () => {
    const partida = partidaComIncursaoConcluida()
    const antes = partida.personagem.inventario.map(pilha => ({ ...pilha }))
    const agora = '2026-11-04T12:15:00.000Z'

    expect(() => finalizarIncursaoAutomatica(partida, agora)).toThrow('espaço na bolsa')
    expect(partida.personagem.inventario).toEqual(antes)
    expect(partida.masmorra.incursaoAutomaticaAtiva).not.toBeNull()

    const comEspaco = { ...partida, personagem: { ...partida.personagem, inventario: antes.slice(1) } }
    const resgatada = finalizarIncursaoAutomatica(comEspaco, agora)
    expect(resgatada.masmorra.incursaoAutomaticaAtiva).toBeNull()
    expect(resgatada.personagem.inventario).toContainEqual({ idDaDefinicao: 'item.dun-liath.viga', quantidade: 1 })
    expect(resgatada.masmorra.ultimaIncursaoAutomatica?.sucesso).toBe(true)
    expect(() => finalizarIncursaoAutomatica(resgatada, agora)).toThrow('Não existe Incursão Automática ativa')
  })
})
})
