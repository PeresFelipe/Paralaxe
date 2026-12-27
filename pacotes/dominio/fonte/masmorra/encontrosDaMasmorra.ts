/**
 * @file Lutas dentro da masmorra, incluindo as duas fases de Fairtheoir. Uso interno do domínio.
 */
import type { CatalogoDeConteudoDeCombate, EntradaDoRegistroDeCombate, IntervencaoDeCombate, RecursosDeCombate, ResultadoDeCombate } from '../combate/tiposDeCombate'
import { aplicarResultadoDeCombate, simularCombate } from '../combate/combate'
import { adaptarInimigoParaDificuldade } from './perfisDeDunLiath'
import type { PartidaLocal } from '../personagem/personagem'
import { encerrarExpedicaoComDerrota } from './retornoDaMasmorra'
import { adicionarPilha, sortearEquipamento } from './saquesDaMasmorra'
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
function simularFairtheoirEncontro(
  partida: PartidaLocal,
  catalogo: CatalogoDeConteudoDeCombate,
  semente: number,
  recursosIniciais: RecursosDeCombate,
  intervencoes: readonly IntervencaoDeCombate[],
): ResultadoDeCombate {
  const fase1 = simularCombate(
    partida,
    catalogo,
    "inimigo.fairtheoir-fase1",
    semente,
    180,
    recursosIniciais,
    undefined,
    intervencoes,
  )
  if (fase1.desfecho !== "vitoria") return fase1

  // A Fase 2 precisa enxergar o estoque já reduzido pela Fase 1, mas esse estado é
  // transitório: o resultado combinado será aplicado à partida real apenas uma vez.
  const fase2EntradaDeDadosPartida = aplicarResultadoDeCombate(
    partida,
    "inimigo.fairtheoir-fase1",
    fase1,
    partida.atualizadoEm,
  )
  const fase2 = simularCombate(
    fase2EntradaDeDadosPartida,
    catalogo,
    "inimigo.fairtheoir-fase2",
    (semente ^ 0x9e3779b9) >>> 0,
    180,
    fase1.jogador,
    undefined,
    // O relógio da segunda fase recomeça em zero; só as decisões posteriores à transição pertencem a ela.
    intervencoes.filter((intervencao) => intervencao.instanteEmSegundos > fase1.duracaoEmSegundos)
      .map((intervencao) => ({ ...intervencao, instanteEmSegundos: intervencao.instanteEmSegundos - fase1.duracaoEmSegundos })),
  )
  const faseTransicaoEm = fase1.duracaoEmSegundos

  return {
    desfecho: fase2.desfecho,
    duracaoEmSegundos: Number((fase1.duracaoEmSegundos + fase2.duracaoEmSegundos).toFixed(3)),
    jogador: fase2.jogador,
    vidaDoInimigo: fase2.vidaDoInimigo,
    xpConcedido: fase2.desfecho === "vitoria" ? 120 : 0,
    itensConsumidos: mesclarConsumidoItens(fase1.itensConsumidos, fase2.itensConsumidos),
    danoAosPoucos: {
      veneno: (fase1.danoAosPoucos?.veneno ?? 0) + (fase2.danoAosPoucos?.veneno ?? 0),
      queimadura: (fase1.danoAosPoucos?.queimadura ?? 0) + (fase2.danoAosPoucos?.queimadura ?? 0),
    },
    semente,
    registro: [
      ...fase1.registro.filter((entrada) => entrada.tipo !== "resultado"),
      {
        instanteEmSegundos: faseTransicaoEm,
        agente: 'system',
        tipo: "resultado",
        mensagem: 'Fairtheoir chega a 45% da Vida total. Fase 2 — Desespero.',
      },
      ...deslocamentoRegistro(fase2.registro, faseTransicaoEm),
    ],
  }
}

/** Não altera o catálogo global: cada encontro recebe seu perfil escalado e as técnicas da dificuldade. */
function catalogoEscaladoParaDificuldade(
  catalogo: CatalogoDeConteudoDaMasmorra, dificuldade: DificuldadeDaMasmorra,
): CatalogoDeConteudoDaMasmorra {
  if (dificuldade === 'facil') return catalogo
  return {
    ...catalogo,
    obterDefinicaoDeInimigo: (id) => {
      const base = catalogo.obterDefinicaoDeInimigo(id)
      return base ? adaptarInimigoParaDificuldade(base, dificuldade) : null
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
  const ehFairtheoir = sala.id === "sala.fairtheoir"
  const catalogoDoEncontro = catalogoEscaladoParaDificuldade(catalogo, execucao.dificuldade)
  const resultadoDeCombate = ehFairtheoir
    ? simularFairtheoirEncontro(partida, catalogoDoEncontro, encontroSemente, execucao.recursos, intervencoes)
    : simularCombate(
        partida,
        catalogoDoEncontro,
        sala.idDaDefinicaoDoInimigo,
        encontroSemente,
        180,
        execucao.recursos,
        undefined,
        intervencoes,
      )

  if (resultadoDeCombate.desfecho !== "vitoria") {
    const consumidoPartida = aplicarResultadoDeCombate(partida, sala.idDaDefinicaoDoInimigo, resultadoDeCombate, agora)
    return { partida: encerrarExpedicaoComDerrota(consumidoPartida, agora), execucao, resultadoDeCombate }
  }

  const aplicadoInimigoId = ehFairtheoir ? "inimigo.fairtheoir-fase2" : sala.idDaDefinicaoDoInimigo
  let proximoPartida = aplicarResultadoDeCombate(partida, aplicadoInimigoId, resultadoDeCombate, agora)
  proximoPartida = {
    ...proximoPartida,
    personagem: { ...proximoPartida.personagem, idDaLocalizacaoAtual: masmorra.id },
  }

  let proximoExecucao: ExpedicaoNaMasmorra = {
    ...(proximoPartida.masmorra.expedicaoAtiva ?? execucao),
    recursos: resultadoDeCombate.jogador,
  }

  if (sala.idDaDefinicaoDoInimigo === "inimigo.crubach" && aleatorio() < 0.35) {
    proximoExecucao = {
      ...proximoExecucao,
      equipamentosDaExpedicao: [
        ...proximoExecucao.equipamentosDaExpedicao,
        sortearEquipamento(
          aleatorio,
          ["armadura.guarnicao-luvas", "armadura.guarnicao-botas", "arma.guarnicao-espada"],
          { comum: 0.85, incomum: 0.14 },
          execucao,
        ),
      ],
    }
  }

  if (sala.idDaDefinicaoDoInimigo === "inimigo.tromghiallach" && aleatorio() < 0.45) {
    proximoExecucao = {
      ...proximoExecucao,
      equipamentosDaExpedicao: [
        ...proximoExecucao.equipamentosDaExpedicao,
        sortearEquipamento(
          aleatorio,
          ["armadura.guarnicao-elmo", "armadura.guarnicao-perneiras", "arma.bastiao-maca", "arma.campanha-cajado", "arma.patrulha-arco"],
          { comum: 0.8, incomum: 0.18 },
          execucao,
        ),
      ],
    }
  }

  if (sala.idDaDefinicaoDoInimigo === "inimigo.cosantoir") {
    proximoExecucao = {
      ...proximoExecucao,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, "item.dun-liath.viga", 1),
    }

    if (aleatorio() < 0.25) {
      proximoExecucao = {
        ...proximoExecucao,
        equipamentosDaExpedicao: [
          ...proximoExecucao.equipamentosDaExpedicao,
          sortearEquipamento(
            aleatorio,
            ["arma.vigia-lanca", "escudo.da-passagem", "escudo.vigia-escudo", "armadura.guarnicao-perneiras"],
            { comum: 0.55, incomum: 0.4 },
            execucao,
          ),
        ],
      }
    }
  }

  if (ehFairtheoir) {
    proximoExecucao = {
      ...proximoExecucao,
      bolsaDaExpedicao: adicionarPilha(proximoExecucao.bolsaDaExpedicao, "item.fairtheoir-fragmento", 1),
      concluido: true,
    }
  }

  return { partida: proximoPartida, execucao: proximoExecucao, resultadoDeCombate }
}
