import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { gravarFormatoLegado, lerFormatoLegado } from './formatoLegado'
import { validarIntegridadeDaPartida } from './validarIntegridadeDaPartida'

function partida() {
  return criarPartidaLocal({ idDaPartida: 'integridade', criadoEm: '2026-11-07T00:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
    classeDoPersonagem: { id: 'errante', nome: 'Errante', resumo: '', atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 }, equipamentosIniciais: { maoPrincipal: 'arma.viagem-lanca' }, idDaHabilidadeInicial: 'habilidade.abertura' },
    presente: { id: 'nenhum', nome: 'Nenhum', resumo: '', concessoes: [] } })
}

describe('integridade do agregado migrado', () => {
  it('aceita a partida inicial sem alterá-la e preserva extensões opcionais', () => {
    const atual = { ...partida(), extensaoFutura: { ativa: true } }
    const copia = structuredClone(atual)
    expect(() => validarIntegridadeDaPartida(atual)).not.toThrow()
    expect(atual).toEqual(copia)
  })
  it('guarda e lê de volta as vitórias nos caminhos e recusa contagem inválida', () => {
    const atual = partida()
    atual.combate.vitoriasPorInimigo = { 'inimigo.estrada-lobo': 3, 'inimigo.rei-gosma': 1 }
    const lida = lerFormatoLegado(gravarFormatoLegado(atual)) as PartidaLocal
    expect(() => validarIntegridadeDaPartida(lida)).not.toThrow()
    expect(lida.combate.vitoriasPorInimigo).toEqual(atual.combate.vitoriasPorInimigo)
    lida.combate.vitoriasPorInimigo = { 'inimigo.rei-gosma': -1 }
    expect(() => validarIntegridadeDaPartida(lida)).toThrow('vitoriasPorInimigo')
  })
  it('guarda e lê de volta as ampliações, os desafios pagos, as travas e as raridades novas', () => {
    const atual = partida()
    atual.personagem.ampliacoes = { bolsa: 2, banco: 5 }
    atual.desafios.idsPremiados = ['desafio.primeira-receita']
    atual.personagem.idsTravados = ['eq-1', 'material.cloch', 'item.chave.enferrujada']
    atual.personagem.itensDeEquipamento.push({ idDaInstancia: 'eq-77', idDaDefinicao: 'reliquia.selo-de-dun-liath', nivelDeReforco: 0, raridade: 'reliquia', idsDosAfixos: [] },
      { idDaInstancia: 'eq-78', idDaDefinicao: 'armadura.guarnicao-elmo', nivelDeReforco: 0, raridade: 'lendario', idsDosAfixos: ['afixo.forca-3', 'afixo.defesa-6'] })
    const lida = lerFormatoLegado(gravarFormatoLegado(atual))
    expect(lida).toEqual(atual)
    expect(() => validarIntegridadeDaPartida(lida)).not.toThrow()
  })
  it.each([
    ['ouro negativo', (p: PartidaLocal) => { p.personagem.ouro = -1 }],
    ['quantidade fracionária', (p: PartidaLocal) => { p.personagem.inventario = [{ idDaDefinicao: 'item', quantidade: 1.5 }] }],
    ['pilha repetida', (p: PartidaLocal) => { p.personagem.inventario = [{ idDaDefinicao: 'item', quantidade: 1 }, { idDaDefinicao: 'item', quantidade: 2 }] }],
    ['instância duplicada entre banco e mochila', (p: PartidaLocal) => { p.personagem.banco.itensDeEquipamento = [...p.personagem.itensDeEquipamento] }],
    ['referência de equipamento perdida', (p: PartidaLocal) => { p.personagem.equipamento.maoPrincipal = 'ausente' }],
    ['número infinito em campo opcional', (p: PartidaLocal) => { p.personagem.prestigio.pontos = Infinity }],
    ['relógio inválido', (p: PartidaLocal) => { p.ocioso.atividadeAtiva = { idDaDefinicaoDaAtividade: 'coleta', iniciadoEm: 'ontem', processadoPorUltimoEm: 'agora', segundosRestantes: 0 } }],
    ['ampliação acima do máximo', (p: PartidaLocal) => { p.personagem.ampliacoes = { bolsa: 6, banco: 0 } }],
    ['trava repetida', (p: PartidaLocal) => { p.personagem.idsTravados = ['a', 'a'] }],
    ['desafio premiado repetido', (p: PartidaLocal) => { p.desafios.idsPremiados = ['a', 'a'] }],
    ['habilidade equipada desconhecida', (p: PartidaLocal) => { p.personagem.espacosDeHabilidadesAtivas[0] = 'inexistente' }],
  ])('recusa %s', (_nome, corromper) => {
    const atual = partida(); corromper(atual)
    expect(() => validarIntegridadeDaPartida(atual)).toThrow('Partida inválida')
  })
  it('recusa subsistemas malformados e dados cíclicos sem travar a leitura', () => {
    const atual = partida()
    expect(() => validarIntegridadeDaPartida({ ...atual, personagem: { ...atual.personagem, banco: null } })).toThrow('banco')
    expect(() => validarIntegridadeDaPartida({ ...atual, grupo: [] })).toThrow('grupo')
    const circular: Record<string, unknown> = { ...atual }; circular.circular = circular
    expect(() => validarIntegridadeDaPartida(circular)).toThrow('circular')
  })
})

describe('subsistemas retomáveis', () => {
  it.each([
    ['parceiro ativo ausente', (p: PartidaLocal) => { p.grupo.idsDosParceirosAtivos = ['ausente'] }],
    ['vínculo inválido', (p: PartidaLocal) => { (p.grupo.parceiros['parceira.mira'] as unknown as Record<string, unknown>).vinculo = 'inválido' }],
    ['meta sem horário', (p: PartidaLocal) => { p.jornada.meta = { idDaDefinicaoDaReceita: 'receita', selecionadoEm: '', concluidoEm: null } }],
    ['reforço fora do domínio', (p: PartidaLocal) => { (p.personagem.itensDeEquipamento[0] as unknown as Record<string, unknown>).nivelDeReforco = 3 }],
  ])('recusa %s sem reparar ou apagar o save', (_nome, corromper) => {
    const atual = partida()
    corromper(atual)
    const copia = structuredClone(atual)
    expect(() => validarIntegridadeDaPartida(atual)).toThrow('Partida inválida')
    expect(atual).toEqual(copia)
  })
  it.each([
    { preset: 'inexistente' }, { semente: -1 }, { chanceDeSucesso: 2 },
    { terminaEm: '2026-11-06T00:00:00.000Z' },
  ])('recusa plano de incursão corrompido: %j', alteracao => {
    const atual = partida()
    Object.assign(atual.masmorra, { incursaoAutomaticaAtiva: {
      preset: 'cautelosa', semente: 1, chanceDeSucesso: 0.82, recompensaPossivel: [],
      iniciadaEm: '2026-11-07T00:00:00.000Z', terminaEm: '2026-11-07T00:15:00.000Z', ...alteracao,
    } })
    expect(() => validarIntegridadeDaPartida(atual)).toThrow('Partida inválida')
  })
})

  it('recusa estruturas excessivamente profundas antes de esgotar a pilha de execução', () => {
    const atual = partida()
    let aninhado: Record<string, unknown> = {}
    const raiz = aninhado
    for (let nivel = 0; nivel < 300; nivel++) {
      const proximo: Record<string, unknown> = {}
      aninhado.filho = proximo
      aninhado = proximo
    }
    const corrompida = { ...atual, extensaoFutura: raiz }
    expect(() => validarIntegridadeDaPartida(corrompida)).toThrow('profundidade máxima excedida')
  })

/** Troca um campo pelo caminho, como faria um arquivo editado à mão. `undefined` apaga o campo. */
function estragar(alvo: object, caminho: string, valor: unknown) {
  const campos = caminho.split('/'), ultimo = campos.pop()!
  const dono = campos.reduce<Record<string, unknown>>((atual, campo) => atual[campo] as Record<string, unknown>, alvo as Record<string, unknown>)
  if (valor === undefined) delete dono[ultimo]
  else dono[ultimo] = valor
}

/** Uma cópia importada ou baixada da conta passa por aqui antes de entrar no navegador: cada campo estragado precisa ser notado. */
describe('campos estragados em cópias e na conta', () => {
  it.each<[string, string, unknown]>([
    ['modoDaPartida', 'modoDaPartida', 'NUVEM'],
    ['segundosDeJogo', 'segundosDeJogo', -5],
    ['personagem.idDaClasse', 'personagem/idDaClasse', 'bardo'],
    ['personagem.idDoPresente', 'personagem/idDoPresente', 'coroa'],
    ['equipamento.cauda', 'personagem/equipamento/cauda', null],
    ['habilidades', 'personagem/idsDasHabilidadesConhecidas', 'todas'],
    ['identificador reservado', 'personagem/inventario', [{ idDaDefinicao: 'toString', quantidade: 1 }]],
    ['cartas.dragao', 'cartas/cartasEquipadasPorProfissao', { dragao: 'carta' }],
    ['carta não descoberta', 'cartas/cartasEquipadasPorProfissao', { mineracao: 'carta.que-nao-tem' }],
    ['cartas.copiasPorCarta', 'cartas/copiasPorCarta', { 'carta.que-nao-tem': 2 }],
    ['cartas.sobrasPorEspaco.dragao', 'cartas/sobrasPorEspaco', { dragao: { xp: 0, itens: 0, material: 0 } }],
    ['cartas.sobrasPorEspaco.pesca.xp', 'cartas/sobrasPorEspaco', { pesca: { xp: 100, itens: 0, material: 0 } }],
    ['ocioso.prioridade', 'ocioso/prioridade', 'tudo'],
    ['ocioso.atividadeAtiva.segundosRestantes', 'ocioso/atividadeAtiva', { idDaDefinicaoDaAtividade: 'coleta', iniciadoEm: '2026-11-07T00:00:00.000Z', processadoPorUltimoEm: '2026-11-07T00:00:00.000Z', segundosRestantes: -1 }],
    ['fabricacao.receitaAtiva', 'fabricacao/receitaAtiva', undefined],
    ['habilidade.recuo.recurso', 'combate/preferencias/condicoesDefensivas', { 'habilidade.recuo': { recurso: 'sorte', porcentagem: 40 } }],
    ['habilidade.recuo.porcentagem', 'combate/preferencias/condicoesDefensivas', { 'habilidade.recuo': { recurso: 'mana', porcentagem: 0 } }],
    ['consumiveis', 'combate/preferencias/espacosDeConsumiveis', []],
    ['consumivel.recurso', 'combate/preferencias/espacosDeConsumiveis/0/recursoDeUsoAutomatico', 'sorte'],
    ['consumivel.limiar', 'combate/preferencias/espacosDeConsumiveis/0/porcentagemDoLimiarDeUsoAutomatico', 101],
    ['combate.loboDerrotado', 'combate/loboDerrotado', 'sim'],
    ['masmorra.contratoAceito', 'masmorra/contratoAceito', 1],
    ['recrutado', 'grupo/parceiros/parceira.mira/recrutado', 'sim'],
  ])('nota %s', (campo, caminho, valor) => {
    const atual = partida()
    estragar(atual, caminho, valor)
    expect(() => validarIntegridadeDaPartida(atual)).toThrow(campo)
  })

  const criarExpedicao = () => ({
    idDaDefinicaoDaMasmorra: 'masmorra.dun-liath.facil', idDaSalaAtual: 'sala.entrada', dificuldade: 'facil', semente: 7,
    registroDeSuprimentosRecuperado: false, fragmentoDoTratadoRecuperado: false, extracaoSeguraDisponivel: false, concluido: false, decisaoSobreOProtetor: 'poupado',
    idsDasSalasVisitadas: ['sala.entrada'], idsDasSalasResolvidas: [], bolsaDaExpedicao: [{ idDaDefinicao: 'material.sucata', quantidade: 2 }],
    equipamentosDaExpedicao: [{ idDaDefinicao: 'escudo.passagem', raridade: 'raro', idsDosAfixos: ['afixo.defesa-2'] }], ramificacoesEscolhidas: { 'sala.entrada': 'sala.patio' },
    recursos: { vida: 10, vidaMaxima: 90, mana: 5, manaMaxima: 30, folego: 8, folegoMaximo: 40 }, animoUsado: 2,
    iniciadoEm: '2026-11-07T00:00:00.000Z', atualizadoEm: '2026-11-07T00:10:00.000Z',
  })
  it.each<[string, string, unknown]>([
    ['expedicao.animoUsado', 'animoUsado', 5],
    ['expedicao.dificuldade', 'dificuldade', 'lendaria'],
    ['expedicao.semente', 'semente', 2 ** 33],
    ['expedicao.concluido', 'concluido', null],
    ['expedicao.decisaoSobreOProtetor', 'decisaoSobreOProtetor', 'fugiu'],
    ['expedicao.bolsaDaExpedicao', 'bolsaDaExpedicao/0/quantidade', -1],
    ['expedicao.equipamento.raridade', 'equipamentosDaExpedicao/0/raridade', 'divino'],
    ['expedicao.ramificacoesEscolhidas', 'ramificacoesEscolhidas/sala.entrada', ''],
    ['expedicao.recursos.vida', 'recursos/vida', -1],
  ])('aceita uma expedição em curso e nota %s', (campo, caminho, valor) => {
    const expedicao = criarExpedicao(), atual = partida()
    Object.assign(atual.masmorra, { expedicaoAtiva: expedicao })
    expect(() => validarIntegridadeDaPartida(atual)).not.toThrow()
    estragar(expedicao, caminho, valor)
    expect(() => validarIntegridadeDaPartida(atual)).toThrow(campo)
  })
})
