/** @file Lições de técnica, situações causadas pelo herói, condição defensiva por recurso e armas com elemento. */
import { describe, expect, it } from 'vitest'
import {
  aprenderTecnica, configurarCondicaoDefensiva, configurarHabilidadesAtivas, criarPartidaLocal, obterFaltasDaLicao, simularCombate, type IdDaClasseDoPersonagem, type PartidaLocal,
} from '@paralaxe/dominio'
import {
  CLASSES_DE_PERSONAGEM, CONJUNTOS_ANTES_DA_MASMORRA, HABILIDADES_DE_COMBATE, LICOES_DE_TECNICA, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento,
  obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterLicaoDeTecnica, PRESENTES_INICIAIS,
} from '../indice'

const agora = '2026-12-26T12:00:00.000Z'
const catalogo = { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate }
type Atributos = PartidaLocal['personagem']['atributos']
const nova = (id: IdDaClasseDoPersonagem, atributos: Partial<Atributos> = {}, nivel = 30): PartidaLocal => {
  const partida = criarPartidaLocal({ idDaPartida: 'licoes', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
    classeDoPersonagem: CLASSES_DE_PERSONAGEM.find(classe => classe.id === id)!, presente: PRESENTES_INICIAIS.find(item => item.id === 'nenhum')! })
  return { ...partida, personagem: { ...partida.personagem, nivel, ouro: 1000, atributos: { ...partida.personagem.atributos, ...atributos } } }
}
const comTecnicas = (partida: PartidaLocal, ...ids: string[]) => configurarHabilidadesAtivas({ ...partida, personagem: { ...partida.personagem, idsDasHabilidadesConhecidas: ids } },
  [ids[0] ?? null, ids[1] ?? null, ids[2] ?? null, ids[3] ?? null], agora)
const comArma = (partida: PartidaLocal, idDaDefinicao: string): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem,
  itensDeEquipamento: [{ idDaInstancia: 'eq-90', idDaDefinicao, nivelDeReforco: 0 }], equipamento: { maoPrincipal: 'eq-90' } } })

describe('lições', () => {
  it('ensinam toda técnica de classe que o contrato não dá a todos, e nenhuma lição repete', () => {
    const ids = LICOES_DE_TECNICA.map(licao => licao.idDaTecnica)
    expect(new Set(ids).size).toBe(ids.length)
    const deTodos = Object.values(CONJUNTOS_ANTES_DA_MASMORRA).flat()
    const semLicao = HABILIDADES_DE_COMBATE.map(({ id }) => id).filter(id => !ids.includes(id))
    expect(semLicao.toSorted()).toEqual(['habilidade.calculado-ataque', 'habilidade.folego-de-combate', 'habilidade.instintiva-guarda', 'habilidade.recuo'])
    for (const id of semLicao.filter(id => id !== 'habilidade.instintiva-guarda')) expect(deTodos).toContain(id)
  })

  it('qualquer classe aprende com nível, atributo e moedas, e nada muda nas quatro em uso', () => {
    const licao = obterLicaoDeTecnica('habilidade.lanca-de-fogo')!
    expect(obterFaltasDaLicao(nova('guerreiro', {}, 1), licao).map(falta => falta.tipo)).toEqual(['nivel', 'inteligencia'])
    for (const { id } of CLASSES_DE_PERSONAGEM) {
      const pronta = nova(id, { inteligencia: 14 })
      const depois = aprenderTecnica(pronta, licao, agora)
      expect(depois.personagem.idsDasHabilidadesConhecidas).toContain(licao.idDaTecnica)
      expect(depois.personagem.ouro).toBe(1000 - licao.preco)
      expect(depois.personagem.espacosDeHabilidadesAtivas).toEqual(pronta.personagem.espacosDeHabilidadesAtivas)
      expect(() => aprenderTecnica(depois, licao, agora)).toThrow('já conhece')
    }
    expect(() => aprenderTecnica({ ...nova('mago', { inteligencia: 14 }), personagem: { ...nova('mago', { inteligencia: 14 }).personagem, ouro: 1 } }, licao, agora)).toThrow('falta')
  })
})

describe('situações no inimigo', () => {
  const situacoes = (partida: PartidaLocal, inimigo: string, semente = 7) =>
    simularCombate(partida, catalogo, inimigo, semente).registro.filter(entrada => entrada.alvo === 'inimigo').map(entrada => entrada.mensagem.split(/[ :]/)[0])
  it.each([
    ['habilidade.corte-profundo', 'Sangramento'], ['habilidade.golpe-envenenado', 'Veneno'], ['habilidade.pancada-surda', 'Atordoamento'],
    ['habilidade.lanca-de-fogo', 'Queimadura'], ['habilidade.sopro-de-geada', 'Congelamento'],
  ])('%s causa %s', (tecnica, situacao) => {
    expect(situacoes(comTecnicas(nova('errante', { vitalidade: 60 }), tecnica), 'inimigo.ogro')).toContain(situacao)
  })

  it('respeita imunidade, e sem fonte não acontece nada', () => {
    expect(situacoes(comTecnicas(nova('errante', { vitalidade: 60 }), 'habilidade.corte-profundo'), 'inimigo.golem')).toEqual([])
    expect(situacoes(nova('errante', { vitalidade: 60 }), 'inimigo.ogro')).toEqual([])
  })

  it('o veneno pode dar o último golpe', () => {
    const lutas = Array.from({ length: 200 }, (_, semente) => simularCombate(comTecnicas(nova('errante', { vitalidade: 60 }), 'habilidade.golpe-envenenado'), catalogo, 'inimigo.ogro', semente))
    expect(lutas.some(({ desfecho, registro }) => desfecho === 'vitoria' && !registro.at(-2)?.dano)).toBe(true)
    for (const { vidaDoInimigo } of lutas) expect(Number.isInteger(vidaDoInimigo)).toBe(true)
  })

  it('a fraqueza ao elemento encurta a luta', () => {
    const duracao = (arma: string, inimigo: string) => Array.from({ length: 60 }, (_, semente) => simularCombate(comArma(nova('guerreiro', { vitalidade: 200, forca: 30 }), arma), catalogo, inimigo, semente).duracaoEmSegundos).reduce((a, b) => a + b, 0)
    expect(duracao('caminho.lamina-de-geada', 'inimigo.dragao')).toBeLessThan(duracao('arma.grianchloch-espada', 'inimigo.dragao'))
    expect(duracao('caminho.espada-do-dragao', 'inimigo.dragao')).toBeGreaterThan(duracao('caminho.lamina-de-geada', 'inimigo.dragao'))
  })
})

describe('condição defensiva', () => {
  const usos = (partida: PartidaLocal, nome: string) => simularCombate(partida, catalogo, 'inimigo.ogro', 3).registro.filter(entrada => entrada.mensagem.startsWith(nome))
  it('Respiro da Mente espera a Mana baixar, e a escolha do jogador manda', () => {
    const base = comTecnicas(nova('mago', { vitalidade: 60, mente: 3 }), 'habilidade.arcano-pulso', 'habilidade.arcano-faisca', 'habilidade.lanca-de-fogo', 'habilidade.respiro-da-mente')
    const [primeiro] = usos(base, 'Respiro da Mente')
    const cedo = usos(configurarCondicaoDefensiva(base, 'habilidade.respiro-da-mente', { recurso: 'mana', porcentagem: 90 }, agora), 'Respiro da Mente')[0]
    expect(primeiro).toBeDefined()
    expect(cedo!.instanteEmSegundos).toBeLessThan(primeiro!.instanteEmSegundos)
    const vida = configurarCondicaoDefensiva(base, 'habilidade.respiro-da-mente', { recurso: 'vida', porcentagem: 1 }, agora)
    expect(usos(vida, 'Respiro da Mente')).toEqual([])
    expect(configurarCondicaoDefensiva(vida, 'habilidade.respiro-da-mente', null, agora).combate.preferencias.condicoesDefensivas).toEqual({})
    expect(() => configurarCondicaoDefensiva(base, 'habilidade.outra', null, agora)).toThrow('aprendida')
  })
})

describe('Ritmo, Ressonância e Guarda da árvore', () => {
  const lutar = (partida: PartidaLocal, nos: string[]) => simularCombate({ ...partida, personagem: { ...partida.personagem,
    prestigio: { ...partida.personagem.prestigio, idsDosNosDesbloqueados: nos.map(no => `prestigio.${no}`) } } }, catalogo, 'inimigo.golem', 5)
  const conta = (resultado: ReturnType<typeof lutar>, trecho: string) => resultado.registro.filter(({ mensagem }) => mensagem.includes(trecho)).length
  const variada = comTecnicas(nova('guerreiro', { vitalidade: 200, vigor: 20 }), 'habilidade.forca-golpe', 'habilidade.corte-profundo')
  const repetida = comTecnicas(nova('guerreiro', { vitalidade: 200, vigor: 20 }), 'habilidade.forca-golpe')

  it('o Mestre do Ritmo só fortalece quem alterna técnicas', () => {
    expect(conta(lutar(variada, ['tecnica.ritmo-mestre']), 'no Ritmo')).toBeGreaterThan(0)
    expect(conta(lutar(repetida, ['tecnica.ritmo-mestre']), 'no Ritmo')).toBe(0)
    expect(conta(lutar(variada, []), 'no Ritmo')).toBe(0)
    expect(lutar(variada, ['tecnica.combate-ritmo']).duracaoEmSegundos).toBeLessThan(lutar(variada, []).duracaoEmSegundos)
  })
  it('a Sobrecarga pede magias diferentes', () => {
    const mago = (...ids: string[]) => comTecnicas(nova('mago', { vitalidade: 200, mente: 30 }), ...ids)
    expect(conta(lutar(mago('habilidade.arcano-pulso', 'habilidade.arcano-faisca'), ['arcano.sobrecarga']), 'com Sobrecarga')).toBeGreaterThan(0)
    expect(conta(lutar(mago('habilidade.arcano-pulso'), ['arcano.sobrecarga']), 'com Sobrecarga')).toBe(0)
  })
  it('o Bastião Sagrado devolve Vida na defesa depois de golpes físicos', () => {
    const partida = configurarCondicaoDefensiva(comTecnicas(nova('guerreiro', { vitalidade: 60 }), 'habilidade.recuo'), 'habilidade.recuo', { recurso: 'vida', porcentagem: 90 }, agora)
    expect(conta(lutar(partida, ['hibrido.corpo-espirito.sagrado-bastiao']), 'Bastião Sagrado recupera')).toBeGreaterThan(0)
  })
})
