import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, simularCombateComContinuidade, type EntradaDoRegistroDeCombate, type PartidaLocal, type ResultadoDeCombate } from '@paralaxe/dominio'
import { catalogoDeCombate } from '@/funcionalidades/aventura/duelo/combateDaEstrada'
import { prepararCuras } from '@/funcionalidades/aventura/suprimentos/suprimentos'
import { iniciarExpedicao, resolverSala } from '@/funcionalidades/aventura/masmorra/acoesDaMasmorra'
import { escreverDiarioDaDerrota } from './diarioDaDerrota'
import ResumoDaDerrota from './ResumoDaDerrota'

const agora = '2026-12-27T12:00:00.000Z'
const CAMPO = 'item.consumivel.campo-preparacao'
const nova = criarPartidaLocal({ idDaPartida: 'derrota', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const comCuras = (quantidade: number, pontosDeAtributoDisponiveis = 0): PartidaLocal => prepararCuras({ ...nova, personagem: { ...nova.personagem, pontosDeAtributoDisponiveis, inventario: [{ idDaDefinicao: CAMPO, quantidade }] } }, agora)
const linha = (resto: Partial<EntradaDoRegistroDeCombate>) => ({ instanteEmSegundos: 1, agente: 'inimigo', tipo: 'basico', mensagem: '', ...resto }) as EntradaDoRegistroDeCombate
const perder = (registro: EntradaDoRegistroDeCombate[], resto: Partial<ResultadoDeCombate> = {}) => ({ desfecho: 'derrota', vidaDoInimigo: 30, itensConsumidos: [], registro, ...resto }) as unknown as ResultadoDeCombate

describe('diário da derrota', () => {
  it('conta numa luta de verdade todo o dano que derrubou o herói', () => {
    const partida = comCuras(0)
    const resultado = simularCombateComContinuidade(partida, catalogoDeCombate, 'inimigo.dragao', 7)
    expect(resultado.desfecho).toBe('derrota')
    const diario = escreverDiarioDaDerrota(partida, resultado, 'Dragão da Gruta')!
    expect(diario.danoRecebido).toBeGreaterThanOrEqual(resultado.jogador.vidaMaxima)
    expect(diario.causas.map(({ nome }) => nome)).toContain('Queimadura')
  })
  it('junta cada causa, da maior para a menor, e ignora o dano que o herói deu', () => {
    const diario = escreverDiarioDaDerrota(comCuras(4), perder([
      linha({ mensagem: 'Lobo causa 5 de dano.', dano: 5 }), linha({ mensagem: 'Lobo causa 6 de dano.', dano: 6 }),
      linha({ tipo: 'habilidade', mensagem: 'Lobo usa Mordida Feroz e causa 20 de dano.', dano: 20 }),
      linha({ agente: 'system', tipo: 'situacao', mensagem: 'Sangramento causa 3 de dano.', dano: 3 }),
      linha({ agente: 'system', tipo: 'situacao', alvo: 'inimigo', mensagem: 'Veneno causa 9 de dano.', dano: 9 }),
      linha({ agente: 'jogador', mensagem: 'Ataque básico causa 8 de dano.', dano: 8 }),
    ]), 'Lobo')!
    expect(diario.causas).toEqual([{ nome: 'Mordida Feroz', dano: 20 }, { nome: 'Golpe comum', dano: 11 }, { nome: 'Sangramento', dano: 3 }])
  })
  it('na vitória não há diário', () => {
    expect(escreverDiarioDaDerrota(nova, perder([], { desfecho: 'vitoria' }), 'Lobo')).toBeNull()
  })
  it('aconselha no máximo duas coisas e nada do que a pessoa já fez', () => {
    const aviso = [linha({ tipo: 'avisoDeAtaque', mensagem: 'Lobo prepara Mordida Feroz por 2s.' }), linha({ tipo: 'habilidade', mensagem: 'Lobo usa Mordida Feroz e causa 20 de dano.', dano: 20 })]
    const guarda = linha({ agente: 'jogador', tipo: 'guarda', mensagem: 'Você ergue a guarda.' })
    const conselhos = (partida: PartidaLocal, resultado: ResultadoDeCombate) => escreverDiarioDaDerrota(partida, resultado, 'Lobo')!.conselhos
    expect(conselhos(comCuras(1, 2), perder(aviso))).toEqual(['Leve pelo menos 4 curas prontas.', 'Erga a guarda quando ele preparar Mordida Feroz: o dano cai pela metade.'])
    expect(conselhos(comCuras(4), perder([...aviso, guarda])).join()).not.toMatch(/guarda|curas/)
    expect(conselhos(comCuras(1), perder([guarda], { itensConsumidos: [{ idDaDefinicao: CAMPO, quantidade: 3 }] }))).toEqual(['Reponha as curas que você gastou.'])
  })
  it('ao cair na masmorra, a expedição acaba e o diário vem com o resultado', () => {
    const comContrato = { ...comCuras(0), combate: { ...comCuras(0).combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, contratoAceito: true } }
    const dentro = iniciarExpedicao('facil', 7)(comContrato, agora).partida
    const expedicaoAtiva = { ...dentro.masmorra.expedicaoAtiva!, idDaSalaAtual: 'sala.fairtheoir', recursos: { ...dentro.masmorra.expedicaoAtiva!.recursos, vida: 1 } }
    const { partida, diario, mensagem } = resolverSala()({ ...dentro, masmorra: { ...dentro.masmorra, expedicaoAtiva } }, agora)
    expect(partida.masmorra.expedicaoAtiva).toBeNull()
    expect(mensagem).toContain('Você perdeu a luta')
    expect(diario?.inimigo).toContain('Fairtheoir')
    expect(diario?.causas.length).toBeGreaterThan(0)
  })
  it('mostra o que faltou, a causa e o conselho', () => {
    const html = renderToStaticMarkup(<ResumoDaDerrota diario={{ inimigo: 'Lobo', vidaQueFaltava: 30, danoRecebido: 40, causas: [{ nome: 'Mordida', dano: 40 }], conselhos: ['Descanse.'] }} />)
    for (const trecho of ['30 de Vida', 'Mordida', '40 de dano', 'Descanse.']) expect(html).toContain(trecho)
  })
})
