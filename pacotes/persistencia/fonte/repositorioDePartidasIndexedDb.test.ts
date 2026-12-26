/**
 * @file Testes de gravação, reabertura e migração usando IndexedDB em memória.
 * Verificam expedições interrompidas e a introdução de equipamentos, prestígio e jornada
 * em partidas antigas. Não dependem de um navegador nem acessam partidas reais.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { indexedDB, IDBDatabase } from 'fake-indexeddb'
import {
  aceitarContratoDeDunLiath,
  criarPartidaLocal,
  iniciarMasmorra,
  MODOS_DOS_PEDIDOS,
  type DefinicaoDeClasseDoPersonagem,
  type DefinicaoDeMasmorra,
  type DefinicaoDePresente,
  type PartidaLocal,
  iniciarIncursaoAutomatica,
  finalizarIncursaoAutomatica,
} from '@paralaxe/dominio'
import { criarRepositorioDePartidasIndexedDb } from './repositorioDePartidasIndexedDb'

Object.defineProperty(globalThis, 'indexedDB', {
  configurable: true,
  writable: true,
  value: indexedDB,
})

const classeDoPersonagem: DefinicaoDeClasseDoPersonagem = {
  id: "errante",
  nome: 'Errante',
  resumo: 'Equilibrado.',
  atributos: {
    vitalidade: 5,
    mente: 5,
    vigor: 5,
    forca: 5,
    destreza: 5,
    inteligencia: 5,
    fe: 5,
  },
  equipamentosIniciais: { maoPrincipal: "arma.viagem-lanca" },
  idDaHabilidadeInicial: "habilidade.abertura",
}

const presente: DefinicaoDePresente = {
  id: "nenhum",
  nome: 'Nenhum',
  resumo: 'Sem presente.',
  concessoes: [],
}

const masmorra: DefinicaoDeMasmorra = {
  id: "masmorra.dun-liath.facil",
  nome: 'Dún Liath — Fácil',
  dificuldade: "facil",
  idDaSalaInicial: "sala.entrada",
  salas: [
    { id: "sala.entrada", nome: 'Entrada', tipo: "entrada", idsDasProximasSalas: ["sala.patio"] },
    { id: "sala.patio", nome: 'Pátio', tipo: "evento", idsDasProximasSalas: [] },
  ],
}

/** Solicita a limpeza do banco simulado entre os cenários de gravação e migração. */
function excluirBancoDeDados() {
  return new Promise<void>((resolver, rejeitar) => {
    const requisicao = indexedDB.deleteDatabase('greywake')
    requisicao.onsuccess = () => resolver()
    requisicao.onerror = () => rejeitar(requisicao.error)
    requisicao.onblocked = () => resolver()
  })
}

describe("repositório de partidas em IndexedDB", () => {
  beforeEach(async () => {
    await excluirBancoDeDados()
  })

  it('propaga aborto de transação sem rejeição órfã e preserva o registro anterior', async () => {
    const repo = criarRepositorioDePartidasIndexedDb()
    const atual = criarPartidaLocal({ idDaPartida: 'aborto-debug', criadoEm: '2026-11-08T00:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem, presente })
    await repo.salvar(atual)
    const transacionar = IDBDatabase.prototype.transaction
    const spy = vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementationOnce(function (this: IDBDatabase, ...args) {
      const tx = transacionar.apply(this, args)
      queueMicrotask(() => tx.abort())
      return tx
    })
    try {
      await expect(repo.salvar({ ...atual, personagem: { ...atual.personagem, ouro: 99 } })).rejects.toThrow()
    } finally { spy.mockRestore() }
    expect(await repo.obter(atual.idDaPartida)).toEqual(atual)
  })

  it('preserva a marca de debug no formato histórico e mantém saves normais separados', async () => {
    const repo = criarRepositorioDePartidasIndexedDb()
    const original = criarPartidaLocal({ idDaPartida: 'original-debug', criadoEm: '2026-11-08T00:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem, presente })
    const debug = { ...original, idDaPartida: 'copia-debug', depuracao: { idDaPartidaOriginal: original.idDaPartida } }
    await repo.salvar(original)
    await repo.salvar(debug)
    expect(await repo.obter(debug.idDaPartida)).toEqual(debug)
    expect(await repo.obter(original.idDaPartida)).toEqual(original)
    await expect(repo.salvar({ ...debug, depuracao: { idDaPartidaOriginal: debug.idDaPartida } })).rejects.toThrow('ID próprio')
  })

  it('recusa uma gravação corrompida antes de substituir o último save válido', async () => {
    const atual = criarPartidaLocal({ idDaPartida: 'integridade-na-gravacao', criadoEm: '2026-11-07T00:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem, presente })
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar(atual)
    await expect(repo.salvar({ ...atual, personagem: { ...atual.personagem, ouro: -1 } })).rejects.toThrow('personagem.ouro')
    expect(await repo.obter(atual.idDaPartida)).toEqual(atual)
  })

  it('salva vários personagens numa transação e rejeita o lote inteiro se um save estiver corrompido', async () => {
    const repo = criarRepositorioDePartidasIndexedDb()
    if (!repo.salvarVarias) throw new Error('O adaptador precisa oferecer gravação em lote.')
    const primeiro = criarPartidaLocal({ idDaPartida: 'backup-lote-1', criadoEm: '2026-12-20T12:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const segundo = criarPartidaLocal({ idDaPartida: 'backup-lote-2', criadoEm: '2026-12-20T12:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Eiran', classeDoPersonagem, presente })
    await repo.salvarVarias([primeiro, segundo])
    expect(await repo.listar()).toHaveLength(2)

    const terceiro = criarPartidaLocal({ idDaPartida: 'backup-lote-3', criadoEm: '2026-12-20T12:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Maer', classeDoPersonagem, presente })
    const corrompido = { ...segundo, cartas: { ...segundo.cartas, fragmentos: -1 } }
    await expect(repo.salvarVarias([terceiro, corrompido])).rejects.toThrow('cartas.fragmentos')
    expect(await repo.obter(terceiro.idDaPartida)).toBeNull()
  })

  it('isola um registro danificado sem bloquear nem apagar os outros personagens', async () => {
    const repo = criarRepositorioDePartidasIndexedDb()
    const boa = criarPartidaLocal({ idDaPartida: 'boa', criadoEm: '2026-12-20T12:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    await repo.salvar(boa)
    const banco = await new Promise<IDBDatabase>((resolver) => {
      const pedido = indexedDB.open('greywake', 1)
      pedido.onsuccess = () => resolver(pedido.result)
    })
    const gravarBruto = (valor: unknown) => new Promise<void>((resolver) => {
      const transacao = banco.transaction('saves', 'readwrite')
      transacao.objectStore('saves').put(valor)
      transacao.oncomplete = () => resolver()
    })
    await gravarBruto({ saveId: 'danificada', schemaVersion: 999 })
    expect((await repo.listar()).map(partida => partida.idDaPartida)).toEqual(['boa'])
    expect(repo.quantidadeIlegivel?.()).toBe(1)
    await expect(repo.obter('danificada')).rejects.toThrow()

    await new Promise<void>((resolver) => {
      const transacao = banco.transaction('saves', 'readwrite')
      transacao.objectStore('saves').delete('boa')
      transacao.oncomplete = () => resolver()
    })
    await expect(repo.listar()).rejects.toThrow()
    banco.close()
  })

  it.each(['constructor', 'toString', '__proto__'])('recusa o identificador reservado %s sem gravar', async (idDaDefinicao) => {
    const repo = criarRepositorioDePartidasIndexedDb()
    const base = criarPartidaLocal({ idDaPartida: 'prototipo', criadoEm: '2026-12-20T12:00:00.000Z',
      versaoDoConteudo: 'teste', nomeDoPersonagem: 'constructor', classeDoPersonagem, presente })
    await expect(repo.salvar({ ...base, personagem: { ...base.personagem,
      inventario: [{ idDaDefinicao, quantidade: 1 }] } })).rejects.toThrow('reservado')
    await repo.salvar(base)
    expect(await repo.obter('prototipo')).toEqual(base)
  })

  it('migra save v18 para v19, concedendo o primeiro pacote sem alterar o progresso', async () => {
    const base = criarPartidaLocal({
      idDaPartida: 'migra-v18-cartas', criadoEm: '2026-12-19T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente,
    })
    const antigo = { ...base, versaoDoEsquemaDaPartida: 18 as const, profissoes: { ...base.profissoes, mineracao: { nivel: 10, xp: 0, prestigio: 0 } } }
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar(antigo as unknown as PartidaLocal)
    const migrado = await repo.obter('migra-v18-cartas')
    expect(migrado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrado?.cartas).toMatchObject({
      pacotesDisponiveis: 2, fragmentos: 0, idsDasCartasObtidas: [], cartasEquipadasPorProfissao: {}, marcosDePacoteConcedidos: ['mineracao:10'],
    })
    expect(migrado?.personagem.ouro).toBe(base.personagem.ouro)
    expect((await repo.obter('migra-v18-cartas'))?.cartas.pacotesDisponiveis).toBe(2)
  })

  it('leva a coleção antiga aos níveis uma única vez e guarda cópias e sobras', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'cartas-com-nivel', criadoEm: '2026-12-24T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const id = 'carta.mineracao.ritmo-e-maestria'
    const { copiasPorCarta: _sem, ...cartas } = base.cartas
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar({ ...base, cartas: { ...cartas, pacotesDisponiveis: 0, fragmentos: 2, idsDasCartasObtidas: [id], cartasEquipadasPorProfissao: { mineracao: id } } })
    const lida = (await repo.obter(base.idDaPartida))!
    expect(lida.cartas).toMatchObject({ pacotesDisponiveis: 1, fragmentos: 0, copiasPorCarta: { [id]: 1 }, cartasEquipadasPorProfissao: { mineracao: id } })
    const nova = { ...lida, cartas: { ...lida.cartas, copiasPorCarta: { [id]: 5 }, sobrasPorEspaco: { mineracao: { xp: 8, itens: 99, material: 0 }, combate: { xp: 50, itens: 0, material: 0 } } } }
    await repo.salvar(nova)
    expect(await repo.obter(base.idDaPartida)).toEqual(nova)
    await expect(repo.salvar({ ...nova, cartas: { ...nova.cartas, copiasPorCarta: { 'carta.x': 1 } } })).rejects.toThrow('não descoberta')
    await expect(repo.salvar({ ...nova, cartas: { ...nova.cartas, sobrasPorEspaco: { mineracao: { xp: 100, itens: 0, material: 0 } } } })).rejects.toThrow('sobrasPorEspaco')
  })

  it('guarda o Ânimo sem alterar nada e recusa valores impossíveis', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'com-animo', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const repo = criarRepositorioDePartidasIndexedDb()
    const partida: PartidaLocal = { ...base, animo: { pontos: 5, segundos: 900 } }
    await repo.salvar(partida)
    expect(await repo.obter(base.idDaPartida)).toEqual(partida)
    for (const animo of [{ pontos: 9, segundos: 0 }, { pontos: -1, segundos: 0 }, { pontos: 1, segundos: 1800 }]) {
      await expect(repo.salvar({ ...partida, animo })).rejects.toThrow('Partida inválida: animo')
    }
  })

  it('guarda o uso da Vida Real sem alterar nada e recusa valores impossíveis', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'com-vida-real', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const repo = criarRepositorioDePartidasIndexedDb()
    const vidaReal = { dia: '2026-12-25', minutos: 30, animoRecebido: true }
    await repo.salvar({ ...base, vidaReal })
    expect(await repo.obter(base.idDaPartida)).toEqual({ ...base, vidaReal })
    for (const errado of [{ ...vidaReal, minutos: 41 }, { ...vidaReal, dia: 'hoje' }]) {
      await expect(repo.salvar({ ...base, vidaReal: errado })).rejects.toThrow('Partida inválida: vidaReal')
    }
  })

  it('guarda o quadro de pedidos e os pacotes escolhidos sem alterar nada', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'com-quadro', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const repo = criarRepositorioDePartidasIndexedDb()
    const partida: PartidaLocal = { ...base, cartas: { ...base.cartas, pacotesDisponiveis: 3, pacotesEscolhidos: { oficio: 1, luta: 1 } },
      pedidos: { quadrosFechados: 2, trocaUsada: true, pedidos: MODOS_DOS_PEDIDOS.slice(0, 5).map((modo, i) => ({ modo, alvo: ['item.comida.assado-scadan', 'inimigo.galinha', 'item.dun-liath.viga', 'carta', 'obra'][i]!, quantidade: 5, base: i, moedas: 15, concluido: i === 0 })) } }
    await repo.salvar(partida)
    expect(await repo.obter(base.idDaPartida)).toEqual(partida)
    const pedidos = partida.pedidos!.pedidos
    for (const errado of [[{ ...pedidos[0]!, quantidade: 0 }], [pedidos[0]!, pedidos[0]!], [{ ...pedidos[0]!, modo: 'outro' as 'luta' }]]) {
      await expect(repo.salvar({ ...partida, pedidos: { ...partida.pedidos!, pedidos: errado } })).rejects.toThrow('Partida inválida: pedidos')
    }
    await expect(repo.salvar({ ...partida, cartas: { ...partida.cartas, pacotesDisponiveis: 1 } })).rejects.toThrow('pacotesEscolhidos')
  })

  it('guarda as amizades e recusa morador, nível ou contagem impossíveis', async () => {
    const repo = criarRepositorioDePartidasIndexedDb()
    const base = criarPartidaLocal({ idDaPartida: 'com-amizades', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const partida: PartidaLocal = { ...base, amizades: { comida: { pedidos: 5, nivel: 2 }, luta: { pedidos: 0, nivel: 0 } } }
    await repo.salvar(partida)
    expect((await repo.listar()).find(({ idDaPartida }) => idDaPartida === 'com-amizades')?.amizades).toEqual(partida.amizades)
    for (const amizades of [{ comida: { pedidos: 5, nivel: 6 } }, { comida: { pedidos: -1, nivel: 0 } }, { padaria: { pedidos: 1, nivel: 0 } }]) {
      await expect(repo.salvar({ ...partida, amizades })).rejects.toThrow('Partida inválida: amizades')
    }
  })

  it('guarda as histórias dos moradores sem alterar nada e recusa andamento impossível', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'com-missoes', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const repo = criarRepositorioDePartidasIndexedDb()
    const maeve = { concluidos: 1, respostas: ['servir', 'seguir'], base: 7 }
    const partida: PartidaLocal = { ...base, missoes: { 'missao.maeve': maeve, 'missao.orla': { concluidos: 3, respostas: ['duvidar', 'colher', 'praca'], base: 0 } } }
    await repo.salvar(partida)
    expect(await repo.obter(base.idDaPartida)).toEqual(partida)
    for (const errado of [{ ...maeve, concluidos: 3 }, { ...maeve, concluidos: 0 }, { ...maeve, base: -1 }]) {
      await expect(repo.salvar({ ...partida, missoes: { 'missao.maeve': errado } })).rejects.toThrow('Partida inválida: missoes')
    }
  })

  it('migra v12 para o Legado preservando os níveis, ouro e Brasas não gastas', async () => {
    const atual = criarPartidaLocal({
      idDaPartida: 'migra-v12-legado', criadoEm: '2026-11-03T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente,
    })
    const anterior = {
      ...atual, versaoDoEsquemaDaPartida: 12 as const,
      personagem: { ...atual.personagem, ouro: 37 },
      vigilia: { ...atual.vigilia, saldoBrasas: 9, brasasAcumuladas: 12,
        distritos: { ...atual.vigilia.distritos, ferreiro: 2, taverna: 1 } },
    }
    delete (anterior as unknown as Partial<PartidaLocal>).legado
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(anterior as unknown as PartidaLocal)
    const migrado = await repositorio.obter('migra-v12-legado')
    expect(migrado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrado?.legado.distritos.ferreiro).toBe(2)
    expect(migrado?.legado.distritos.taverna).toBe(1)
    expect(migrado?.legado.creditosDeTransicao).toBe(9)
    expect(migrado?.personagem.ouro).toBe(37)
    expect(migrado?.vigilia.brasasAcumuladas).toBe(12)
    await repositorio.salvar(migrado!)
    expect(await repositorio.obter('migra-v12-legado')).toEqual(migrado)
  })


  it('migra o save v15 para v16 mantendo ambos os relógios, prioridades e saldos', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'migra-v15-terceiro-relogio',
      criadoEm: '2026-11-04T12:00:00.000Z', versaoDoConteudo: 'test',
      nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const primeira = { idDaDefinicaoDaAtividade: 'coletar.mineracao.cloch',
      iniciadoEm: '2026-11-04T12:00:00.000Z', processadoPorUltimoEm: '2026-11-04T12:00:11.000Z',
      segundosRestantes: 3 }
    const segunda = { ...primeira, idDaDefinicaoDaAtividade: 'coletar.mineracao.stan', segundosRestantes: 7 }
    const antigo = { ...base, versaoDoEsquemaDaPartida: 15 as const,
      ocioso: { atividadeAtiva: primeira, atividadeSecundaria: segunda, prioridade: 'secundaria' as const },
      fabricacao: { receitaAtiva: null, receitaSecundaria: null, prioridade: 'equilibrado' as const },
      profissoes: { ...base.profissoes, mineracao: { nivel: 30, xp: 17, prestigio: 2 } } }
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar(antigo as unknown as PartidaLocal)
    const atual = await repo.obter('migra-v15-terceiro-relogio')
    expect(atual?.versaoDoEsquemaDaPartida).toBe(19)
    expect(atual?.ocioso.atividadeAtiva).toEqual(primeira)
    expect(atual?.ocioso.atividadeSecundaria).toEqual(segunda)
    expect(atual?.ocioso.atividadeTerciaria).toBeNull()
    expect(atual?.ocioso.prioridade).toBe('secundaria')
    expect(atual?.fabricacao.receitaTerciaria).toBeNull()
    expect(atual?.profissoes.mineracao).toEqual(antigo.profissoes.mineracao)
    await repo.salvar(atual!)
    expect(await repo.obter('migra-v15-terceiro-relogio')).toEqual(atual)
  })

  it('migra save v14 para v15 sem perder o trabalho de fabricação principal', async () => {
    const atual = criarPartidaLocal({
      idDaPartida: 'migra-v14-producao-paralela',
      criadoEm: '2026-11-04T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev',
      nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente,
    })
    const receitaAtiva = {
      idDaDefinicaoDaReceita: 'receita.metalurgia.tratada-cloch',
      iniciadoEm: '2026-11-04T12:00:00.000Z',
      processadoPorUltimoEm: '2026-11-04T12:00:09.000Z',
      segundosRestantes: 3,
      idDaInstanciaDoEquipamentoAlvo: null,
    }
    const antigo = {
      ...atual, versaoDoEsquemaDaPartida: 14 as const,
      fabricacao: { receitaAtiva },
      profissoes: { ...atual.profissoes, metalurgia: { nivel: 20, xp: 41, prestigio: 1 } },
      personagem: { ...atual.personagem, ouro: 121, inventario: [
        { idDaDefinicao: 'material.cloch', quantidade: 17 },
      ] },
    }
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar(antigo as unknown as PartidaLocal)
    const migrada = await repo.obter('migra-v14-producao-paralela')
    expect(migrada?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrada?.fabricacao.receitaAtiva).toEqual(receitaAtiva)
    expect(migrada?.fabricacao.receitaSecundaria).toBeNull()
    expect(migrada?.personagem.ouro).toBe(121)
    expect(migrada?.personagem.inventario).toEqual(antigo.personagem.inventario)
    expect(migrada?.profissoes.metalurgia).toEqual(antigo.profissoes.metalurgia)
    await repo.salvar(migrada!)
    expect(await repo.obter('migra-v14-producao-paralela')).toEqual(migrada)
  })

  it('migra v13 para v14 sem perder o relógio e a experiência do trabalho principal', async () => {
    const atual = criarPartidaLocal({
      idDaPartida: 'migra-v13-segundo-relogio',
      criadoEm: '2026-11-04T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith',
      classeDoPersonagem, presente,
    })
    const atividade = {
      idDaDefinicaoDaAtividade: 'coletar.mineracao.cloch',
      iniciadoEm: '2026-11-04T12:00:00.000Z',
      processadoPorUltimoEm: '2026-11-04T12:00:07.000Z',
      segundosRestantes: 3,
    }
    const antigo = {
      ...atual,
      versaoDoEsquemaDaPartida: 13 as const,
      ocioso: { atividadeAtiva: atividade },
      profissoes: { ...atual.profissoes, mineracao: { nivel: 39, xp: 37, prestigio: 1 } },
      personagem: { ...atual.personagem, ouro: 57 },
    }
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(antigo as unknown as PartidaLocal)
    const migrado = await repositorio.obter('migra-v13-segundo-relogio')
    expect(migrado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrado?.ocioso.atividadeAtiva).toEqual(atividade)
    expect(migrado?.ocioso.atividadeSecundaria).toBeNull()
    expect(migrado?.profissoes.mineracao).toEqual({ nivel: 39, xp: 37, prestigio: 1 })
    expect(migrado?.personagem.ouro).toBe(57)
    await repositorio.salvar(migrado!)
    expect(await repositorio.obter('migra-v13-segundo-relogio')).toEqual(migrado)
  })

  it('migra um save v11 sem inventar sessões de foco', async () => {
    const atual = criarPartidaLocal({
      idDaPartida: 'migra-v11', criadoEm: '2026-10-29T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev', nomeDoPersonagem: 'Ailith',
      classeDoPersonagem, presente,
    })
    const legado = { ...atual, versaoDoEsquemaDaPartida: 11 as const }
    delete (legado as unknown as Partial<PartidaLocal>).vigilia
    delete (legado as unknown as Partial<PartidaLocal>).legado
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(legado as unknown as PartidaLocal)
    const restaurado = await repositorio.obter('migra-v11')
    expect(restaurado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(restaurado?.vigilia.sessoesConcluidas).toBe(0)
    expect(restaurado?.vigilia.saldoBrasas).toBe(0)
    expect(restaurado?.vigilia.sessaoAtiva).toBeNull()
    expect(restaurado?.personagem).toEqual(atual.personagem)
    expect(restaurado?.jornada).toEqual(atual.jornada)
  })

  it("reabre uma expedição ativa com semente, sala, bolsa e recursos intactos", async () => {
    let partida = criarPartidaLocal({
      idDaPartida: "recarregar-masmorra",
      criadoEm: '2026-09-09T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev',
      nomeDoPersonagem: 'Ailith',
      classeDoPersonagem,
      presente,
    })
    partida = {
      ...partida,
      combate: { ...partida.combate, loboDerrotado: true },
    }
    partida = aceitarContratoDeDunLiath(partida, '2026-09-09T12:01:00.000Z')
    partida = iniciarMasmorra(partida, masmorra, 991337, '2026-09-09T12:02:00.000Z')

    const execucao = partida.masmorra.expedicaoAtiva
    if (!execucao) throw new Error("Expedição na Masmorra ausente no teste.")

    partida = {
      ...partida,
      masmorra: {
        ...partida.masmorra,
        expedicaoAtiva: {
          ...execucao,
          idDaSalaAtual: "sala.patio",
          idsDasSalasVisitadas: ["sala.entrada", "sala.patio"],
          idsDasSalasResolvidas: ["sala.entrada"],
          bolsaDaExpedicao: [{ idDaDefinicao: "item.tratado-fragmento", quantidade: 1 }],
          recursos: { ...execucao.recursos, vida: execucao.recursos.vidaMaxima - 37, folego: 41 },
        },
      },
    }

    const repositorioAntesFechar = criarRepositorioDePartidasIndexedDb()
    await repositorioAntesFechar.salvar(partida)

    // Uma nova fachada de repositório deve recuperar o mesmo estado salvo antes do fechamento.
    const repositorioAposRecarregar = criarRepositorioDePartidasIndexedDb()
    const carregado = await repositorioAposRecarregar.obter(partida.idDaPartida)

    expect(carregado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(carregado?.personagem.prestigio).toEqual({ nivel: 0, pontos: 0, idsDosNosDesbloqueados: [] })
    expect(carregado?.personagem.banco).toEqual({ inventario: [], itensDeEquipamento: [] })
    expect(carregado?.masmorra.contratoAceito).toBe(true)
    expect(carregado?.masmorra.expedicaoAtiva?.semente).toBe(991337)
    expect(carregado?.masmorra.expedicaoAtiva?.idDaSalaAtual).toBe("sala.patio")
    expect(carregado?.masmorra.expedicaoAtiva?.idsDasSalasVisitadas).toEqual(["sala.entrada", "sala.patio"])
    expect(carregado?.masmorra.expedicaoAtiva?.idsDasSalasResolvidas).toEqual(["sala.entrada"])
    expect(carregado?.masmorra.expedicaoAtiva?.bolsaDaExpedicao).toEqual([
      { idDaDefinicao: "item.tratado-fragmento", quantidade: 1 },
    ])
    expect(carregado?.masmorra.expedicaoAtiva?.recursos.vida).toBe(execucao.recursos.vidaMaxima - 37)
    expect(carregado?.masmorra.expedicaoAtiva?.recursos.folego).toBe(41)
  })

  it("migra uma pilha do Anel do Viajante da versão 7 para uma instância equipada", async () => {
    const atual = criarPartidaLocal({
      idDaPartida: "legado-anel",
      criadoEm: '2026-09-09T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev',
      nomeDoPersonagem: 'Ailith',
      classeDoPersonagem,
      presente,
    })
    const legado = {
      ...atual,
      versaoDoEsquemaDaPartida: 7 as const,
      personagem: {
        ...atual.personagem,
        idDoPresente: "viajante-anel" as const,
        inventario: [{ idDaDefinicao: "item.equipamento.viajante-anel", quantidade: 1 }],
      },
    }
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(legado as unknown as PartidaLocal)
    const carregado = await repositorio.obter("legado-anel")
    const anelId = carregado?.personagem.equipamento.anel1
    const anel = carregado?.personagem.itensDeEquipamento.find((item) => item.idDaInstancia === anelId)

    expect(carregado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(carregado?.personagem.prestigio).toEqual({ nivel: 0, pontos: 0, idsDosNosDesbloqueados: [] })
    expect(anel?.idDaDefinicao).toBe("item.equipamento.viajante-anel")
    expect(carregado?.personagem.inventario.some((pilha) => pilha.idDaDefinicao === "item.equipamento.viajante-anel")).toBe(false)
  })

  it("adiciona o estado de prestígio vazio ao carregar uma partida da versão 8", async () => {
    const atual = criarPartidaLocal({
      idDaPartida: "legado-prestigio",
      criadoEm: '2026-09-09T12:00:00.000Z',
      versaoDoConteudo: '0.1.0-dev',
      nomeDoPersonagem: 'Ailith',
      classeDoPersonagem,
      presente,
    })
    const legadoPersonagem = Object.fromEntries(
      Object.entries(atual.personagem).filter(([chave]) => chave !== "prestigio"),
    )
    const legado = {
      ...atual,
      versaoDoEsquemaDaPartida: 8 as const,
      personagem: legadoPersonagem,
    }
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar(legado as unknown as PartidaLocal)
    const carregado = await repositorio.obter("legado-prestigio")

    expect(carregado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(carregado?.personagem.prestigio).toEqual({ nivel: 0, pontos: 0, idsDosNosDesbloqueados: [] })
  })

  it('migra a versão 10 sem apagar a Jornada e sem inventar registros novos', async () => {
    const original = criarPartidaLocal({ idDaPartida: 'legado-v10', criadoEm: '2026-10-29T12:00:00.000Z', versaoDoConteudo: 'test', nomeDoPersonagem: 'Aedan', classeDoPersonagem, presente })
    const legado = Object.fromEntries(Object.entries(original).filter(([chave]) => chave !== 'codice' && chave !== 'desafios'))
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar({ ...legado, versaoDoEsquemaDaPartida: 10 } as unknown as PartidaLocal)
    const migrado = await repositorio.obter(original.idDaPartida)
    expect(migrado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrado?.jornada).toEqual(original.jornada)
    expect(migrado?.codice).toEqual({ idsDescobertos: ['classe.errante'] })
    expect(migrado?.desafios).toEqual({ idsConcluidos: [] })
  })

  it("migra a versão 9 sem inferir fabricações pelo inventário e preserva a meta após reabrir", async () => {
    const original = criarPartidaLocal({ idDaPartida: "legado-jornada", criadoEm: '2026-09-15T12:00:00.000Z', versaoDoConteudo: 'test', nomeDoPersonagem: 'Aedan', classeDoPersonagem, presente })
    original.personagem.inventario = [{ idDaDefinicao: "material.tratada-cloch", quantidade: 10 }]
    const legado = Object.fromEntries(Object.entries(original).filter(([chave]) => chave !== "jornada"))
    const repositorio = criarRepositorioDePartidasIndexedDb()
    await repositorio.salvar({ ...legado, versaoDoEsquemaDaPartida: 9 } as unknown as PartidaLocal)
    const migrado = await repositorio.obter(original.idDaPartida)
    expect(migrado?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrado?.personagem).toEqual(original.personagem)
    expect(migrado?.jornada).toEqual({ meta: null, idsDasReceitasFabricadas: [] })
    if (!migrado) throw new Error("Partida ausente")
    const progredido = { ...migrado, jornada: { meta: { idDaDefinicaoDaReceita: "receita.metalurgia.tratada-cloch", selecionadoEm: original.criadoEm, concluidoEm: '2026-09-15T12:00:06.000Z' }, idsDasReceitasFabricadas: ["receita.metalurgia.tratada-cloch"] } }
    await repositorio.salvar(progredido)
    const reaberto = criarRepositorioDePartidasIndexedDb()
    expect((await reaberto.obter(original.idDaPartida))?.jornada).toEqual(progredido.jornada)
    expect((await reaberto.listar())[0]?.jornada).toEqual(progredido.jornada)
  })
  it('migra v16, conserva atributos e restaura uma incursão persistida até resgatá-la', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'incursao-reabertura', criadoEm: '2026-11-04T12:00:00.000Z',
      versaoDoConteudo: 'test', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const antiga = { ...base, versaoDoEsquemaDaPartida: 16 as const,
      masmorra: { ...base.masmorra, dunLiathFacilConquistado: true } }
    delete (antiga.masmorra as Record<string, unknown>).incursaoAutomaticaAtiva
    delete (antiga.masmorra as Record<string, unknown>).ultimaIncursaoAutomatica
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar(antiga as unknown as PartidaLocal)
    const migrada = await repo.obter('incursao-reabertura')
    expect(migrada?.versaoDoEsquemaDaPartida).toBe(19)
    expect(migrada?.masmorra.incursaoAutomaticaAtiva).toBeNull()
    expect(migrada?.masmorra.dunLiathFacilConquistado).toBe(true)
    expect(migrada?.personagem.atributos).toEqual(base.personagem.atributos)
    const ativa = iniciarIncursaoAutomatica(migrada!, 'cautelosa', 20, 15, '2026-11-04T12:10:00Z')
    await repo.salvar(ativa)
    const recarregada = await criarRepositorioDePartidasIndexedDb().obter('incursao-reabertura')
    expect(recarregada?.masmorra.incursaoAutomaticaAtiva).toEqual(ativa.masmorra.incursaoAutomaticaAtiva)
    const encerrada = finalizarIncursaoAutomatica(recarregada!, '2026-11-04T12:26:00Z')
    await repo.salvar(encerrada)
    const revisitada = await repo.obter('incursao-reabertura')
    expect(revisitada?.masmorra.incursaoAutomaticaAtiva).toBeNull()
    expect(revisitada?.masmorra.ultimaIncursaoAutomatica).toEqual(encerrada.masmorra.ultimaIncursaoAutomatica)
    expect(() => finalizarIncursaoAutomatica(revisitada!, '2026-11-04T12:27:00Z')).toThrow('Não existe')
  })

  it('exclui só a partida pedida e aceita um ID que não existe', async () => {
    const repo = criarRepositorioDePartidasIndexedDb()
    for (const idDaPartida of ['excluir-sai', 'excluir-fica']) await repo.salvar(criarPartidaLocal({ idDaPartida,
      criadoEm: '2026-12-24T12:00:00.000Z', versaoDoConteudo: 'test', nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente }))
    await repo.excluir('excluir-sai')
    await repo.excluir('nunca-existiu')
    expect(await repo.obter('excluir-sai')).toBeNull()
    expect((await repo.obter('excluir-fica'))?.personagem.nome).toBe('Ailith')
  })

  it('migra v17 preservando Incursão Automática, inventário e progresso de Dún Liath', async () => {
    const base = criarPartidaLocal({ idDaPartida: 'grupo-migracao-v17',
      criadoEm: '2026-11-04T12:00:00.000Z', versaoDoConteudo: 'test',
      nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente })
    const plano = { preset: 'cautelosa' as const, iniciadaEm: base.criadoEm,
      terminaEm: '2026-11-04T12:15:00.000Z', semente: 20, chanceDeSucesso: 0.83,
      recompensaPossivel: [{ idDaDefinicao: 'item.dun-liath.viga', quantidade: 1 }] }
    const v17 = { ...base, versaoDoEsquemaDaPartida: 17,
      personagem: { ...base.personagem, ouro: 127 },
      masmorra: { ...base.masmorra, dunLiathFacilConquistado: true, incursaoAutomaticaAtiva: plano } }
    delete (v17 as Partial<PartidaLocal>).grupo
    const repo = criarRepositorioDePartidasIndexedDb()
    await repo.salvar(v17 as unknown as PartidaLocal)
    const atual = await repo.obter('grupo-migracao-v17')
    expect(atual?.versaoDoEsquemaDaPartida).toBe(19)
    expect(atual?.grupo.idsDosParceirosAtivos).toEqual([])
    expect(atual?.grupo.marcoDeMira).toBe('desconhecida')
    expect(atual?.personagem.ouro).toBe(127)
    expect(atual?.masmorra.incursaoAutomaticaAtiva).toEqual(plano)
    await repo.salvar(atual!)
    expect(await repo.obter('grupo-migracao-v17')).toEqual(atual)
  })

})
