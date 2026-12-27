/** @file Visitas seguintes a Matar ou Poupar, Porta sem Insígnia, chave do Sinaleiro e a descrição que evolui. */
import { describe, expect, it } from 'vitest'
import {
  criarPartidaLocal, EVENTOS_DA_MASMORRA, gerarDunLiathProcedural, iniciarMasmorra, resolverSalaDaMasmorra, type DestinoDoProtetor, type PartidaLocal,
} from '@paralaxe/dominio'
import { obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo } from '../combate/combate'
import { obterDefinicaoDeEquipamento } from '../personagem/equipamento'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '../personagem/criacaoDePersonagem'
import { ID_DA_DESCOBERTA_DO_ARQUIVO } from '../personagem/codiceEConquistas'
import { ESTAGIOS_DO_CONHECIMENTO, obterConhecimentoDeDunLiath } from './conhecimentoDeDunLiath'
import { DUN_LIATH_FACIL, DUN_LIATH_NORMAL, obterDefinicaoDeMasmorra } from './masmorra'

const agora = '2026-01-01T00:00:00.000Z'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeMasmorra }
const sementes = Array.from({ length: 400 }, (_, i) => i * 104729)
const gerar = (semente: number, opcoes: Parameters<typeof gerarDunLiathProcedural>[2] = {}) => gerarDunLiathProcedural(DUN_LIATH_NORMAL, semente, opcoes)
const nova = (): PartidaLocal => criarPartidaLocal({
  idDaPartida: 'destino', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[0], presente: PRESENTES_INICIAIS.find(item => item.id === 'nenhum')!,
})

describe('destino do Protetor', () => {
  it('muda o que se vê, e nunca as rotas nem os riscos', () => {
    for (const semente of sementes.slice(0, 40)) {
      const [morto, poupado] = (['morto', 'poupado'] as const).map(destinoDoProtetor => gerar(semente, { destinoDoProtetor }))
      const tracado = (mapa: typeof morto) => mapa!.salas.map(({ id, tipo, idsDasProximasSalas, fracaoDeDanoDaArmadilha }) => ({ id, tipo, idsDasProximasSalas, fracaoDeDanoDaArmadilha }))
      expect(tracado(morto)).toEqual(tracado(poupado))
      const abrigo = (mapa: typeof morto) => mapa!.salas.find(sala => sala.id === 'sala.protetor')!
      expect(abrigo(morto).desocupada && abrigo(poupado).desocupada).toBe(true)
      expect(abrigo(morto).descricao).not.toBe(abrigo(poupado).descricao)
    }
    expect(gerar(1).salas.some(sala => sala.desocupada)).toBe(false)
  })

  it('cada lado tem o seu encontro, com as mesmas recompensas', () => {
    const vistos = (destinoDoProtetor: DestinoDoProtetor) => new Set(sementes.flatMap(semente => gerar(semente, { destinoDoProtetor }).salas.flatMap(sala => sala.idDoEvento ?? [])))
    expect([vistos('poupado').has('partida-calma'), vistos('poupado').has('saida-as-pressas')]).toEqual([true, false])
    expect([vistos('morto').has('partida-calma'), vistos('morto').has('saida-as-pressas')]).toEqual([false, true])
    const premios = (destino: DestinoDoProtetor) => EVENTOS_DA_MASMORRA.find(evento => evento.destinoDoProtetor === destino)!.escolhas.map(({ itens, recursos }) => ({ itens, recursos }))
    expect(premios('morto')).toEqual(premios('poupado'))
  })
})

describe('Porta sem Insígnia', () => {
  it('é rara, aparece antes do Lacre e é reconhecida depois dele', () => {
    const contar = (possuiLacreDoComandante: boolean, id: string) => sementes.filter(semente => gerar(semente, { possuiLacreDoComandante }).salas.some(sala => sala.idDoEvento === id)).length / sementes.length
    expect(contar(false, 'porta-sem-insignia')).toBeGreaterThan(0.12)
    expect(contar(false, 'porta-sem-insignia')).toBeLessThan(0.28)
    expect(contar(false, 'porta-reconhecida')).toBe(0)
    expect(contar(true, 'porta-reconhecida')).toBeGreaterThan(0.12)
    expect(contar(true, 'porta-sem-insignia')).toBe(0)
  })
})

it('o Posto do Sinaleiro entrega a Chave Enferrujada só a quem não tem', () => {
  const resolver = (chaves: number) => {
    const base = nova()
    const pronta = { ...base, personagem: { ...base.personagem, atributos: { ...base.personagem.atributos, forca: 60, vitalidade: 90 },
      inventario: chaves ? [{ idDaDefinicao: 'item.chave.enferrujada', quantidade: chaves }] : [] }, masmorra: { ...base.masmorra, contratoAceito: true } }
    const dentro = iniciarMasmorra(pronta, DUN_LIATH_FACIL, 5, agora)
    const naSala = { ...dentro, masmorra: { ...dentro.masmorra, expedicaoAtiva: { ...dentro.masmorra.expedicaoAtiva!, idDaSalaAtual: 'sala.sinaleiro' } } }
    const { partida, resultadoDeCombate } = resolverSalaDaMasmorra(naSala, DUN_LIATH_FACIL, catalogo, agora)
    expect(resultadoDeCombate?.desfecho).toBe('vitoria')
    return partida.masmorra.expedicaoAtiva!.bolsaDaExpedicao.find(item => item.idDaDefinicao === 'item.chave.enferrujada')?.quantidade ?? 0
  }
  expect([resolver(0), resolver(1)]).toEqual([1, 0])
})

it('a descrição da fortaleza avança com as descobertas', () => {
  const base = nova()
  const com = (...ids: string[]) => obterConhecimentoDeDunLiath({ ...base, codice: { ...base.codice, idsDescobertos: ids } })
  expect([com(), com('sala.sala.protetor'), com('sala.sala.protetor', 'sala.sala.tratado'), com(ID_DA_DESCOBERTA_DO_ARQUIVO)]).toEqual([...ESTAGIOS_DO_CONHECIMENTO])
})
