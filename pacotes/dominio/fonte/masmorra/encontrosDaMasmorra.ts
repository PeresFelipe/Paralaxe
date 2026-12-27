/**
 * @file Lutas dentro da masmorra, incluindo as duas fases de cada chefe. Uso interno do domínio.
 */
import type { CatalogoDeConteudoDeCombate, EntradaDoRegistroDeCombate, IntervencaoDeCombate, ParceiroNaLuta, RecursosDeCombate, ResultadoDeCombate } from '../combate/tiposDeCombate'
import { aplicarResultadoDeCombate, simularCombate } from '../combate/combate'
import { adaptarInimigoParaDificuldade } from './perfisDeDunLiath'
import type { PartidaLocal } from '../personagem/personagem'
import { encerrarExpedicaoComDerrota } from './retornoDaMasmorra'
import { obterParceiroNaLuta, recuperarParceira, reforcarInimigoContraDupla } from './jornadaDeMira'
import { type LugarDaMasmorra, obterLugarDaMasmorra } from './lugaresDaMasmorra'
import { guardarSaque } from './saquesDaMasmorra'
import type {
  CatalogoDeConteudoDaMasmorra,
  DefinicaoDeMasmorra,
  DefinicaoDeSalaDaMasmorra,
  DificuldadeDaMasmorra,
  ExpedicaoNaMasmorra,
} from './tiposDaMasmorra'

/** Consolida por definição o consumo de fases diferentes para aplicar o débito combinado uma única vez. */
function mesclarConsumidoItens(primeiro: ResultadoDeCombate["itensConsumidos"], segundo: ResultadoDeCombate["itensConsumidos"]) {
  const quantidades = new Map<string, number>()
  for (const pilha of [...primeiro, ...segundo]) {
    quantidades.set(pilha.idDaDefinicao, (quantidades.get(pilha.idDaDefinicao) ?? 0) + pilha.quantidade)
  }
  return [...quantidades.entries()].map(([idDaDefinicao, quantidade]) => ({ idDaDefinicao, quantidade }))
}

/** Desloca os instantes de uma segunda fase para formar uma linha de tempo contínua. */
function deslocamentoRegistro(registro: EntradaDoRegistroDeCombate[], deslocamento: number) {
  return registro.map((entrada) => ({
    ...entrada,
    instanteEmSegundos: Number((entrada.instanteEmSegundos + deslocamento).toFixed(3)),
  }))
}

/**
 * Resolve duas fases do chefe, carregando recursos e estoque consumido entre elas.
 * A segunda fase usa uma semente derivada; o retorno consolida duração, consumos e registro.
 */
function simularChefe(
  partida: PartidaLocal,
  { fases, transicao, xp }: LugarDaMasmorra['chefe'],
  catalogo: CatalogoDeConteudoDeCombate,
  semente: number,
  recursosIniciais: RecursosDeCombate,
  intervencoes: readonly IntervencaoDeCombate[],
  parceiro: ParceiroNaLuta | undefined,
): ResultadoDeCombate {
  const fase1 = simularCombate(
    partida,
    catalogo,
    fases[0],
    semente,
    180,
    recursosIniciais,
    undefined,
    intervencoes,
    parceiro,
  )
  if (fase1.desfecho !== "vitoria") return fase1

  // A Fase 2 precisa enxergar o estoque já reduzido pela Fase 1, mas esse estado é
  // transitório: o resultado combinado será aplicado à partida real apenas uma vez.
  const fase2EntradaDeDadosPartida = aplicarResultadoDeCombate(
    partida,
    fases[0],
    fase1,
    partida.atualizadoEm,
  )
  const fase2 = simularCombate(
    fase2EntradaDeDadosPartida,
    catalogo,
    fases[1],
    (semente ^ 0x9e3779b9) >>> 0,
    180,
    fase1.jogador,
    undefined,
    // O relógio da segunda fase recomeça em zero; só as decisões posteriores à transição pertencem a ela.
    intervencoes.filter((intervencao) => intervencao.instanteEmSegundos > fase1.duracaoEmSegundos)
      .map((intervencao) => ({ ...intervencao, instanteEmSegundos: intervencao.instanteEmSegundos - fase1.duracaoEmSegundos })),
    // Quem recuou na primeira fase não volta no meio do chefe.
    parceiro && fase1.parceira ? { ...parceiro, fracaoDeVida: fase1.parceira.vida / fase1.parceira.vidaMaxima } : undefined,
  )
  const faseTransicaoEm = fase1.duracaoEmSegundos

  return {
    desfecho: fase2.desfecho,
    duracaoEmSegundos: Number((fase1.duracaoEmSegundos + fase2.duracaoEmSegundos).toFixed(3)),
    jogador: fase2.jogador,
    vidaDoInimigo: fase2.vidaDoInimigo,
    xpConcedido: fase2.desfecho === "vitoria" ? xp ?? fase2.xpConcedido : 0,
    itensConsumidos: mesclarConsumidoItens(fase1.itensConsumidos, fase2.itensConsumidos),
    danoAosPoucos: {
      veneno: (fase1.danoAosPoucos?.veneno ?? 0) + (fase2.danoAosPoucos?.veneno ?? 0),
      queimadura: (fase1.danoAosPoucos?.queimadura ?? 0) + (fase2.danoAosPoucos?.queimadura ?? 0),
    },
    ...(fase2.parceira ? { parceira: fase2.parceira } : {}),
    semente,
    registro: [
      ...fase1.registro.filter((entrada) => entrada.tipo !== "resultado"),
      {
        instanteEmSegundos: faseTransicaoEm,
        agente: 'system',
        tipo: "resultado",
        mensagem: transicao,
      },
      ...deslocamentoRegistro(fase2.registro, faseTransicaoEm),
    ],
  }
}

/** Não altera o catálogo global: cada encontro recebe seu perfil escalado e as técnicas da dificuldade. */
function catalogoEscaladoParaDificuldade(
  catalogo: CatalogoDeConteudoDaMasmorra, dificuldade: DificuldadeDaMasmorra, emDupla: boolean,
): CatalogoDeConteudoDaMasmorra {
  if (dificuldade === 'facil' && !emDupla) return catalogo
  return {
    ...catalogo,
    obterDefinicaoDeInimigo: (id) => {
      const base = catalogo.obterDefinicaoDeInimigo(id)
      const adaptado = base && adaptarInimigoParaDificuldade(base, dificuldade)
      return adaptado && emDupla ? reforcarInimigoContraDupla(adaptado) : adaptado
    },
  }
}

/**
 * Preserva os recursos entre encontros, aplica o resultado e acrescenta saques específicos do inimigo.
 * Em derrota ou tempo esgotado, encerra a expedição antes de marcar a sala como resolvida.
 */
export function resolverCombateSala(
  partida: PartidaLocal,
  masmorra: DefinicaoDeMasmorra,
  catalogo: CatalogoDeConteudoDaMasmorra,
  execucao: ExpedicaoNaMasmorra,
  sala: DefinicaoDeSalaDaMasmorra,
  aleatorio: () => number,
  agora: string,
  intervencoes: readonly IntervencaoDeCombate[],
): { partida: PartidaLocal; execucao: ExpedicaoNaMasmorra; resultadoDeCombate: ResultadoDeCombate } {
  if (!sala.idDaDefinicaoDoInimigo) throw new Error('Sala não possui inimigo.')

  // Derivar a semente da viagem e do avanço da rota mantém o encontro reproduzível ao recarregar.
  const encontroSemente = (execucao.semente + execucao.idsDasSalasVisitadas.length * 7919) >>> 0
  const lugar = obterLugarDaMasmorra(masmorra.id)
  const ehChefe = sala.id === lugar.chefe.idDaSala
  const parceiro = obterParceiroNaLuta(partida, execucao, catalogo.obterDefinicaoDeParceiro)
  const catalogoDoEncontro = catalogoEscaladoParaDificuldade(catalogo, execucao.dificuldade, Boolean(parceiro))
  const resultadoDeCombate = ehChefe
    ? simularChefe(partida, lugar.chefe, catalogoDoEncontro, encontroSemente, execucao.recursos, intervencoes, parceiro)
    : simularCombate(
        partida,
        catalogoDoEncontro,
        sala.idDaDefinicaoDoInimigo,
        encontroSemente,
        180,
        execucao.recursos,
        undefined,
        intervencoes,
        parceiro,
      )

  if (resultadoDeCombate.desfecho !== "vitoria") {
    const consumidoPartida = aplicarResultadoDeCombate(partida, sala.idDaDefinicaoDoInimigo, resultadoDeCombate, agora)
    return { partida: encerrarExpedicaoComDerrota(consumidoPartida, agora), execucao, resultadoDeCombate }
  }

  const aplicadoInimigoId = ehChefe ? lugar.chefe.fases[1] : sala.idDaDefinicaoDoInimigo
  let proximoPartida = aplicarResultadoDeCombate(partida, aplicadoInimigoId, resultadoDeCombate, agora)
  proximoPartida = {
    ...proximoPartida,
    personagem: { ...proximoPartida.personagem, idDaLocalizacaoAtual: masmorra.id },
  }

  let proximoExecucao: ExpedicaoNaMasmorra = recuperarParceira({
    ...(proximoPartida.masmorra.expedicaoAtiva ?? execucao),
    recursos: resultadoDeCombate.jogador,
  }, resultadoDeCombate)

  proximoExecucao = guardarSaque(proximoExecucao, lugar.saques[sala.idDaDefinicaoDoInimigo] ?? {}, aleatorio)
  if (ehChefe) proximoExecucao = { ...proximoExecucao, concluido: true }

  return { partida: proximoPartida, execucao: proximoExecucao, resultadoDeCombate }
}
