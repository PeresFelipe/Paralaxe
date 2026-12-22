/**
 * @file Núcleo puro da Incursão Automática de Dún Liath (GDD §23).
 * Não executa expedições manuais. Iniciar, finalizar e cancelar retornam estados completos
 * para persistência atômica, sem conceder itens em simples consultas do relógio.
 */
import type { PartidaLocal } from './personagem'
import { verificarCapacidadeParaPilhaNoInventario } from './armazenamento'
import { pausarTrabalhoAtualDuranteRisco, retomarTrabalhoAposRisco } from './continuidade'

export type PresetDeIncursao = 'cautelosa' | 'equilibrada' | 'ousada'

export interface PlanoDeIncursaoAutomatica {
  preset: PresetDeIncursao
  iniciadaEm: string
  terminaEm: string
  semente: number
  chanceDeSucesso: number
  recompensaPossivel: ReadonlyArray<{ idDaDefinicao: string; quantidade: number }>
}

export interface ResultadoDeIncursaoAutomatica {
  concluida: boolean
  sucesso: boolean | null
  recompensa: ReadonlyArray<{ idDaDefinicao: string; quantidade: number }>
}

const PRESETS: Record<PresetDeIncursao, { minutos: number; chanceBase: number; vigas: number }> = {
  cautelosa: { minutos: 15, chanceBase: 0.82, vigas: 1 },
  equilibrada: { minutos: 30, chanceBase: 0.67, vigas: 2 },
  ousada: { minutos: 60, chanceBase: 0.52, vigas: 3 },
}

/** Uma recompensa comum; documentos, Relíquias e espólios exclusivos do Chefe não entram no modo. */
const RECURSO_COMUM = 'item.dun-liath.viga'

function instanteValido(valor: string): number {
  const instante = Date.parse(valor)
  if (!Number.isFinite(instante)) throw new Error('Horário inválido para a incursão.')
  return instante
}

/** A força é um índice não negativo definido pelo serviço chamador, nunca uma probabilidade livre. */
export function planejarIncursaoAutomatica(
  preset: PresetDeIncursao,
  poder: number,
  semente: number,
  iniciadaEm: string,
  dunLiathFacilConquistado: boolean,
): PlanoDeIncursaoAutomatica {
  if (!dunLiathFacilConquistado) throw new Error('Conclua Dún Liath Fácil antes da Incursão Automática.')
  const configuracao = PRESETS[preset]
  if (!configuracao) throw new Error('Preset de incursão desconhecido.')
  if (!Number.isFinite(poder) || poder < 0) throw new Error('Poder de incursão inválido.')
  if (!Number.isSafeInteger(semente) || semente < 0 || semente > 0xffffffff) {
    throw new Error('Semente de incursão inválida.')
  }
  const inicio = instanteValido(iniciadaEm)
  // Balanceamento provisório: bônus limitado a 12 p.p. para não garantir sucesso.
  const chanceDeSucesso = Math.min(0.94, configuracao.chanceBase + Math.min(0.12, poder / 1000))
  return {
    preset,
    iniciadaEm: new Date(inicio).toISOString(),
    terminaEm: new Date(inicio + configuracao.minutos * 60_000).toISOString(),
    semente,
    chanceDeSucesso,
    recompensaPossivel: [{ idDaDefinicao: RECURSO_COMUM, quantidade: configuracao.vigas }],
  }
}

/** Sorteio puro: a mesma semente e o mesmo plano sempre geram o mesmo resultado. */
export function consultarResultadoDaIncursaoAutomatica(
  plano: PlanoDeIncursaoAutomatica,
  agora: string,
): ResultadoDeIncursaoAutomatica {
  const configuracao = PRESETS[plano.preset]
  if (!configuracao) throw new Error('Preset de incursão desconhecido.')
  if (!Number.isSafeInteger(plano.semente) || plano.semente < 0 || plano.semente > 0xffffffff) {
    throw new Error('Semente de incursão inválida.')
  }
  if (!Number.isFinite(plano.chanceDeSucesso) || plano.chanceDeSucesso < 0 || plano.chanceDeSucesso > 1) {
    throw new Error('Chance de incursão inválida.')
  }
  if (!Array.isArray(plano.recompensaPossivel) || plano.recompensaPossivel.some(item =>
    !item || typeof item.idDaDefinicao !== 'string' || item.idDaDefinicao.trim().length === 0 ||
    !Number.isSafeInteger(item.quantidade) || item.quantidade <= 0)) {
    throw new Error('Recompensa de incursão inválida.')
  }
  // O plano é persistido e pode ser adulterado: validar seus parâmetros contra o preset oficial.
  // O limite mantém o bônus de poder do planejador (até 12 pontos percentuais), sem chance garantida.
  const inicio = instanteValido(plano.iniciadaEm)
  const termino = instanteValido(plano.terminaEm)
  if (termino < inicio) throw new Error('A linha temporal da Incursão Automática é inválida.')
  if (termino - inicio !== configuracao.minutos * 60_000) {
    throw new Error('Duração da incursão incompatível com o preset oficial.')
  }
  const chanceMinima = configuracao.chanceBase
  const chanceMaxima = Math.min(0.94, configuracao.chanceBase + 0.12)
  if (plano.chanceDeSucesso < chanceMinima || plano.chanceDeSucesso > chanceMaxima) {
    throw new Error('Chance da incursão incompatível com o preset oficial.')
  }
  const recursosPermitidos = new Set([RECURSO_COMUM, 'item.dun-liath.sucata'])
  const quantidadeTotal = plano.recompensaPossivel.reduce((total, item) => total + item.quantidade, 0)
  if (plano.recompensaPossivel.some(item => !recursosPermitidos.has(item.idDaDefinicao) || item.quantidade > configuracao.vigas) ||
    quantidadeTotal > configuracao.vigas * 2) {
    throw new Error('Recompensa da incursão incompatível com o preset oficial.')
  }
  const instanteAtual = instanteValido(agora)
  // Não conclui uma expedição antes de seu instante de início, mesmo com término adulterado.
  if (instanteAtual < inicio || instanteAtual < termino) {
    return { concluida: false, sucesso: null, recompensa: [] }
  }
  // Multiplicação inteira definida: estável entre sessões e plataformas JS.
  let estado = (plano.semente ^ 0x9e3779b9) >>> 0
  estado ^= estado >>> 16
  estado = Math.imul(estado, 0x7feb352d)
  estado ^= estado >>> 15
  estado = Math.imul(estado, 0x846ca68b)
  estado ^= estado >>> 16
  const sucesso = (estado >>> 0) / 0x100000000 < plano.chanceDeSucesso
  return { concluida: true, sucesso, recompensa: sucesso ? plano.recompensaPossivel.map(item => ({ ...item })) : [] }
}

/** Registro somente da última tentativa efetivamente resgatada. */
export interface ResumoDaIncursaoAutomatica {
  preset: PresetDeIncursao
  sucesso: boolean
  concluidaEm: string
  recompensa: ReadonlyArray<{ idDaDefinicao: string; quantidade: number }>
}

export function iniciarIncursaoAutomatica(
  partida: PartidaLocal, preset: PresetDeIncursao, poder: number, semente: number, agora: string,
): PartidaLocal {
  if (partida.masmorra.expedicaoAtiva) throw new Error('Encerre a expedição manual antes de iniciar uma incursão.')
  if (partida.masmorra.incursaoAutomaticaAtiva) throw new Error('Já existe uma Incursão Automática ativa.')
  const plano = planejarIncursaoAutomatica(preset, poder, semente, agora, partida.masmorra.dunLiathFacilConquistado)
  const pausada = pausarTrabalhoAtualDuranteRisco(partida, agora)
  return { ...pausada, masmorra: { ...pausada.masmorra, incursaoAutomaticaAtiva: plano } }
}

/** Credita saques e consome o plano uma vez; se não couber, nada é concedido. */
export function finalizarIncursaoAutomatica(partida: PartidaLocal, agora: string): PartidaLocal {
  const plano = partida.masmorra.incursaoAutomaticaAtiva
  if (!plano) throw new Error('Não existe Incursão Automática ativa para resgatar.')
  const resultado = consultarResultadoDaIncursaoAutomatica(plano, agora)
  if (!resultado.concluida || resultado.sucesso === null) {
    throw new Error('A Incursão Automática ainda está em andamento.')
  }
  // Validar sobre uma projeção cumulativa: cada recompensa aceita ocupa espaço para
  // as seguintes. Validar todas contra a partida original permitiria overflow quando
  // duas definições novas disputassem o mesmo último espaço.
  const partidaProjetada: PartidaLocal = {
    ...partida,
    personagem: {
      ...partida.personagem,
      inventario: partida.personagem.inventario.map(pilha => ({ ...pilha })),
    },
  }
  for (const item of resultado.recompensa) {
    verificarCapacidadeParaPilhaNoInventario(partidaProjetada, item.idDaDefinicao, item.quantidade)
    const existente = partidaProjetada.personagem.inventario.find(pilha => pilha.idDaDefinicao === item.idDaDefinicao)
    const inventarioProjetado = existente
      ? partidaProjetada.personagem.inventario.map(pilha =>
          pilha.idDaDefinicao === item.idDaDefinicao
            ? { ...pilha, quantidade: pilha.quantidade + item.quantidade }
            : pilha,
        )
      : [...partidaProjetada.personagem.inventario, { ...item }]
    partidaProjetada.personagem.inventario = inventarioProjetado
  }
  const inventario = partida.personagem.inventario.map(pilha => ({ ...pilha }))
  for (const item of resultado.recompensa) {
    const pilha = inventario.find(atual => atual.idDaDefinicao === item.idDaDefinicao)
    if (pilha) pilha.quantidade += item.quantidade
    else inventario.push({ ...item })
  }
  return retomarTrabalhoAposRisco({
    ...partida, atualizadoEm: agora,
    personagem: { ...partida.personagem, inventario },
    masmorra: { ...partida.masmorra, incursaoAutomaticaAtiva: null,
      ultimaIncursaoAutomatica: { preset: plano.preset, sucesso: resultado.sucesso,
        concluidaEm: agora, recompensa: resultado.recompensa.map(item => ({ ...item })) } },
  }, agora)
}

/** Abandono sem recompensas; evita bloquear a partida se o inventário estiver cheio. */
export function cancelarIncursaoAutomatica(partida: PartidaLocal, agora: string): PartidaLocal {
  if (!partida.masmorra.incursaoAutomaticaAtiva) throw new Error('Não existe Incursão Automática ativa.')
  return retomarTrabalhoAposRisco({
    ...partida, atualizadoEm: agora,
    masmorra: { ...partida.masmorra, incursaoAutomaticaAtiva: null },
  }, agora)
}
