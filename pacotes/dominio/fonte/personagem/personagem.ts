/**
 * @file Modelo da partida local e criação do personagem.
 * Reúne o estado persistível dos sistemas; recebe horário, identificadores e conteúdo
 * do chamador, sem acessar React, relógio global ou armazenamento do navegador.
 */
import type { EstadoDasAmizades } from '../cidade/amizades'
import type { EstadoDoAnimo } from '../oficios/animo'
import type { EstadoDaVidaReal } from '../oficios/vidaReal'
import type { EstadoDosPedidos } from '../cidade/quadroDePedidos'
import type { EstadoDasMissoes } from '../cidade/missoes'
import { criarEspacosPadraoDeConsumiveis } from '../combate/preferenciasDeCombate'
import type { EstadoDeCombate } from '../combate/tiposDeCombate'
import { criarEstadoInicialDoGrupo, type EstadoDoGrupo } from '../combate/grupo'
import { type EstadoDeFabricacao } from '../oficios/fabricacao'
import type { EstadoDeProgressoDaMasmorra } from '../masmorra/tiposDaMasmorra'
import {
  criarEstadoDosEquipamentosIniciais,
  type IdsDosItensEquipados,
  type InstanciaDeEquipamento,
  type EspacoDeEquipamento,
  type ConjuntoDeEquipamentosIniciais,
} from './equipamento'
import { criarProgressoInicialDasProfissoes, type EstadoOcioso, type ProgressoDeProfissaoPorId } from '../oficios/ocioso'
import { criarJornadaInicial, type EstadoDaJornada } from '../oficios/jornada'
import { criarEstadoInicialDaVigilia, type EstadoDaVigilia } from '../cidade/vigiliaDaCidade'
import { criarLegadoInicial, type EstadoDoLegado } from '../cidade/legadoDaCidade'
import { criarEstadoInicialDosMinigames, type EstadoDosMinigamesDeOficio } from '../oficios/minigamesDeOficio'
import { criarEstadoInicialDeCartas, type EstadoDeCartas } from '../cartas/cartas'

/** Ordem comum à criação, distribuição de pontos e validação dos sete atributos. */
export const CHAVES_DOS_ATRIBUTOS = [
  "vitalidade",
  "mente",
  'vigor',
  "forca",
  "destreza",
  "inteligencia",
  "fe",
] as const

export type ChaveDeAtributo = (typeof CHAVES_DOS_ATRIBUTOS)[number]

export interface AtributosDoPersonagem {
  vitalidade: number
  mente: number
  vigor: number
  forca: number
  destreza: number
  inteligencia: number
  fe: number
}

export interface EstadoDePrestigioDoPersonagem {
  nivel: number
  pontos: number
  idsDosNosDesbloqueados: string[]
}

/** Coleção e marcos concluídos são IDs estáveis; os nomes vêm dos catálogos de conteúdo. */
export interface EstadoDoCodice { idsDescobertos: string[] }
export interface EstadoDosDesafios {
  idsConcluidos: string[]
  /** Desafios cujas moedas já foram pagas. Ausente em partidas anteriores ao prêmio. */
  idsPremiados?: string[]
}

/** Cria o progresso permanente ainda sem níveis, pontos ou nós comprados. */
export function criarPrestigioInicialDoPersonagem(): EstadoDePrestigioDoPersonagem {
  return {
    nivel: 0,
    pontos: 0,
    idsDosNosDesbloqueados: [],
  }
}

export type IdDaClasseDoPersonagem =
  | "guerreiro"
  | "mago"
  | "cacador"
  | "acolito"
  | "ladino"
  | "errante"

export type IdDoPresente =
  | "enferrujada-chave"
  | "moeda-bolsaDeMoedas"
  | "carmesim-frasco"
  | "viajante-anel"
  | "semNome-pedra"
  | "sobrevivencia-estojo"
  | "nenhum"

/** Dados de catálogo: a classe define o começo da partida, não uma cópia do personagem atual. */
export interface DefinicaoDeClasseDoPersonagem {
  id: IdDaClasseDoPersonagem
  nome: string
  resumo: string
  atributos: AtributosDoPersonagem
  equipamentosIniciais: ConjuntoDeEquipamentosIniciais
  idDaHabilidadeInicial: string
}

/** Distingue moedas, pilhas e equipamentos para aplicar cada presente sem misturar suas regras. */
export type ConcessaoInicial =
  | {
      tipo: "ouro"
      quantidadeTotal: number
    }
  | {
      tipo: 'item'
      idDaDefinicao: string
      quantidade: number
    }
  | {
      tipo: "equipamento"
      idDaDefinicao: string
      espacoParaEquipar?: EspacoDeEquipamento
    }

export interface DefinicaoDePresente {
  id: IdDoPresente
  nome: string
  resumo: string
  concessoes: readonly ConcessaoInicial[]
}

export interface PilhaDoInventario {
  idDaDefinicao: string
  quantidade: number
}

export interface EstadoDoBanco {
  inventario: PilhaDoInventario[]
  itensDeEquipamento: InstanciaDeEquipamento[]
}

/** Quantas ampliações de cada lugar já foram compradas; o tamanho de cada uma fica em armazenamento.ts. */
export interface AmpliacoesDeEspaco {
  bolsa: number
  banco: number
}

/** Estado individual: equipamento guarda IDs de instâncias; itensDeEquipamento guarda os objetos correspondentes. */
export interface EstadoDoPersonagem {
  nome: string
  idDaClasse: IdDaClasseDoPersonagem
  idDoPresente: IdDoPresente
  nivel: number
  xp: number
  pontosDeAtributoDisponiveis: number
  atributos: AtributosDoPersonagem
  ouro: number
  inventario: PilhaDoInventario[]
  banco: EstadoDoBanco
  /** Ampliações compradas (GDD §37). Ausente em partidas que nunca compraram. */
  ampliacoes?: AmpliacoesDeEspaco
  /** Itens que o Mercado não pode comprar: ID da instância de uma peça ou da definição de uma pilha. */
  idsTravados?: string[]
  equipamento: IdsDosItensEquipados
  itensDeEquipamento: InstanciaDeEquipamento[]
  proximaSequenciaDeEquipamento: number
  idsDasHabilidadesConhecidas: string[]
  espacosDeHabilidadesAtivas: [string | null, string | null, string | null, string | null]
  idDaLocalizacaoAtual: string
  prestigio: EstadoDePrestigioDoPersonagem
}

/** Versão estrutural usada pelas migrações. Traduzir nomes internos não exige mudar o formato persistido. */
export const VERSAO_DO_ESQUEMA_DA_PARTIDA = 19 as const

/** Agregado salvo como uma unidade: personagem, trabalhos, combate, expedição e metas da jornada. */
export interface PartidaLocal {
  idDaPartida: string
  modoDaPartida: "LOCAL"
  /** Cópia de teste separada; ausente em partidas normais e saves anteriores. */
  depuracao?: { idDaPartidaOriginal: string }
  versaoDoEsquemaDaPartida: typeof VERSAO_DO_ESQUEMA_DA_PARTIDA
  versaoDoConteudo: string
  criadoEm: string
  atualizadoEm: string
  segundosDeJogo: number
  personagem: EstadoDoPersonagem
  profissoes: ProgressoDeProfissaoPorId
  ocioso: EstadoOcioso
  fabricacao: EstadoDeFabricacao
  /** Campo opcional para saves v16 existentes; inicializado na próxima gravação interativa. */
  minigames?: EstadoDosMinigamesDeOficio
  combate: EstadoDeCombate
  masmorra: EstadoDeProgressoDaMasmorra
  grupo: EstadoDoGrupo
  jornada: EstadoDaJornada
  codice: EstadoDoCodice
  desafios: EstadoDosDesafios
  cartas: EstadoDeCartas
  vigilia: EstadoDaVigilia // Arquivo histórico da versão 12; não atua no gameplay atual.
  legado: EstadoDoLegado
  /** Ausente até o Quadro de Pedidos abrir pela primeira vez. */
  pedidos?: EstadoDosPedidos
  /** Ausente até o quadro abrir pela primeira vez depois da versão 0.27. */
  amizades?: EstadoDasAmizades
  /** Ausente até a primeira conversa com um morador. */
  missoes?: EstadoDasMissoes
  /** Ausente até o primeiro trabalho contado. */
  animo?: EstadoDoAnimo
  /** Quanto do limite diário da Vida Real já foi usado. Nunca o que a pessoa fez. */
  vidaReal?: EstadoDaVidaReal
}

export interface ParametrosDeCriacaoDaPartidaLocal {
  idDaPartida: string
  criadoEm: string
  versaoDoConteudo: string
  nomeDoPersonagem: string
  classeDoPersonagem: DefinicaoDeClasseDoPersonagem
  presente: DefinicaoDePresente
}

function atributoTotal(atributos: AtributosDoPersonagem) {
  return CHAVES_DOS_ATRIBUTOS.reduce((total, chave) => total + atributos[chave], 0)
}

/** Recusa atributos fracionários ou negativos e exige o orçamento inicial de 35 pontos. */
function validarPersonagemClasse(definicao: DefinicaoDeClasseDoPersonagem) {
  for (const chave of CHAVES_DOS_ATRIBUTOS) {
    const valor = definicao.atributos[chave]

    if (!Number.isInteger(valor) || valor < 0) {
      throw new Error(`Atributo inicial inválido em ${definicao.id}: ${chave}.`)
    }
  }

  if (atributoTotal(definicao.atributos) !== 35) {
    throw new Error(`A classe ${definicao.id} precisa iniciar com exatamente 35 pontos.`)
  }
}

/** Agrupa itens iguais em pilhas e separa equipamentos para receberem IDs únicos na criação. */
function versaoPresenteEstado(presente: DefinicaoDePresente) {
  const inventarioPorDefinicao = new Map<string, number>()
  const equipamentosConcedidos: Array<{ idDaDefinicao: string; espacoParaEquipar?: EspacoDeEquipamento }> = []
  let ouro = 0

  for (const conceder of presente.concessoes) {
    if (conceder.tipo === "ouro") {
      if (!Number.isInteger(conceder.quantidadeTotal) || conceder.quantidadeTotal < 0) {
        throw new Error(`Quantidade de moedas inválida no presente ${presente.id}.`)
      }
      ouro += conceder.quantidadeTotal
      continue
    }

    if (conceder.tipo === "equipamento") {
      if (!conceder.idDaDefinicao.trim()) {
        throw new Error(`Equipamento inválido no presente ${presente.id}.`)
      }
      equipamentosConcedidos.push(conceder.espacoParaEquipar ? { idDaDefinicao: conceder.idDaDefinicao, espacoParaEquipar: conceder.espacoParaEquipar } : { idDaDefinicao: conceder.idDaDefinicao })
      continue
    }

    if (!Number.isInteger(conceder.quantidade) || conceder.quantidade <= 0) {
      throw new Error(`Quantidade de item inválida no presente ${presente.id}.`)
    }

    const atualQuantidade = inventarioPorDefinicao.get(conceder.idDaDefinicao) ?? 0
    inventarioPorDefinicao.set(conceder.idDaDefinicao, atualQuantidade + conceder.quantidade)
  }

  const inventario = [...inventarioPorDefinicao.entries()].map(([idDaDefinicao, quantidade]) => ({
    idDaDefinicao,
    quantidade,
  }))

  return { ouro, inventario, equipamentosConcedidos }
}

export const LIMITE_DO_NOME_DO_PERSONAGEM = 40

/** Só o nome muda. `atualizadoEm` marca a última vez que o personagem foi jogado e conta o tempo fora: renomear não mexe nele. */
export function renomearPersonagem(partida: PartidaLocal, nome: string): PartidaLocal {
  const novo = nome.trim()
  if (!novo) throw new Error('O personagem precisa possuir um nome.')
  if (novo.length > LIMITE_DO_NOME_DO_PERSONAGEM) throw new Error(`O nome pode ter até ${LIMITE_DO_NOME_DO_PERSONAGEM} letras.`)
  return { ...partida, personagem: { ...partida.personagem, nome: novo } }
}

/**
 * Valida as escolhas e constrói todos os estados iniciais.
 * Copia os atributos do catálogo e devolve uma partida nova; a gravação é responsabilidade da aplicação.
 */
export function criarPartidaLocal(entradaDeDados: ParametrosDeCriacaoDaPartidaLocal): PartidaLocal {
  const nomeDoPersonagem = entradaDeDados.nomeDoPersonagem.trim()

  if (!entradaDeDados.idDaPartida.trim()) throw new Error("A partida precisa possuir um identificador.")
  if (!entradaDeDados.versaoDoConteudo.trim()) throw new Error("A partida precisa registrar a versão do conteúdo.")
  if (!nomeDoPersonagem) throw new Error('O personagem precisa possuir um nome.')

  validarPersonagemClasse(entradaDeDados.classeDoPersonagem)

  const presenteEstado = versaoPresenteEstado(entradaDeDados.presente)
  const idDaHabilidadeInicial = entradaDeDados.classeDoPersonagem.idDaHabilidadeInicial
  const equipamentosIniciais = criarEstadoDosEquipamentosIniciais(entradaDeDados.classeDoPersonagem.equipamentosIniciais)
  // A sequência começa após os equipamentos da classe para não repetir IDs do tipo eq-N.
  const presenteEquipamentoItens: InstanciaDeEquipamento[] = presenteEstado.equipamentosConcedidos.map((conceder, indice) => ({
    idDaInstancia: `eq-${equipamentosIniciais.proximaSequenciaDeEquipamento + indice}`,
    idDaDefinicao: conceder.idDaDefinicao,
    nivelDeReforco: 0,
  }))
  const equipado = { ...equipamentosIniciais.equipado }
  // Um presente só ocupa um espaço vazio; a escolha da classe mantém prioridade no equipamento inicial.
  presenteEstado.equipamentosConcedidos.forEach((conceder, indice) => {
    const instancia = presenteEquipamentoItens[indice]
    if (conceder.espacoParaEquipar && instancia && !equipado[conceder.espacoParaEquipar]) {
      equipado[conceder.espacoParaEquipar] = instancia.idDaInstancia
    }
  })

  return {
    idDaPartida: entradaDeDados.idDaPartida,
    modoDaPartida: "LOCAL",
    versaoDoEsquemaDaPartida: VERSAO_DO_ESQUEMA_DA_PARTIDA,
    versaoDoConteudo: entradaDeDados.versaoDoConteudo,
    criadoEm: entradaDeDados.criadoEm,
    atualizadoEm: entradaDeDados.criadoEm,
    segundosDeJogo: 0,
    personagem: {
      nome: nomeDoPersonagem,
      idDaClasse: entradaDeDados.classeDoPersonagem.id,
      idDoPresente: entradaDeDados.presente.id,
      nivel: 1,
      xp: 0,
      pontosDeAtributoDisponiveis: 0,
      atributos: { ...entradaDeDados.classeDoPersonagem.atributos },
      ouro: presenteEstado.ouro,
      inventario: presenteEstado.inventario,
      banco: { inventario: [], itensDeEquipamento: [] },
      equipamento: equipado,
      itensDeEquipamento: [...equipamentosIniciais.itensDeEquipamento, ...presenteEquipamentoItens],
      proximaSequenciaDeEquipamento: equipamentosIniciais.proximaSequenciaDeEquipamento + presenteEquipamentoItens.length,
      idsDasHabilidadesConhecidas: [idDaHabilidadeInicial],
      espacosDeHabilidadesAtivas: [idDaHabilidadeInicial, null, null, null],
      idDaLocalizacaoAtual: "cidade-livre.taverna",
      prestigio: criarPrestigioInicialDoPersonagem(),
    },
    profissoes: criarProgressoInicialDasProfissoes(),
    ocioso: { atividadeAtiva: null, atividadeSecundaria: null, atividadeTerciaria: null, prioridade: 'equilibrado' },
    fabricacao: { receitaAtiva: null, receitaSecundaria: null, receitaTerciaria: null, prioridade: 'equilibrado' },
    minigames: criarEstadoInicialDosMinigames(),
    jornada: criarJornadaInicial(),
    codice: { idsDescobertos: [`classe.${entradaDeDados.classeDoPersonagem.id}`] },
    desafios: { idsConcluidos: [] },
    cartas: criarEstadoInicialDeCartas(),
    vigilia: criarEstadoInicialDaVigilia(),
    legado: criarLegadoInicial(),
    combate: {
      preferencias: {
        estilo: "misto",
        porcentagemDoLimiarDeVidaDefensiva: 60,
        espacosDeConsumiveis: criarEspacosPadraoDeConsumiveis(),
      },
      ultimaExpedicao: null,
      loboDerrotado: false,
    },
    grupo: criarEstadoInicialDoGrupo(),
    masmorra: {
      expedicaoAtiva: null,
      incursaoAutomaticaAtiva: null,
      ultimaIncursaoAutomatica: null,
      dunLiathFacilConquistado: false,
      dunLiathProtetor: null,
      contratoConcluido: false,
      guardaInstintivaDesbloqueada: false,
      contratoAceito: false,
    },
  }
}
