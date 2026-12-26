/**
 * @file Motor de coleta e experiência das profissões.
 * O progresso é calculado pela diferença entre horários, permitindo o mesmo processamento
 * com a página aberta ou após uma ausência. Nenhum temporizador é criado neste módulo.
 */
import { contarAcoesComClima, ITENS_A_MAIS_COM_O_CLIMA } from '../mundo/clima'
import { obterBonusDaCidade } from '../cidade/legadoDaCidade'
import type { PilhaDoInventario, PartidaLocal } from '../personagem/personagem'
import { obterEspacoParaPilhaNoInventario } from '../cidade/armazenamento'
import type { DefinicaoDeEquipamento, EspacoDeFerramenta } from '../personagem/equipamento'
import { segundosPorAcaoComPrioridade, type PrioridadeDeOficio } from './prioridadesDeOficio'
import { obterBonusXpDoMinigame } from './minigamesDeOficio'
import { acumularPercentual, guardarSobrasDaCarta, obterSobrasDaCarta } from '../cartas/sobrasDasCartas'

export const IDS_DAS_PROFISSOES = [
  "mineracao",
  "lenhador",
  "pesca",
  "herbologia",
  "metalurgia",
  "forja",
  "culinaria",
] as const
export const NIVEL_MAXIMO_DE_PROFISSAO = 99

export type IdDaProfissao = (typeof IDS_DAS_PROFISSOES)[number]

export interface ProgressoDeProfissao {
  nivel: number
  xp: number
  prestigio: number
}

export type ProgressoDeProfissaoPorId = Record<IdDaProfissao, ProgressoDeProfissao>

export interface DefinicaoDeAtividadeOciosa {
  id: string
  idDaProfissao: IdDaProfissao
  nome: string
  idDaDefinicaoDoItemProduzido: string
  nomeDoResultado: string
  nivelExigidoDaProfissao: number
  /** Requisito adicional para as linhas exclusivas dos Prestígios. */
  prestigioExigido?: number
  segundosPorAcao: number
  xpDeProfissaoPorAcao: number
  /** Preenchido por aplicarCartaNaAtividade; nunca vem do catálogo. */
  bonusDaCarta?: { xpPercentual: number; itensPercentual: number }
  /** Ligado por quem processa o trabalho real; o clima vem do horário de cada ação. */
  seguirClima?: boolean
}

/** Referência persistida do trabalho. segundosRestantes guarda o tempo já acumulado de uma ação incompleta. */
export interface AtividadeOciosaAtiva {
  idDaDefinicaoDaAtividade: string
  iniciadoEm: string
  processadoPorUltimoEm: string
  segundosRestantes: number
}

export interface EstadoOcioso {
  atividadeAtiva: AtividadeOciosaAtiva | null
  /** Segundo espaço do Prestígio I. Saves antigos são normalizados para null na migração. */
  atividadeSecundaria?: AtividadeOciosaAtiva | null
  prioridade?: PrioridadeDeOficio
  atividadeTerciaria?: AtividadeOciosaAtiva | null
}

/** Combina a nova partida com um resumo usado nas mensagens de retorno e interrupção. */
export interface ResultadoDoProgressoOcioso {
  partida: PartidaLocal
  acoesConcluidas: number
  itensConcedidos: number
  xpDeProfissaoConcedido: number
  xpGeralConcedido: number
  niveisDeProfissaoGanhos: number
  segundosProcessados: number
  segundosLimitados: number
  interrompidoPorCapacidade: boolean
}

/** Os nove primeiros custos são históricos; a extensão até 99 é balanceamento provisório. */
const XP_DE_PROFISSAO_PARA_PROXIMO_NIVEL = [
  40, 60, 80, 110, 140, 180, 220, 270, 320,
  ...Array.from({ length: NIVEL_MAXIMO_DE_PROFISSAO - 10 }, (_, indice) => {
    const faixa = indice + 1
    return Math.round(320 + faixa * 35 + Math.pow(faixa, 1.55) * 7)
  }),
] as const
const FERRAMENTA_POR_PROFISSAO: Partial<Record<IdDaProfissao, EspacoDeFerramenta>> = {
  mineracao: 'ferramentaMineracao',
  lenhador: 'ferramentaLenhador',
  pesca: 'ferramentaPesca',
  herbologia: 'ferramentaHerbologia',
}

/** Lê a ferramenta em uso sem acoplar o motor de coleta ao catálogo do jogo. Sem ela, os dois bônus são zero. */
export function obterBonusDaFerramentaDeColeta(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  resolver?: (idDaDefinicao: string) => DefinicaoDeEquipamento | null,
): { xp: number; itensPercentual: number } {
  const nenhum = { xp: 0, itensPercentual: 0 }
  const espaco = FERRAMENTA_POR_PROFISSAO[atividade.idDaProfissao]
  if (!espaco || !resolver) return nenhum
  const id = partida.personagem.equipamento[espaco]
  if (!id) return nenhum
  const instancia = partida.personagem.itensDeEquipamento.find((item) => item.idDaInstancia === id)
  if (!instancia) return nenhum
  const definicao = resolver(instancia.idDaDefinicao)
  if (definicao?.espaco !== espaco || definicao.bonusDeColeta?.idDaProfissao !== atividade.idDaProfissao) return nenhum
  const { xpAdicionalPorAcao, itensPercentual = 0 } = definicao.bonusDeColeta
  return { xp: Math.max(0, Math.floor(xpAdicionalPorAcao)), itensPercentual: Math.max(0, itensPercentual) }
}

/** A atividade secundária mantém o mesmo produto e XP, mas exige mais tempo por ciclo. */
export function ajustarAtividadeParaSegundoEspaco(atividade: DefinicaoDeAtividadeOciosa, prioridade?: PrioridadeDeOficio): DefinicaoDeAtividadeOciosa {
  return { ...atividade, segundosPorAcao: segundosPorAcaoComPrioridade(atividade.segundosPorAcao, prioridade, 'secundaria') }
}
export function ajustarAtividadePrincipalPorPrioridade(atividade: DefinicaoDeAtividadeOciosa, prioridade?: PrioridadeDeOficio): DefinicaoDeAtividadeOciosa {
  return { ...atividade, segundosPorAcao: segundosPorAcaoComPrioridade(atividade.segundosPorAcao, prioridade, 'principal') }
}
export function configurarPrioridadeDaColeta(partida: PartidaLocal, prioridade: PrioridadeDeOficio, agora: string): PartidaLocal {
  const id = partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade
  const oficio = id?.split('.')[1] as IdDaProfissao | undefined
  if (!oficio || partida.profissoes[oficio]?.prestigio < 2) throw new Error('Prioridade exige Prestígio II com um trabalho em andamento.')
  return { ...partida, atualizadoEm: agora, ocioso: { ...partida.ocioso, prioridade } }
}

/** Inicia somente o segundo espaço, sem interromper o principal e sem criar um relógio global. */
export function iniciarAtividadeSecundaria(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  agora: string,
): PartidaLocal {
  const principal = partida.ocioso.atividadeAtiva
  if (!principal || partida.fabricacao.receitaAtiva) throw new Error('Comece o primeiro trabalho antes do segundo.')
  if (principal.idDaDefinicaoDaAtividade === atividade.id) throw new Error('Escolha outro recurso para o segundo trabalho.')
  const principalProfissao = principal.idDaDefinicaoDaAtividade.split('.')[1]
  if (principalProfissao !== atividade.idDaProfissao) throw new Error('O segundo trabalho deve ser do mesmo ofício do primeiro.')
  const progresso = partida.profissoes[atividade.idDaProfissao]
  if (progresso.prestigio < 1) throw new Error('O segundo trabalho exige Prestígio I nesse ofício.')
  if (progresso.prestigio < (atividade.prestigioExigido ?? 0)) {
    throw new Error(`Este recurso exige Prestígio ${atividade.prestigioExigido}.`)
  }
  if (progresso.nivel < atividade.nivelExigidoDaProfissao) {
    throw new Error(`${atividade.nome} exige nível ${atividade.nivelExigidoDaProfissao} no ofício.`)
  }
  if (obterEspacoParaPilhaNoInventario(partida, atividade.idDaDefinicaoDoItemProduzido) <= 0) {
    throw new Error('Não há espaço na bolsa para esse recurso.')
  }
  return {
    ...partida, atualizadoEm: agora,
    ocioso: { ...partida.ocioso, atividadeTerciaria: null, atividadeSecundaria: {
      idDaDefinicaoDaAtividade: atividade.id,
      iniciadoEm: agora, processadoPorUltimoEm: agora, segundosRestantes: 0,
    } },
  }
}

export function interromperAtividadeSecundaria(partida: PartidaLocal, agora: string): PartidaLocal {
  return { ...partida, atualizadoEm: agora, ocioso: { ...partida.ocioso, atividadeSecundaria: null, atividadeTerciaria: null } }
}

/** Processa o segundo relógio depois da atividade principal, reutilizando o motor determinístico e a capacidade compartilhada. */
export function processarProgressoDaAtividadeSecundaria(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  agora: string,
  resolverEquipamento?: (idDaDefinicao: string) => DefinicaoDeEquipamento | null,
): ResultadoDoProgressoOcioso {
  const secundaria = partida.ocioso.atividadeSecundaria
  if (!secundaria || secundaria.idDaDefinicaoDaAtividade !== atividade.id) {
    return { partida, acoesConcluidas: 0, itensConcedidos: 0, xpDeProfissaoConcedido: 0,
      xpGeralConcedido: 0, niveisDeProfissaoGanhos: 0, segundosProcessados: 0,
      segundosLimitados: 0, interrompidoPorCapacidade: false }
  }
  const simulada: PartidaLocal = { ...partida, ocioso: { ...partida.ocioso, atividadeAtiva: secundaria } }
  const resultado = processarProgressoOcioso(simulada, ajustarAtividadeParaSegundoEspaco(atividade, partida.ocioso.prioridade), agora, resolverEquipamento)
  return {
    ...resultado,
    partida: {
      ...resultado.partida,
      ocioso: {
        ...partida.ocioso,
        atividadeAtiva: partida.ocioso.atividadeAtiva,
        atividadeSecundaria: resultado.partida.ocioso.atividadeAtiva,
      },
    },
  }
}

/** Prestígio III: terceiro relógio distinto; mantido no mesmo Ofício. */
export function iniciarAtividadeTerciaria(partida: PartidaLocal, atividade: DefinicaoDeAtividadeOciosa, agora: string): PartidaLocal {
  const a = partida.ocioso.atividadeAtiva
  const b = partida.ocioso.atividadeSecundaria
  if (!a || !b) throw new Error('Comece dois trabalhos antes do terceiro.')
  if ([a.idDaDefinicaoDaAtividade, b.idDaDefinicaoDaAtividade].includes(atividade.id)) throw new Error('O terceiro trabalho deve ser diferente.')
  if (a.idDaDefinicaoDaAtividade.split('.')[1] !== atividade.idDaProfissao ||
      b.idDaDefinicaoDaAtividade.split('.')[1] !== atividade.idDaProfissao) throw new Error('Os três recursos devem ser do mesmo Ofício.')
  const progresso = partida.profissoes[atividade.idDaProfissao]
  if (progresso.prestigio < 3) throw new Error('O terceiro trabalho exige Prestígio III.')
  if (progresso.prestigio < (atividade.prestigioExigido ?? 0)) throw new Error(`Este recurso exige Prestígio ${atividade.prestigioExigido}.`)
  if (progresso.nivel < atividade.nivelExigidoDaProfissao) throw new Error(`Requer nível ${atividade.nivelExigidoDaProfissao} no ofício.`)
  if (obterEspacoParaPilhaNoInventario(partida, atividade.idDaDefinicaoDoItemProduzido) <= 0) throw new Error('Não há espaço na bolsa.')
  return { ...partida, atualizadoEm: agora, ocioso: { ...partida.ocioso, atividadeTerciaria: {
    idDaDefinicaoDaAtividade: atividade.id, iniciadoEm: agora,
    processadoPorUltimoEm: agora, segundosRestantes: 0,
  } } }
}

export function interromperAtividadeTerciaria(partida: PartidaLocal, agora: string): PartidaLocal {
  return { ...partida, atualizadoEm: agora, ocioso: { ...partida.ocioso, atividadeTerciaria: null } }
}

export function processarProgressoDaAtividadeTerciaria(
  partida: PartidaLocal, atividade: DefinicaoDeAtividadeOciosa, agora: string,
  resolver?: (idDaDefinicao: string) => DefinicaoDeEquipamento | null,
): ResultadoDoProgressoOcioso {
  const terceira = partida.ocioso.atividadeTerciaria
  if (!terceira || terceira.idDaDefinicaoDaAtividade !== atividade.id) {
    return { partida, acoesConcluidas: 0, itensConcedidos: 0, xpDeProfissaoConcedido: 0,
      xpGeralConcedido: 0, niveisDeProfissaoGanhos: 0, segundosProcessados: 0,
      segundosLimitados: 0, interrompidoPorCapacidade: false }
  }
  const adaptada = { ...atividade, segundosPorAcao: segundosPorAcaoComPrioridade(atividade.segundosPorAcao, partida.ocioso.prioridade, 'terciaria') }
  const sim: PartidaLocal = { ...partida, ocioso: { ...partida.ocioso, atividadeAtiva: terceira } }
  const res = processarProgressoOcioso(sim, adaptada, agora, resolver)
  return { ...res, partida: { ...res.partida, ocioso: {
    ...partida.ocioso, atividadeAtiva: partida.ocioso.atividadeAtiva,
    atividadeTerciaria: res.partida.ocioso.atividadeAtiva,
  } } }
}

const LIMITE_BASE_DE_AUSENCIA_EM_SEGUNDOS = 8 * 60 * 60
const BONUS_DE_AUSENCIA_POR_DEZ_NIVEIS_EM_SEGUNDOS = 2 * 60 * 60

/** Retorna o custo do próximo nível; null indica que a tabela não possui outra transição. */
export function obterXpDeProfissaoParaProximoNivel(nivel: number): number | null {
  if (!Number.isInteger(nivel) || nivel < 1 || nivel >= NIVEL_MAXIMO_DE_PROFISSAO) return null
  return XP_DE_PROFISSAO_PARA_PROXIMO_NIVEL[nivel - 1] ?? null
}

/** Cria objetos independentes para as sete profissões, todas inicialmente no nível 1. */
export function criarProgressoInicialDasProfissoes(): ProgressoDeProfissaoPorId {
  return Object.fromEntries(
    IDS_DAS_PROFISSOES.map((idDaProfissao) => [idDaProfissao, { nivel: 1, xp: 0, prestigio: 0 }]),
  ) as ProgressoDeProfissaoPorId
}

/** Limite de oito horas, uma noite de sono, acrescido de duas horas a cada dez níveis gerais completos. */
export function obterLimiteDeAusenciaEmSegundos(personagemNivel: number) {
  const obtidoBonusAdicionais = Math.floor(Math.max(0, personagemNivel) / 10)
  return LIMITE_BASE_DE_AUSENCIA_EM_SEGUNDOS + obtidoBonusAdicionais * BONUS_DE_AUSENCIA_POR_DEZ_NIVEIS_EM_SEGUNDOS
}

/**
 * Até onde o relógio do trabalho foi contado. A conta usa segundos inteiros: a fração que sobra fica
 * para a próxima atualização, senão o jogo aberto renderia menos que o fechado.
 * Além do limite de ausência, o tempo excedente é descartado e o relógio recomeça em agora.
 */
export function obterInstanteProcessado(ultimoProcessadoMs: number, segundosProcessados: number, segundosLimitados: number, agora: string): string {
  return segundosLimitados > 0 ? agora : new Date(ultimoProcessadoMs + segundosProcessados * 1000).toISOString()
}

/** Limite do personagem com as obras da taverna. */
export function obterLimiteDeAusenciaDaPartida(partida: PartidaLocal) {
  return obterLimiteDeAusenciaEmSegundos(partida.personagem.nivel) + obterBonusDaCidade(partida).segundosDeAusencia
}

function adicionarInventarioItem(inventario: PilhaDoInventario[], idDaDefinicao: string, quantidade: number) {
  const existente = inventario.find((pilha) => pilha.idDaDefinicao === idDaDefinicao)

  if (existente) {
    return inventario.map((pilha) =>
      pilha.idDaDefinicao === idDaDefinicao
        ? { ...pilha, quantidade: pilha.quantidade + quantidade }
        : pilha,
    )
  }

  return [...inventario, { idDaDefinicao, quantidade }]
}

/** Consome o custo de cada nível e transporta o excedente; a XP da profissão é relativa ao nível atual. */
export function aplicarXpDeProfissao(progresso: ProgressoDeProfissao, ganhoXp: number) {
  let nivel = progresso.nivel
  let xp = progresso.xp + ganhoXp
  let niveisGanhos = 0

  while (nivel < NIVEL_MAXIMO_DE_PROFISSAO) {
    const requisito = obterXpDeProfissaoParaProximoNivel(nivel)

    if (requisito === null || xp < requisito) break

    xp -= requisito
    nivel += 1
    niveisGanhos += 1
  }

  return {
    progresso: { ...progresso, nivel, xp },
    niveisGanhos,
  }
}

/** O personagem aprende um quarto do que o ofício aprende (GDD §4: atividades dão experiência geral). */
export const XP_DE_OFICIO_POR_XP_GERAL = 4

/**
 * Parte do XP de ofício que vira XP geral. Conta quantos múltiplos de 4 foram cruzados no nível atual,
 * assim ganhos pequenos não se perdem no arredondamento entre uma atualização e outra.
 */
export function converterXpDeProfissaoEmXpGeral(progresso: ProgressoDeProfissao, ganhoXp: number) {
  return Math.floor((progresso.xp + ganhoXp) / XP_DE_OFICIO_POR_XP_GERAL) - Math.floor(progresso.xp / XP_DE_OFICIO_POR_XP_GERAL)
}

/** Prestígio só no nível 99; progressos históricos de Prestígio permanecem válidos. */
export function realizarPrestigioDaProfissao(partida: PartidaLocal, idDaProfissao: IdDaProfissao, agora: string): PartidaLocal {
  const progresso = partida.profissoes[idDaProfissao]
  if (progresso.nivel < NIVEL_MAXIMO_DE_PROFISSAO) throw new Error(`Leve o ofício ao nível ${NIVEL_MAXIMO_DE_PROFISSAO} antes de realizar Prestígio.`)
  if (progresso.prestigio >= 3) throw new Error('Esse ofício já atingiu Prestígio III.')
  if (partida.ocioso.atividadeAtiva || partida.ocioso.atividadeSecundaria || partida.ocioso.atividadeTerciaria || partida.fabricacao.receitaAtiva || partida.fabricacao.receitaSecundaria || partida.fabricacao.receitaTerciaria) throw new Error('Pare o trabalho atual antes de realizar Prestígio.')
  return {
    ...partida,
    atualizadoEm: agora,
    profissoes: {
      ...partida.profissoes,
      [idDaProfissao]: { nivel: 1, xp: 0, prestigio: progresso.prestigio + 1 },
    },
  }
}

/** Exige nível, espaço para o recurso e ausência de fabricação ativa antes de registrar o horário inicial. */
export function iniciarAtividadeOciosa(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  agora: string,
): PartidaLocal {
  if (partida.fabricacao.receitaAtiva || partida.fabricacao.receitaSecundaria || partida.fabricacao.receitaTerciaria) {
    throw new Error('Pare o trabalho atual antes de começar outro.')
  }

  const profissao = partida.profissoes[atividade.idDaProfissao]

  if (profissao.prestigio < (atividade.prestigioExigido ?? 0)) {
    throw new Error(`Este recurso exige Prestígio ${atividade.prestigioExigido}.`)
  }
  if (profissao.nivel < atividade.nivelExigidoDaProfissao) {
    throw new Error(`${atividade.nome} exige nível ${atividade.nivelExigidoDaProfissao} no ofício.`)
  }
  if (obterEspacoParaPilhaNoInventario(partida, atividade.idDaDefinicaoDoItemProduzido) <= 0) {
    throw new Error('Não há espaço na bolsa para esse recurso.')
  }

  return {
    ...partida,
    atualizadoEm: agora,
    ocioso: {
      atividadeSecundaria: null,
      atividadeTerciaria: null,
      prioridade: 'equilibrado',
      atividadeAtiva: {
        idDaDefinicaoDaAtividade: atividade.id,
        iniciadoEm: agora,
        processadoPorUltimoEm: agora,
        segundosRestantes: 0,
      },
    },
  }
}

/** Remove a atividade selecionada; o chamador deve processar o tempo pendente antes, se desejar creditá-lo. */
export function interromperAtividadeOciosa(partida: PartidaLocal, agora: string): PartidaLocal {
  return {
    ...partida,
    atualizadoEm: agora,
    ocioso: { ...partida.ocioso, atividadeAtiva: null, atividadeSecundaria: null, atividadeTerciaria: null },
  }
}

/**
 * Converte segundos válidos em ações completas, limitadas pela ausência permitida e pela capacidade.
 * Não modifica a entrada; devolve a partida e os ganhos para a aplicação persistir.
 */
export function processarProgressoOcioso(
  partida: PartidaLocal,
  atividade: DefinicaoDeAtividadeOciosa,
  agora: string,
  resolverEquipamento?: (idDaDefinicao: string) => DefinicaoDeEquipamento | null,
): ResultadoDoProgressoOcioso {
  const ativo = partida.ocioso.atividadeAtiva

  if (!ativo || ativo.idDaDefinicaoDaAtividade !== atividade.id) {
    return {
      partida,
      acoesConcluidas: 0,
      itensConcedidos: 0,
      xpDeProfissaoConcedido: 0,
      xpGeralConcedido: 0,
      niveisDeProfissaoGanhos: 0,
      segundosProcessados: 0,
      segundosLimitados: 0,
      interrompidoPorCapacidade: false,
    }
  }

  const ultimoProcessadoMs = Date.parse(ativo.processadoPorUltimoEm)
  const agoraMs = Date.parse(agora)

  if (!Number.isFinite(ultimoProcessadoMs) || !Number.isFinite(agoraMs) || agoraMs <= ultimoProcessadoMs) {
    return {
      partida,
      acoesConcluidas: 0,
      itensConcedidos: 0,
      xpDeProfissaoConcedido: 0,
      xpGeralConcedido: 0,
      niveisDeProfissaoGanhos: 0,
      segundosProcessados: 0,
      segundosLimitados: 0,
      interrompidoPorCapacidade: false,
    }
  }

  // Só segundos inteiros entram na conta. Horários inválidos ou anteriores já foram descartados acima.
  const decorridoSegundos = Math.floor((agoraMs - ultimoProcessadoMs) / 1000)
  const ausenteLimite = obterLimiteDeAusenciaDaPartida(partida)
  const segundosProcessados = Math.min(decorridoSegundos, ausenteLimite)
  const segundosLimitados = Math.max(0, decorridoSegundos - segundosProcessados)
  // Soma o saldo de uma ação incompleta; ignorá-lo faria o jogador perder progresso a cada atualização.
  const totalSegundos = ativo.segundosRestantes + segundosProcessados
  const tempoAcoes = Math.floor(totalSegundos / atividade.segundosPorAcao)
  const inventarioSala = obterEspacoParaPilhaNoInventario(partida, atividade.idDaDefinicaoDoItemProduzido)
  const acoesConcluidas = Math.min(tempoAcoes, inventarioSala)
  const bonusFerramenta = obterBonusDaFerramentaDeColeta(partida, atividade, resolverEquipamento)
  // A carta, o clima e a ferramenta acrescentam itens inteiros; os que não cabem se perdem com a bolsa cheia.
  const sobras = obterSobrasDaCarta(partida, atividade.idDaProfissao)
  const acoesComClima = atividade.seguirClima ? contarAcoesComClima(atividade.idDaProfissao, ultimoProcessadoMs, segundosProcessados, acoesConcluidas) : 0
  const centesimosDeItens = acoesConcluidas * ((atividade.bonusDaCarta?.itensPercentual ?? 0) + bonusFerramenta.itensPercentual) + acoesComClima * ITENS_A_MAIS_COM_O_CLIMA
  const itensDaCarta = acumularPercentual(1, centesimosDeItens, sobras.itens)
  const itensConcedidos = Math.min(inventarioSala, acoesConcluidas + itensDaCarta.ganho)
  // Ao atingir o limite da pilha ou dos espaços, encerra o trabalho em vez de acumular ganhos impossíveis.
  const interrompidoPorCapacidade =
    (inventarioSala === 0 && tempoAcoes > 0) ||
    (inventarioSala > 0 && itensConcedidos === inventarioSala)
  const segundosRestantes = interrompidoPorCapacidade ? 0 : totalSegundos % atividade.segundosPorAcao

  const bonusInterativo = obterBonusXpDoMinigame(partida, atividade.idDaProfissao, ativo.processadoPorUltimoEm, agora)
  const xpDaCarta = acumularPercentual(acoesConcluidas * atividade.xpDeProfissaoPorAcao, atividade.bonusDaCarta?.xpPercentual ?? 0, sobras.xp)
  const profissaoXp = acoesConcluidas * (atividade.xpDeProfissaoPorAcao + bonusFerramenta.xp + bonusInterativo) + xpDaCarta.ganho
  const atualProfissao = partida.profissoes[atividade.idDaProfissao]
  const profissaoResultado = aplicarXpDeProfissao(atualProfissao, profissaoXp)
  // Aqui só o total de XP é somado, sem recalcular o nível geral; atualizarNivelGeral faz isso antes de salvar.
  const geralXp = converterXpDeProfissaoEmXpGeral(atualProfissao, profissaoXp)

  const proximoPartida: PartidaLocal = {
    ...partida,
    atualizadoEm: agora,
    personagem: {
      ...partida.personagem,
      xp: partida.personagem.xp + geralXp,
      inventario:
        acoesConcluidas > 0
          ? adicionarInventarioItem(partida.personagem.inventario, atividade.idDaDefinicaoDoItemProduzido, itensConcedidos)
          : partida.personagem.inventario,
    },
    profissoes: {
      ...partida.profissoes,
      [atividade.idDaProfissao]: profissaoResultado.progresso,
    },
    cartas: guardarSobrasDaCarta(partida.cartas, atividade.idDaProfissao, { xp: xpDaCarta.sobra, itens: itensDaCarta.sobra }),
    ocioso: {
      ...partida.ocioso,
      atividadeSecundaria: partida.ocioso.atividadeSecundaria ?? null,
      atividadeAtiva: interrompidoPorCapacidade
        ? null
        : {
            ...ativo,
            processadoPorUltimoEm: obterInstanteProcessado(ultimoProcessadoMs, segundosProcessados, segundosLimitados, agora),
            segundosRestantes,
          },
    },
  }

  return {
    partida: proximoPartida,
    acoesConcluidas,
    itensConcedidos,
    xpDeProfissaoConcedido: profissaoXp,
    xpGeralConcedido: geralXp,
    niveisDeProfissaoGanhos: profissaoResultado.niveisGanhos,
    segundosProcessados,
    segundosLimitados,
    interrompidoPorCapacidade,
  }
}
