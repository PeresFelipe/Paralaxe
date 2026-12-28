/**
 * @file Percurso da expedição nas masmorras: contrato, entrada, caminhos, salas e decisões.
 * O saque permanece separado do inventário seguro até a extração (`retornoDaMasmorra.ts`).
 */
import { gastarAnimo, obterAnimoDaExpedicao } from '../oficios/animo'
import { verificarCapacidadeParaPilhaNoInventario } from '../cidade/armazenamento'
import { possuiNaBolsaOuNoBanco } from '../cidade/entregaDeItens'
import type { RecursosDeCombate, ResultadoDeCombate } from '../combate/tiposDeCombate'
import { resolverCombateSala } from './encontrosDaMasmorra'
import { type EscolhaDoEvento, aplicarRecursosDaEscolha, obterEventoDaMasmorra } from './eventosDaMasmorra'
import { ID_DO_ARQUIVO_SELADO, ID_DO_LACRE_DO_COMANDANTE } from './geracaoDeDunLiath'
import {
  type AchadoDaBusca,
  FRACAO_DO_DANO_NA_TRAVESSIA,
  aplicarAchadoAosRecursos,
  salaPermiteBusca,
  sortearAchadoDaBusca,
} from './interacoesDaMasmorra'
import { guardarMemoria, ID_DA_ESCOLHA_DA_PEDRA, ID_DA_PEDRA_SEM_NOME, type MemoriaDaPedra, obterEscolhaDaPedra, possuiPedraSemNome } from './memoriasDaPedra'
import type { PartidaLocal } from '../personagem/personagem'
import { adicionarInventarioPilha } from './retornoDaMasmorra'
import { type IdDoLugar, lugarEstaAberto, obterDificuldadesVencidas, obterLugarDaMasmorra } from './lugaresDaMasmorra'
import { abrirCompartimento, adicionarPilha, guardarSaque, sortearEquipamento } from './saquesDaMasmorra'
import { criarGeradorAleatorio } from '../mundo/sorteio'
import {
  type AcoesDoJogadorNaSala,
  type CatalogoDeConteudoDaMasmorra,
  type DefinicaoDeMasmorra,
  type DefinicaoDeSalaDaMasmorra,
  type DesfechoDoCompartimento,
  type DificuldadeDaMasmorra,
  type EstadoDeProgressoDaMasmorra,
  type ExpedicaoNaMasmorra,
  ID_DO_SELO_DE_DUN_LIATH,
  type ResolucaoDaSalaDaMasmorra,
} from './tiposDaMasmorra'

/** Valores de apoio derivados só dos atributos; o chamador pode fornecer máximos completos com bônus de equipamento. */
function criarRecursosIniciais(partida: PartidaLocal): RecursosDeCombate {
  const { vitalidade, mente, vigor } = partida.personagem.atributos
  const vidaMaxima = 100 + vitalidade * 12
  const manaMaxima = 30 + mente * 10
  const folegoMaximo = 60 + vigor * 8

  return {
    vida: vidaMaxima,
    vidaMaxima,
    mana: manaMaxima,
    manaMaxima,
    folego: folegoMaximo,
    folegoMaximo,
  }
}

/** Entrega suprimentos uma única vez, após conferir espaço; repetir um contrato aceito não duplica a recompensa. */
export function aceitarContratoDeDunLiath(partida: PartidaLocal, agora: string): PartidaLocal {
  if (partida.masmorra.contratoAceito) return partida
  if (partida.masmorra.contratoConcluido) return partida
  verificarCapacidadeParaPilhaNoInventario(partida, "item.consumivel.campo-preparacao", 2)

  return {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      inventario: adicionarInventarioPilha(
        partida.personagem.inventario,
        "item.consumivel.campo-preparacao",
        2,
      ),
    },
    masmorra: { ...partida.masmorra, contratoAceito: true },
  }
}

/** Retorna as dificuldades realmente acessíveis de um lugar, incluindo saves antigos com Fácil concluído. */
export function obterDificuldadesDesbloqueadasDaMasmorra(estado: EstadoDeProgressoDaMasmorra, lugar: IdDoLugar = 'dun-liath'): DificuldadeDaMasmorra[] {
  if (!lugarEstaAberto(estado, lugar)) return []
  const concluidas = new Set(obterDificuldadesVencidas(estado, lugar))
  const liberadas: DificuldadeDaMasmorra[] = ['facil']
  if (concluidas.has('facil')) liberadas.push('normal')
  if (concluidas.has('normal')) liberadas.push('dificil')
  if (concluidas.has('dificil')) liberadas.push('impossivel')
  return liberadas
}

/** Inicializa a rota na entrada e herda uma decisão narrativa anterior, quando já existir. */
export function criarExpedicaoNaMasmorra(
  partida: PartidaLocal,
  masmorra: DefinicaoDeMasmorra,
  semente: number,
  agora: string,
  recursosIniciais?: RecursosDeCombate,
): ExpedicaoNaMasmorra {
  return {
    idDaDefinicaoDaMasmorra: masmorra.id,
    dificuldade: masmorra.dificuldade,
    semente,
    grafoGerado: masmorra.procedural ? masmorra : null,
    idDaSalaAtual: masmorra.idDaSalaInicial,
    idsDasSalasVisitadas: [masmorra.idDaSalaInicial],
    idsDasSalasResolvidas: [],
    ramificacoesEscolhidas: {},
    bolsaDaExpedicao: [],
    equipamentosDaExpedicao: [],
    recursos: recursosIniciais ?? criarRecursosIniciais(partida),
    decisaoSobreOProtetor: partida.masmorra.dunLiathProtetor,
    registroDeSuprimentosRecuperado: false,
    fragmentoDoTratadoRecuperado: false,
    extracaoSeguraDisponivel: false,
    concluido: false,
    iniciadoEm: agora,
    atualizadoEm: agora,
  }
}

/** Exige contrato em Dún Liath e ausência de outra expedição ou trabalho ativo antes de criar o estado da viagem. */
export function iniciarMasmorra(
  partida: PartidaLocal,
  masmorra: DefinicaoDeMasmorra,
  semente: number,
  agora: string,
  recursosIniciais?: RecursosDeCombate,
): PartidaLocal {
  if (partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva) {
    throw new Error("Pare o trabalho atual antes de entrar na masmorra.")
  }
  if (partida.masmorra.expedicaoAtiva) throw new Error("Já existe uma Expedição na Masmorra ativa.")
  if (partida.masmorra.incursaoAutomaticaAtiva) throw new Error("Encerre a Incursão Automática antes de iniciar a expedição manual.")
  const { id: idDoLugar } = obterLugarDaMasmorra(masmorra.id)
  if (idDoLugar === 'dun-liath' && !partida.masmorra.contratoAceito && !partida.masmorra.contratoConcluido) {
    throw new Error('Aceite primeiro o Contrato — Fortaleza Cinzenta.')
  }
  if (!lugarEstaAberto(partida.masmorra, idDoLugar)) throw new Error('Vença antes Dún Liath no Fácil.')
  if (/^masmorra\.(dun-liath|cill-bhaite)\./.test(masmorra.id) &&
      !obterDificuldadesDesbloqueadasDaMasmorra(partida.masmorra, idDoLugar).includes(masmorra.dificuldade)) {
    throw new Error(`Conclua a dificuldade anterior antes de acessar ${masmorra.dificuldade}.`)
  }

  const animoUsado = obterAnimoDaExpedicao(partida)
  return {
    ...gastarAnimo(partida, animoUsado),
    atualizadoEm: agora,
    personagem: { ...partida.personagem, idDaLocalizacaoAtual: masmorra.id },
    masmorra: {
      ...partida.masmorra,
      expedicaoAtiva: { ...criarExpedicaoNaMasmorra(partida, masmorra, semente, agora, recursosIniciais), ...(animoUsado > 0 ? { animoUsado } : {}) },
    },
  }
}

/** Em Cill Bháite, a última comporta decide o que está fora da água. Sem comporta usada, ela está alta. */
export function aguaPermiteEntrar(execucao: ExpedicaoNaMasmorra | null, sala: Pick<DefinicaoDeSalaDaMasmorra, 'agua'>) {
  return !sala.agua || sala.agua === (execucao?.agua ?? 'alta')
}

/** O Lacre do Comandante abre qualquer porta trancada da fortaleza; as outras chaves abrem só a sua. Vale também o que está no banco. */
export function podeEntrarNaSala(partida: PartidaLocal, sala: DefinicaoDeSalaDaMasmorra) {
  if (!aguaPermiteEntrar(partida.masmorra.expedicaoAtiva, sala)) return false
  const requisito = sala.requisitoDeItemParaEntrar
  return !requisito || [requisito, ID_DO_LACRE_DO_COMANDANTE].some(id => possuiNaBolsaOuNoBanco(partida, id))
}

const ID_DA_CHAVE_ENFERRUJADA = 'item.chave.enferrujada'

/** Só avança por uma saída da sala resolvida e impede revisitar salas, tornando a ramificação irreversível. */
export function escolherCaminhoNaMasmorra(
  partida: PartidaLocal,
  masmorra: DefinicaoDeMasmorra,
  proximoSalaId: string,
  agora: string,
): PartidaLocal {
  const execucao = partida.masmorra.expedicaoAtiva
  if (!execucao) throw new Error("Nenhuma Expedição na Masmorra ativa.")

  const mapaPersistido = execucao.grafoGerado ?? masmorra
  const sala = mapaPersistido.salas.find((candidato) => candidato.id === execucao.idDaSalaAtual)
  if (!sala) throw new Error('Sala atual inválida.')
  if (!execucao.idsDasSalasResolvidas.includes(sala.id)) {
    throw new Error('Resolva a sala atual antes de avançar.')
  }
  if (!sala.idsDasProximasSalas.includes(proximoSalaId)) {
    throw new Error('Esse caminho não parte da sala atual.')
  }
  const destino = mapaPersistido.salas.find(candidato => candidato.id === proximoSalaId)
  if (!destino) throw new Error('O corredor selecionado não pertence à estrutura desta expedição.')
  if (!aguaPermiteEntrar(execucao, destino)) {
    throw new Error(destino.agua === 'baixa' ? 'Este caminho está embaixo da água.' : 'Sem água, não dá para alcançar este caminho.')
  }
  if (!podeEntrarNaSala(partida, destino)) {
    throw new Error('A passagem está trancada e você não tem o que a abre.')
  }
  if (execucao.idsDasSalasVisitadas.includes(proximoSalaId)) {
    throw new Error("A rota da Masmorra é irreversível.")
  }

  return {
    ...partida,
    atualizadoEm: agora,
    masmorra: {
      ...partida.masmorra,
      expedicaoAtiva: {
        ...execucao,
        idDaSalaAtual: proximoSalaId,
        idsDasSalasVisitadas: [...execucao.idsDasSalasVisitadas, proximoSalaId],
        ramificacoesEscolhidas:
          sala.idsDasProximasSalas.length > 1
            ? { ...execucao.ramificacoesEscolhidas, [sala.id]: proximoSalaId }
            : execucao.ramificacoesEscolhidas,
        atualizadoEm: agora,
      },
    },
  }
}

/**
 * Resolve a sala atual uma única vez, despachando combate, evento, tesouro ou recuperação.
 * A marcação em idsDasSalasResolvidas impede reabrir recompensas da mesma sala.
 */
export function resolverSalaDaMasmorra(
  partida: PartidaLocal,
  masmorra: DefinicaoDeMasmorra,
  catalogo: CatalogoDeConteudoDaMasmorra,
  agora: string,
  acoes: AcoesDoJogadorNaSala = {},
): ResolucaoDaSalaDaMasmorra {
  const execucao = partida.masmorra.expedicaoAtiva
  if (!execucao) throw new Error("Nenhuma Expedição na Masmorra ativa.")

  const mapaPersistido = execucao.grafoGerado ?? masmorra
  const sala = mapaPersistido.salas.find((candidato) => candidato.id === execucao.idDaSalaAtual)
  if (!sala) throw new Error('Sala atual inválida.')
  if (execucao.idsDasSalasResolvidas.includes(sala.id)) throw new Error('Essa sala já foi resolvida.')
  if (sala.id === "sala.protetor" && !execucao.decisaoSobreOProtetor) {
    throw new Error('Escolha Matar ou Poupar antes de resolver esse evento.')
  }

  const lugar = obterLugarDaMasmorra(execucao.idDaDefinicaoDaMasmorra)
  // Os sorteios de saque usam a mesma posição da rota; não dependem da hora real em que a sala é aberta.
  const aleatorio = criarGeradorAleatorio((execucao.semente ^ execucao.idsDasSalasVisitadas.length * 2654435761) >>> 0)
  let proximoPartida = partida
  let proximoExecucao = execucao
  let resultadoDeCombate: ResultadoDeCombate | null = null
  let achado: AchadoDaBusca | null = null
  let escolha: EscolhaDoEvento | null = null
  let compartimento: DesfechoDoCompartimento | null = null
  let memoria: MemoriaDaPedra | null = null

  if (sala.idDaDefinicaoDoInimigo) {
    const combateResolucao = resolverCombateSala(
      partida,
      masmorra,
      catalogo,
      execucao,
      sala,
      aleatorio,
      agora,
      acoes.intervencoes ?? [],
    )
    resultadoDeCombate = combateResolucao.resultadoDeCombate

    if (!combateResolucao.partida.masmorra.expedicaoAtiva) {
      return { partida: combateResolucao.partida, resultadoDeCombate }
    }

    proximoPartida = combateResolucao.partida
    proximoExecucao = combateResolucao.execucao
  }

  // Outra forma de abrir os Aposentos do Oficial, para quem não escolheu a chave no começo (GDD §6).
  if (sala.id === 'sala.sinaleiro' && !possuiNaBolsaOuNoBanco(partida, ID_DA_CHAVE_ENFERRUJADA)) proximoExecucao = { ...proximoExecucao,
    bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, ID_DA_CHAVE_ENFERRUJADA, 1) }

  // Armadilhas novas nunca eliminam o jogador instantaneamente: indícios foram mostrados
  // na rota anterior e a consequência usa apenas recursos da expedição.
  if (sala.tipo === "armadilha") {
    const fracao = Math.min(0.20, Math.max(0, sala.fracaoDeDanoDaArmadilha ?? 0.08))
    const dano = Math.min(Math.max(0, proximoExecucao.recursos.vida - 1),
      Math.ceil(Math.max(1, Math.ceil(proximoExecucao.recursos.vidaMaxima * fracao)) *
        FRACAO_DO_DANO_NA_TRAVESSIA[acoes.travessia ?? 'falha']))
    proximoExecucao = { ...proximoExecucao,
      recursos: { ...proximoExecucao.recursos, vida: proximoExecucao.recursos.vida - dano } }
  }

  // Vasculhar é opcional e escolhe um único ponto, porque a sala só é resolvida uma vez.
  if (acoes.pontoVasculhado !== undefined && salaPermiteBusca(sala)) {
    achado = sortearAchadoDaBusca(execucao.semente, execucao.idsDasSalasVisitadas.length, acoes.pontoVasculhado, execucao.recursos)
    proximoExecucao = { ...proximoExecucao,
      recursos: aplicarAchadoAosRecursos(proximoExecucao.recursos, achado),
      bolsaDaExpedicao: achado.tipo === 'sucata'
        ? adicionarPilha(proximoExecucao.bolsaDaExpedicao, lugar.idDaSucata, achado.quantidade)
        : proximoExecucao.bolsaDaExpedicao }
  }

  // Um evento sem escolha é só atravessado: nenhuma interação bloqueia a rota. A comporta é a exceção, porque decide o caminho.
  if (acoes.idDaEscolha === undefined && obterEventoDaMasmorra(sala.idDoEvento)?.escolhas.some(({ agua }) => agua)) {
    throw new Error('Escolha o que fazer com a água antes de seguir.')
  }
  if (sala.idDoEvento && acoes.idDaEscolha !== undefined) {
    const comPedra = acoes.idDaEscolha === ID_DA_ESCOLHA_DA_PEDRA
    escolha = comPedra ? obterEscolhaDaPedra(partida, sala.idDoEvento)
      : obterEventoDaMasmorra(sala.idDoEvento)?.escolhas.find(item => item.id === acoes.idDaEscolha) ?? null
    if (!escolha) throw new Error('Essa escolha não existe nesta sala.')
    if (comPedra) ({ partida: proximoPartida, memoria } = guardarMemoria(proximoPartida, sala.idDoEvento))
    proximoExecucao = { ...proximoExecucao, ...(escolha.agua ? { agua: escolha.agua } : {}),
      recursos: aplicarRecursosDaEscolha(proximoExecucao.recursos, escolha),
      bolsaDaExpedicao: (escolha.itens ?? []).reduce((bolsa, item) => adicionarPilha(bolsa, item.idDaDefinicao, item.quantidade), proximoExecucao.bolsaDaExpedicao),
      equipamentosDaExpedicao: escolha.peca ? [...proximoExecucao.equipamentosDaExpedicao, sortearEquipamento(aleatorio,
        lugar.pecasDosEventos,
        { comum: 0.7, incomum: 0.28 }, execucao)] : proximoExecucao.equipamentosDaExpedicao }
  }

  // Assim como qualquer saque de expedição, o registro e a Relíquia são perdidos na derrota.
  if (sala.id === ID_DO_ARQUIVO_SELADO) {
    compartimento = abrirCompartimento(partida, execucao, aleatorio)
    proximoExecucao = { ...proximoExecucao,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, 'item.dun-liath.registro-arquivo', 1),
      equipamentosDaExpedicao: compartimento === 'selo'
        ? [...proximoExecucao.equipamentosDaExpedicao, { idDaDefinicao: ID_DO_SELO_DE_DUN_LIATH, raridade: 'reliquia', idsDosAfixos: [] }]
        : proximoExecucao.equipamentosDaExpedicao }
  } else if (sala.id === 'sala.aposentos-oficial') {
    proximoExecucao = { ...proximoExecucao,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, 'item.dun-liath.sucata', 2),
      equipamentosDaExpedicao: [...proximoExecucao.equipamentosDaExpedicao, sortearEquipamento(aleatorio,
        ['armadura.guarnicao-luvas', 'armadura.guarnicao-botas', 'arma.campanha-cajado', 'arma.patrulha-arco'],
        { comum: 0.6, incomum: 0.38 }, execucao)] }
  } else if (sala.tipo === "secreta") {
    proximoExecucao = { ...proximoExecucao,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, lugar.idDaSucata, 1) }
    // Quem não escolheu a pedra no começo também pode encontrá-la: nenhum presente tem conteúdo exclusivo.
    if (sala.id === 'sala.estante-oculta' && !possuiPedraSemNome(partida)) proximoExecucao = { ...proximoExecucao,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, ID_DA_PEDRA_SEM_NOME, 1) }
  }

  if (sala.id === "sala.tratado") {
    ({ partida: proximoPartida, memoria } = guardarMemoria(proximoPartida, null))
    proximoExecucao = {
      ...proximoExecucao,
      fragmentoDoTratadoRecuperado: true,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, "item.tratado-fragmento", 1),
    }
  }

  if (sala.id === "sala.registroDeDados") {
    proximoExecucao = {
      ...proximoExecucao,
      registroDeSuprimentosRecuperado: true,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, "item.guarnicao-suprimento-registroDeDados", 1),
    }
  }

  if (
    sala.id === "sala.arsenal" &&
    !proximoExecucao.equipamentosDaExpedicao.some((item) => item.idDaDefinicao === "armadura.guarnicao-elmo")
  ) {
    proximoExecucao = {
      ...proximoExecucao,
      equipamentosDaExpedicao: [
        ...proximoExecucao.equipamentosDaExpedicao,
        sortearEquipamento(aleatorio, ["armadura.guarnicao-elmo"], { comum: 1, incomum: 0 }, execucao),
      ],
    }
  }

  if (sala.premio) proximoExecucao = { ...guardarSaque(proximoExecucao, sala.premio, aleatorio),
    ...(sala.premio.trechoDoTratado ? { fragmentoDoTratadoRecuperado: true } : {}) }

  // O ponto de recuperação restaura recursos e libera a retirada segura dos saques já obtidos.
  if (sala.tipo === "recuperacao") {
    proximoExecucao = {
      ...proximoExecucao,
      extracaoSeguraDisponivel: true,
      ...(proximoExecucao.vidaDaParceira ? { vidaDaParceira: 1 } : {}),
      recursos: {
        ...proximoExecucao.recursos,
        vida: proximoExecucao.recursos.vidaMaxima,
        mana: proximoExecucao.recursos.manaMaxima,
        folego: proximoExecucao.recursos.folegoMaximo,
      },
      bolsaDaExpedicao: adicionarPilha(
        proximoExecucao.bolsaDaExpedicao,
        "item.consumivel.campo-preparacao",
        3,
      ),
    }
  }

  proximoExecucao = {
    ...proximoExecucao,
    idsDasSalasResolvidas: [...proximoExecucao.idsDasSalasResolvidas, sala.id],
    atualizadoEm: agora,
  }

  const resolvidoPartida: PartidaLocal = {
    ...proximoPartida,
    atualizadoEm: agora,
    personagem: { ...proximoPartida.personagem, idDaLocalizacaoAtual: masmorra.id },
    masmorra: { ...proximoPartida.masmorra, expedicaoAtiva: proximoExecucao },
  }

  return {
    partida: resolvidoPartida,
    ...(resultadoDeCombate ? { resultadoDeCombate } : {}),
    ...(achado ? { achado } : {}),
    ...(escolha ? { escolha } : {}),
    ...(compartimento ? { compartimento } : {}),
    ...(memoria ? { memoria } : {}),
  }
}

/** Registra uma escolha única na sala apropriada; a resolução da sala exige que ela já tenha sido tomada. */
export function decidirDestinoDoProtetor(
  partida: PartidaLocal,
  decisao: "morto" | "poupado",
  agora: string,
): PartidaLocal {
  const execucao = partida.masmorra.expedicaoAtiva
  if (!execucao) throw new Error("Nenhuma Expedição na Masmorra ativa.")
  if (execucao.idDaSalaAtual !== "sala.protetor") {
    throw new Error('Essa decisão só existe no Abrigo Improvisado.')
  }
  if (execucao.decisaoSobreOProtetor) throw new Error("Essa decisão já foi tomada nesta expedição.")

  return {
    ...partida,
    atualizadoEm: agora,
    masmorra: {
      ...partida.masmorra,
      expedicaoAtiva: { ...execucao, decisaoSobreOProtetor: decisao, atualizadoEm: agora },
    },
  }
}
