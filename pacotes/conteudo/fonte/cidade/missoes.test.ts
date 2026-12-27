/** As histórias precisam terminar, pagar o prometido e tratar as duas decisões do mesmo jeito. */
import { describe, expect, it } from 'vitest'
import { concluirCapitulo, criarPartidaLocal, ehEntrega, obterSituacaoDaMissao, obterTarefaDaMissao, responderNaMissao, type DefinicaoDaMissao, type PartidaLocal } from '@paralaxe/dominio'
import { CLASSES_DE_PERSONAGEM, descreverPedido, MISSOES, MORADORES_DOS_PEDIDOS, obterFalaDoMorador, obterMarcasDasMissoes, obterPrecoDeVendaDoItem, PRESENTES_INICIAIS } from '../indice'

const agora = '2026-12-26T12:00:00.000Z'
const nova = criarPartidaLocal({ idDaPartida: 'missoes', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const pronta: PartidaLocal = { ...nova, combate: { ...nova.combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, dunLiathFacilConquistado: true }, pedidos: { quadrosFechados: 1, trocaUsada: false, pedidos: [] } }
const [maeve, orla] = MISSOES as [DefinicaoDaMissao, DefinicaoDaMissao]

/** Faz a tarefa em andamento sem passar pelos ofícios nem pelas lutas. */
function cumprir(partida: PartidaLocal, missao: DefinicaoDaMissao): PartidaLocal {
  const tarefa = obterTarefaDaMissao(partida, missao)!
  if (ehEntrega(tarefa)) return { ...partida, personagem: { ...partida.personagem, inventario: [{ idDaDefinicao: tarefa.alvo, quantidade: tarefa.quantidade }] } }
  const vitorias = partida.combate.vitoriasPorInimigo ?? {}
  return { ...partida, combate: { ...partida.combate, vitoriasPorInimigo: { ...vitorias, [tarefa.alvo]: (vitorias[tarefa.alvo] ?? 0) + tarefa.quantidade } } }
}
/** Percorre a história escolhendo a primeira ou a última resposta de cada capítulo. */
function percorrer(partida: PartidaLocal, missao: DefinicaoDaMissao, posicao: 0 | -1): PartidaLocal {
  return missao.capitulos.reduce((atual, { respostas }) =>
    concluirCapitulo(cumprir(responderNaMissao(atual, missao, respostas.at(posicao)!.id, agora), missao), missao, agora), partida)
}

describe('abertura', () => {
  it('Maeve espera o primeiro quadro fechado; Orla também espera Dún Liath', () => {
    expect(MISSOES.map(missao => obterSituacaoDaMissao(nova, missao))).toEqual(['fechada', 'fechada'])
    expect(MISSOES.map(missao => obterSituacaoDaMissao({ ...pronta, masmorra: nova.masmorra }, missao))).toEqual(['conversa', 'fechada'])
    expect(MISSOES.map(missao => obterSituacaoDaMissao(pronta, missao))).toEqual(['conversa', 'conversa'])
  })
})

describe('andamento', () => {
  it('só vitórias depois da conversa contam', () => {
    const veterana = { ...pronta, combate: { ...pronta.combate, vitoriasPorInimigo: { 'inimigo.rato': 500 } }, missoes: { [maeve.id]: { concluidos: 1, respostas: ['servir'], base: 0 } } }
    const seguindo = responderNaMissao(veterana, maeve, 'seguir', agora)
    expect(obterSituacaoDaMissao(seguindo, maeve)).toBe('tarefa')
    expect(obterSituacaoDaMissao(cumprir(seguindo, maeve), maeve)).toBe('pronta')
  })
  it('retira a entrega uma vez e não repete conversa nem pagamento', () => {
    const cumprida = cumprir(responderNaMissao(pronta, maeve, 'servir', agora), maeve)
    const depois = concluirCapitulo(cumprida, maeve, agora)
    expect(depois.personagem.inventario).toEqual([])
    expect(depois.personagem.ouro - cumprida.personagem.ouro).toBe(maeve.capitulos[0]!.moedas)
    expect(() => concluirCapitulo(depois, maeve, agora)).toThrow('ainda não terminou')
    expect(() => responderNaMissao(cumprida, maeve, 'servir', agora)).toThrow('já aconteceu')
    expect(() => responderNaMissao(pronta, maeve, 'outra', agora)).toThrow('Escolha uma')
    expect(() => concluirCapitulo(responderNaMissao(pronta, maeve, 'servir', agora), maeve, agora)).toThrow('ainda não terminou')
  })
  it.each(MISSOES)('$id termina com o mesmo prêmio nas duas decisões', missao => {
    const finais = ([0, -1] as const).map(posicao => percorrer(pronta, missao, posicao))
    for (const final of finais) {
      expect(obterSituacaoDaMissao(final, missao)).toBe('concluida')
      expect(final.personagem.ouro - pronta.personagem.ouro).toBe(missao.capitulos.reduce((soma, { moedas }) => soma + moedas, 0))
      expect(final.cartas.pacotesDisponiveis).toBe(pronta.cartas.pacotesDisponiveis + 1)
    }
    expect(obterMarcasDasMissoes(finais[0]!)).not.toEqual(obterMarcasDasMissoes(finais[1]!))
    expect(new Set([pronta, ...finais].map(partida => obterFalaDoMorador(partida, missao.morador))).size).toBe(3)
  })
})

describe('textos e tarefas', () => {
  const capitulos = MISSOES.flatMap(missao => missao.capitulos.map(capitulo => ({ nome: `${missao.id}: ${capitulo.titulo}`, ...capitulo })))
  it.each(capitulos)('$nome pede algo que existe e paga mais que a venda', ({ tarefa, moedas }) => {
    expect(descreverPedido({ ...tarefa, base: 0, moedas, concluido: false })).not.toMatch(/itens|uma criatura/)
    if (tarefa.modo !== 'luta') expect(moedas).toBeGreaterThan((obterPrecoDeVendaDoItem(tarefa.alvo) ?? 0) * tarefa.quantidade)
  })
  it('as falas lembram do Protetor, da pedra e da outra história', () => {
    const lembrar = (partida: PartidaLocal) => MISSOES.map(missao => missao.capitulos.map(item => [...item.conversa(partida), ...item.desfecho(partida)].join(' ')).join(' '))
    const comProtetor = (dunLiathProtetor: 'poupado' | 'morto') => lembrar({ ...pronta, masmorra: { ...pronta.masmorra, dunLiathProtetor } })
    expect(comProtetor('poupado')).not.toEqual(comProtetor('morto'))
    expect(lembrar(pronta).join(' ')).not.toMatch(/Protetor|Síochána/)
    expect(lembrar({ ...pronta, codice: { idsDescobertos: ['memoria.nome'] } })[1]).toContain('Síochána')
    expect(lembrar(percorrer(pronta, orla, 0))[0]).toContain('Orla me contou')
    expect(lembrar(percorrer(pronta, maeve, 0))[1]).toContain('Tadhg')
  })
  it('todo morador do quadro continua com uma fala', () => {
    for (const modo of Object.keys(MORADORES_DOS_PEDIDOS) as (keyof typeof MORADORES_DOS_PEDIDOS)[]) expect(obterFalaDoMorador(nova, modo)).toBeTruthy()
  })
})
