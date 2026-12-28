/**
 * @file Contratos e números públicos da masmorra: salas, expedição, saque e dificuldades.
 */
import type { CatalogoDeConteudoDeCombate, IntervencaoDeCombate, RecursosDeCombate, ResultadoDeCombate } from '../combate/tiposDeCombate'
import type { RaridadeDoEquipamento } from '../personagem/equipamento'
import type { SaqueDaMasmorra } from './lugaresDaMasmorra'
import type { EscolhaDoEvento, IdDoEventoDaMasmorra, NivelDaAgua } from './eventosDaMasmorra'
import type { PlanoDeIncursaoAutomatica, ResumoDaIncursaoAutomatica } from './incursaoAutomatica'
import type { AchadoDaBusca, DesempenhoNaTravessia, PontoDeBusca } from './interacoesDaMasmorra'
import type { MemoriaDaPedra } from './memoriasDaPedra'
import type { PartidaLocal } from '../personagem/personagem'

export type TipoDeSalaDaMasmorra =
  | "entrada"
  | "combate"
  | 'elite'
  | "evento"
  | "tesouro"
  | "recuperacao"
  | "armadilha"
  | "secreta"
  | "chefe"

export interface DefinicaoDeSalaDaMasmorra {
  id: string
  nome: string
  tipo: TipoDeSalaDaMasmorra
  idDaDefinicaoDoInimigo?: string
  idsDasProximasSalas: readonly string[]
  /** Texto que mostra apenas indícios ambientais da rota, sem revelar o tipo de recompensa. */
  pistasDasSaidas?: Readonly<Record<string, string>>
  /** Ambientação da sala persistida no grafo. */
  descricao?: string
  /** Dano percentual não letal, aplicável apenas ao tipo armadilha. */
  fracaoDeDanoDaArmadilha?: number
  /** Requisito somente para um desvio opcional; nunca bloqueia a rota ao Chefe. */
  requisitoDeItemParaEntrar?: string
  /** Encontro narrativo no lugar da busca comum; só existe em mapas gerados. */
  idDoEvento?: IdDoEventoDaMasmorra
  /** Quem ficava aqui já foi embora: a sala não mostra ninguém. */
  desocupada?: true
  /** Só se chega aqui com a água neste nível. */
  agua?: NivelDaAgua
  /** O que a sala entrega ao ser resolvida, além do que o tipo dela já dá. */
  premio?: SaqueDaMasmorra & { trechoDoTratado?: true }
}

export const DIFICULDADES_DE_DUN_LIATH = ['facil', 'normal', 'dificil', 'impossivel'] as const

export type DificuldadeDaMasmorra = (typeof DIFICULDADES_DE_DUN_LIATH)[number]

export interface DefinicaoDeMasmorra {
  id: string
  nome: string
  dificuldade: DificuldadeDaMasmorra
  /** Gerado antes de iniciar a expedição; a definição-base continua sendo o cânone da primeira visita. */
  procedural?: boolean
  salas: readonly DefinicaoDeSalaDaMasmorra[]
  idDaSalaInicial: string
}

export interface PilhaDaExpedicao {
  idDaDefinicao: string
  quantidade: number
}

/** Saque provisório com raridade e afixos; recebe um ID de instância permanente somente na extração. */
export interface EquipamentoDaExpedicao {
  idDaDefinicao: string
  raridade: RaridadeDoEquipamento
  idsDosAfixos: string[]
}

/** Estado retomável da viagem: semente, caminho escolhido, salas resolvidas, recursos e saque em risco. */
export interface ExpedicaoNaMasmorra {
  idDaDefinicaoDaMasmorra: string
  dificuldade: DificuldadeDaMasmorra
  semente: number
  /** Ânimo gasto na entrada; melhora a chance de peça rara até o fim da viagem. */
  animoUsado?: number
  /** Snapshot imutável do grafo gerado. Saves antigos usam o catálogo fixo sem esta propriedade. */
  grafoGerado?: DefinicaoDeMasmorra | null
  idDaSalaAtual: string
  idsDasSalasVisitadas: string[]
  idsDasSalasResolvidas: string[]
  ramificacoesEscolhidas: Record<string, string>
  bolsaDaExpedicao: PilhaDaExpedicao[]
  equipamentosDaExpedicao: EquipamentoDaExpedicao[]
  recursos: RecursosDeCombate
  /** Nível deixado na última comporta de Cill Bháite; sem registro, a água está alta. */
  agua?: NivelDaAgua
  /** Fração da Vida da parceira entre as salas; sem registro, está inteira. */
  vidaDaParceira?: number
  decisaoSobreOProtetor: "morto" | "poupado" | null
  registroDeSuprimentosRecuperado: boolean
  fragmentoDoTratadoRecuperado: boolean
  extracaoSeguraDisponivel: boolean
  concluido: boolean
  iniciadoEm: string
  atualizadoEm: string
}

export interface EstadoDeProgressoDaMasmorra {
  expedicaoAtiva: ExpedicaoNaMasmorra | null
  incursaoAutomaticaAtiva?: PlanoDeIncursaoAutomatica | null
  ultimaIncursaoAutomatica?: ResumoDaIncursaoAutomatica | null
  dunLiathFacilConquistado: boolean
  /** Primeiras conclusões por dificuldade. Em saves anteriores, o Fácil é inferido da flag legada. */
  dificuldadesConcluidas?: DificuldadeDaMasmorra[]
  /** O mesmo registro, para Cill Bháite. */
  dificuldadesDoMosteiro?: DificuldadeDaMasmorra[]
  dunLiathProtetor: "morto" | "poupado" | null
  contratoAceito: boolean
  contratoConcluido: boolean
  guardaInstintivaDesbloqueada: boolean
}

export interface CatalogoDeConteudoDaMasmorra extends CatalogoDeConteudoDeCombate {
  obterDefinicaoDeMasmorra(masmorraId: string): DefinicaoDeMasmorra | null
}

export interface ResolucaoDaSalaDaMasmorra {
  partida: PartidaLocal
  resultadoDeCombate?: ResultadoDeCombate
  achado?: AchadoDaBusca
  escolha?: EscolhaDoEvento
  compartimento?: DesfechoDoCompartimento
  /** Memória da Pedra Sem Nome ouvida pela primeira vez. */
  memoria?: MemoriaDaPedra
}

/** O que o compartimento do Arquivo Selado mostrou. */
export type DesfechoDoCompartimento = 'selo' | 'vazio' | 'sem-fragmento' | 'dificuldade' | 'ja-possui'

/** O que o jogador fez na sala. Sem ação alguma, valem o combate automático e as consequências integrais. */
export interface AcoesDoJogadorNaSala {
  intervencoes?: readonly IntervencaoDeCombate[]
  travessia?: DesempenhoNaTravessia
  pontoVasculhado?: PontoDeBusca
  idDaEscolha?: string
}

export const ID_DO_SELO_DE_DUN_LIATH = 'reliquia.selo-de-dun-liath'

/** Uma em quatro visitas válidas ao compartimento. */
export const CHANCE_DO_SELO = 0.25

/** Paga uma vez, ao sair com o Registro de Suprimentos depois de vencer o chefe. */
export const RECOMPENSA_DO_CONTRATO = { moedas: 150, xp: 150 } as const

/** Fatia do sorteio reservada às peças melhores. O Fácil mantém só as chances de cada sala. */
export const CHANCES_POR_DIFICULDADE: Record<DificuldadeDaMasmorra, { raro: number; epico: number; lendario: number }> = {
  facil: { raro: 0, epico: 0, lendario: 0 },
  normal: { raro: 0.08, epico: 0.02, lendario: 0 },
  dificil: { raro: 0.15, epico: 0.06, lendario: 0.01 },
  impossivel: { raro: 0.25, epico: 0.15, lendario: 0.04 },
}
