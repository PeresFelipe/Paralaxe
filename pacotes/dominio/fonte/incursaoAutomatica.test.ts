import { describe, expect, it } from 'vitest'
import { consultarResultadoDaIncursaoAutomatica, planejarIncursaoAutomatica } from './incursaoAutomatica'

const inicio = '2026-11-04T12:00:00.000Z'

describe('Incursão Automática — núcleo determinístico', () => {
  it('exige conclusão da Fácil antes de liberar o modo separado', () => {
    expect(() => planejarIncursaoAutomatica('cautelosa', 10, 1, inicio, false)).toThrow('Conclua Dún Liath')
  })

  it('define duração, chance e saques comuns para os três presets', () => {
    const planos = (['cautelosa', 'equilibrada', 'ousada'] as const)
      .map(preset => planejarIncursaoAutomatica(preset, 0, 1, inicio, true))
    expect(planos.map(plano => (Date.parse(plano.terminaEm) - Date.parse(inicio)) / 60000)).toEqual([15, 30, 60])
    expect(planos.map(plano => plano.chanceDeSucesso)).toEqual([0.82, 0.67, 0.52])
    expect(planos.map(plano => plano.recompensaPossivel[0]?.quantidade)).toEqual([1, 2, 3])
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

  it('limita chance máxima e rejeita dados inválidos', () => {
    expect(planejarIncursaoAutomatica('cautelosa', 5000, 0, inicio, true).chanceDeSucesso).toBe(0.94)
    expect(() => planejarIncursaoAutomatica('ousada', -1, 0, inicio, true)).toThrow('Poder')
    expect(() => planejarIncursaoAutomatica('ousada', 1, -1, inicio, true)).toThrow('Semente')
    expect(() => planejarIncursaoAutomatica('ousada', 1, 0, 'invalido', true)).toThrow('Horário')
  })
})


import { criarPartidaLocal, type DefinicaoDeClasseDoPersonagem, type DefinicaoDePresente } from './personagem'
import { iniciarIncursaoAutomatica, finalizarIncursaoAutomatica } from './incursaoAutomatica'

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

    expect(() => finalizarIncursaoAutomatica(partida, agora)).toThrow('capacidade')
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
