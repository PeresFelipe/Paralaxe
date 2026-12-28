import { describe, expect, it } from 'vitest'
import { contarCapitulosConcluidos, criarPartidaLocal, IDS_DAS_PROFISSOES, type PartidaLocal } from '@paralaxe/dominio'
import { atualizarCodiceEConquistas, ENTRADAS_DO_CODICE } from './codiceEConquistas'
import { CATEGORIAS_DAS_CONQUISTAS, CONQUISTAS } from './conquistas'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from './criacaoDePersonagem'
import { DEFINICOES_DE_EQUIPAMENTO } from './equipamento'
import { DUN_LIATH_FACIL } from '../masmorra/masmorra'
import { MISSOES } from '../cidade/missoes'
import { PROJETOS_DA_CIDADE } from '../cidade/projetosDaCidade'
import { RECEITAS_INICIAIS_DE_FABRICACAO } from '../oficios/receitasDeFabricacao'

const criar = (classeDoPersonagem: (typeof CLASSES_DE_PERSONAGEM)[number] = CLASSES_DE_PERSONAGEM[0]!, presente: (typeof PRESENTES_INICIAIS)[number] = PRESENTES_INICIAIS[0]!) => criarPartidaLocal({
  idDaPartida: 'conquistas', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem, presente,
})
const obter = (id: string) => CONQUISTAS.find(conquista => conquista.id === id)!
const alvoDe = (id: string) => obter(id).alvo
const feitas = (partida: PartidaLocal) => atualizarCodiceEConquistas(partida).desafios.idsConcluidos

describe('conquistas', () => {
  it('tem mais de 80, sem ID, nome ou descrição repetidos, e todas as categorias em uso', () => {
    expect(CONQUISTAS.length).toBeGreaterThanOrEqual(80)
    for (const campo of ['id', 'nome', 'descricao'] as const) expect(new Set(CONQUISTAS.map(item => item[campo])).size, campo).toBe(CONQUISTAS.length)
    for (const { id } of CATEGORIAS_DAS_CONQUISTAS) expect(CONQUISTAS.some(({ categoria }) => categoria === id), id).toBe(true)
    for (const { id, alvo, moedas } of CONQUISTAS) expect(Number.isInteger(alvo) && alvo > 0 && moedas > 0, id).toBe(true)
  })

  it('não muda os IDs antigos, que já estão gravados nos saves', () => {
    expect(CONQUISTAS.filter(({ id }) => id.startsWith('desafio.')).map(({ id }) => id).sort()).toEqual([
      'desafio.codice-10', 'desafio.contrato-dun-liath', 'desafio.dragao', 'desafio.nome-da-pedra', 'desafio.primeira-receita',
      'desafio.primeira-vitoria', 'desafio.primeiro-oficio-prestigio', 'desafio.primeiro-prestigio', 'desafio.rei-esquecido', 'desafio.rei-gosma',
    ])
  })

  it('ninguém começa com conquista feita, em nenhuma classe e com nenhum presente', () => {
    for (const classe of CLASSES_DE_PERSONAGEM) for (const presente of PRESENTES_INICIAIS) expect(feitas(criar(classe, presente)), `${classe.id} ${presente.id}`).toEqual([])
  })

  it('só pede o que existe no jogo', () => {
    const doCodice = (categoria: string) => ENTRADAS_DO_CODICE.filter(entrada => entrada.categoria === categoria).length
    expect(alvoDe('conquista.receitas-100')).toBeLessThanOrEqual(RECEITAS_INICIAIS_DE_FABRICACAO.length)
    expect(alvoDe('conquista.salas-10')).toBeLessThanOrEqual(DUN_LIATH_FACIL.salas.length)
    expect(alvoDe('conquista.pecas-60')).toBeLessThanOrEqual(DEFINICOES_DE_EQUIPAMENTO.length)
    expect(alvoDe('conquista.obras-todas')).toBe(PROJETOS_DA_CIDADE.length)
    expect(alvoDe('conquista.codice-300')).toBeLessThanOrEqual(doCodice('atividade') + doCodice('receita') + doCodice('material'))
    for (const [id, missao] of [['conquista.historia-maeve', 'missao.maeve'], ['conquista.historia-orla', 'missao.orla']] as const) {
      const definicao = MISSOES.find(item => item.id === missao)!
      expect(alvoDe(id)).toBe(definicao.capitulos.length)
      const partida = { ...criar(), missoes: { [missao]: { concluidos: definicao.capitulos.length, respostas: [], base: 0 } } }
      expect(contarCapitulosConcluidos(partida, missao)).toBe(alvoDe(id))
      expect(feitas(partida)).toContain(id)
    }
    expect(ENTRADAS_DO_CODICE.some(({ id }) => id === 'equipamento.reliquia.selo-de-dun-liath')).toBe(true)
  })

  it('o Prestígio de um ofício conta como todos os níveis dele', () => {
    const partida = criar()
    partida.profissoes = Object.fromEntries(IDS_DAS_PROFISSOES.map(id => [id, { nivel: 1, xp: 0, prestigio: 1 }])) as PartidaLocal['profissoes']
    expect(feitas(partida)).toEqual(expect.arrayContaining([
      'conquista.pesca-10', 'conquista.pesca-50', 'conquista.oficios-10', 'conquista.oficios-50', 'conquista.oficios-prestigio', 'desafio.primeiro-oficio-prestigio',
    ]))
  })

  it('conta vitórias por criatura e por caminho', () => {
    const partida = criar()
    partida.combate.vitoriasPorInimigo = { 'inimigo.galinha': 50, 'inimigo.rato': 40, 'inimigo.porco': 9 }
    expect(obter('conquista.caminho-estrada').progresso(partida)).toBe(3)
    expect(feitas(partida)).toEqual(['conquista.vitorias-10', 'conquista.galinha-50'])
    partida.combate.vitoriasPorInimigo['inimigo.estrada-lobo'] = 1
    expect(feitas(partida)).toEqual(expect.arrayContaining(['conquista.vitorias-100', 'conquista.caminho-estrada']))
  })

  it('as moedas pagas completam outra conquista na mesma vez, e nada é pago de novo', () => {
    const partida = criar()
    partida.personagem.ouro = 495
    partida.jornada.idsDasReceitasFabricadas = [RECEITAS_INICIAIS_DE_FABRICACAO[0]!.id]
    const depois = atualizarCodiceEConquistas(partida)
    expect(depois.desafios.idsPremiados).toEqual(['desafio.primeira-receita', 'conquista.moedas-500'])
    expect(depois.personagem.ouro).toBe(495 + obter('desafio.primeira-receita').moedas + obter('conquista.moedas-500').moedas)
    expect(atualizarCodiceEConquistas(depois)).toBe(depois)
  })

  it('uma conquista feita continua feita quando o que ela mede diminui', () => {
    const partida = criar()
    partida.personagem.ouro = 600
    const rica = atualizarCodiceEConquistas(partida)
    const pobre = atualizarCodiceEConquistas({ ...rica, personagem: { ...rica.personagem, ouro: 0 } })
    expect(pobre.desafios.idsConcluidos).toContain('conquista.moedas-500')
    expect(pobre.personagem.ouro).toBe(0)
  })
})
