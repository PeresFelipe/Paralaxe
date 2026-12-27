/**
 * @file Contratos do combate: técnicas, inimigos, preferências, registro e resultado.
 */
import type { DefinicaoDeCarta } from '../cartas/cartas'
import type { DefinicaoDeEquipamento, GrauDeEscalonamento, TipoDeDano } from '../personagem/equipamento'
import type { AtributosDoPersonagem, PilhaDoInventario } from '../personagem/personagem'

export type EstiloDeCombate = "agressivo" | "defensivo" | "misto"

export type RecursoDeCombate = 'mana' | "folego"

export type RecursoDoLimiarDeCombate = "vida" | 'mana' | "folego"

export type PerfilDeHabilidade = "agressivo" | "defensivo"

export type IdDoEfeitoDeCombate = "veneno" | "sangramento" | "atordoamento" | "queimadura" | "congelamento"

export type NivelDeResistencia = "fraco" | 'normal' | "resistente" | "muito-resistente" | "imune"

export interface DefinicaoDeHabilidadeDeCombate {
  id: string
  nome: string
  perfil: PerfilDeHabilidade
  segundosDeRecarga: number
  recurso?: RecursoDeCombate
  custoDeRecurso?: number
  acionarAoAvisoDeAtaque?: boolean
  dano?: {
    tipo: "arma-multiplicador" | "base-escalonamento"
    multiplicador?: number
    poderBase?: number
    tipoDeDano: TipoDeDano
    escalonamento?: Partial<Record<keyof AtributosDoPersonagem, GrauDeEscalonamento>>
    bonusDePrecisaoEmPontosPercentuais?: number
    bonusDeCriticoEmPontosPercentuais?: number
  }
  curar?: {
    poderBase: number
    escalonamento: Partial<Record<keyof AtributosDoPersonagem, GrauDeEscalonamento>>
  }
  restaurar?: {
    vida?: number
    mana?: number
    folego?: number
  }
  melhoriaDeEvasao?: {
    bonus: number
    duracaoEmSegundos: number
  }
  melhoriaDeReducaoDeDano?: {
    multiplicador: number
    duracaoEmSegundos: number
    consumirAoAcertarDiretamente?: boolean
  }
  podeInterromper?: boolean
  /** O que a técnica acumula no inimigo quando acerta. */
  aplicacoesDeEfeito?: readonly DefinicaoDeAplicacaoDeEfeito[]
  /** Quando usar uma técnica defensiva, se o jogador não escolheu outra coisa; sem ela, vale o limite de Vida do estilo. */
  condicaoPadrao?: CondicaoDefensiva
}

/** "Mana em 40% ou menos". Avaliada na hora da ação (GDD §18). */
export interface CondicaoDefensiva {
  recurso: RecursoDoLimiarDeCombate
  porcentagem: number
}

export interface DefinicaoDeAplicacaoDeEfeito {
  situacao: IdDoEfeitoDeCombate
  acumulo: number
}

export interface DefinicaoDeHabilidadeDoInimigo {
  id: string
  nome: string
  segundosDeRecarga: number
  atrasoInicialEmSegundos?: number
  multiplicadorDeDano?: number
  tipoDeDano?: TipoDeDano
  segundosDeAvisoDeAtaque?: number
  interrompivel?: boolean
  /** Ignora a tabela de Ameaça apenas neste ataque de Grupo. */
  ignorarAmeaca?: boolean
  /** A habilidade só entra na rotação quando a Vida do inimigo cai a esta fração. */
  ativarQuandoVidaAte?: number
  aplicacoesDeEfeito?: readonly DefinicaoDeAplicacaoDeEfeito[]
  multiplicadorDoProximoIntervalo?: number
  multiplicadorDoDanoRecebidoPeloProprio?: number
  duracaoDoEfeitoProprioEmSegundos?: number
  vulnerabilidadeApos?: {
    multiplicadorDoDanoRecebido: number
    duracaoEmSegundos: number
  }
}

export interface DefinicaoDeInimigo {
  id: string
  nome: string
  nivelDeCombate: number
  vidaMaxima: number
  defesa: number
  evasao: number
  precisao: number
  poder: number
  intervaloDeAcaoEmSegundos: number
  tipoDeDanoBasico: TipoDeDano
  habilidades: readonly DefinicaoDeHabilidadeDoInimigo[]
  resistenciasADano?: Partial<Record<TipoDeDano, NivelDeResistencia>>
  resistenciasAEfeitos?: Partial<Record<IdDoEfeitoDeCombate, NivelDeResistencia>>
  ehChefe?: boolean
  recompensaDeXp: number
}

export interface DefinicaoDeConsumivelDeCombate {
  id: string
  nome: string
  restaurar: { vida?: number; mana?: number; folego?: number }
}

export interface CatalogoDeEquipamentosDeCombate {
  obterDefinicaoDeEquipamento(idDaDefinicao: string): DefinicaoDeEquipamento | null
  /** Sem ela, a carta de luta não entra na conta. */
  obterDefinicaoDeCarta?(idDaCarta: string): DefinicaoDeCarta | null
}

/** Contrato mínimo para consultar conteúdo; o domínio não importa os dados concretos do pacote de conteúdo. */
export interface CatalogoDeConteudoDeCombate extends CatalogoDeEquipamentosDeCombate {
  obterDefinicaoDeHabilidade(habilidadeId: string): DefinicaoDeHabilidadeDeCombate | null
  obterDefinicaoDeInimigo(inimigoId: string): DefinicaoDeInimigo | null
  obterDefinicaoDeConsumivel?(idDaDefinicao: string): DefinicaoDeConsumivelDeCombate | null
  obterDefinicaoDeParceiro?(idDoParceiro: string): DefinicaoDeParceiro | null
}

/** Parceiros não têm nível nem equipamento: seus números são frações dos do herói (GDD §21). */
export interface DefinicaoDeParceiro {
  id: string
  nome: string
  fracaoDeVida: number
  /** Dano por segundo, comparado ao golpe comum do herói. */
  fracaoDeDano: number
  tipoDeDano: TipoDeDano
  intervaloDeAcaoEmSegundos: number
  tecnica: { nome: string; segundosDeRecarga: number; multiplicadorDeDano: number }
  /** Quanto cada ponto de dano dela irrita o inimigo, comparado ao do herói. */
  fatorDeAmeaca: number
  bonusDeCriticoParaGrupo: number
}

export interface ParceiroNaLuta { definicao: DefinicaoDeParceiro; fracaoDeVida: number }

export interface EspacoDeConsumivelDeCombate {
  idDaDefinicao: string | null
  recursoDeUsoAutomatico: RecursoDoLimiarDeCombate | null
  porcentagemDoLimiarDeUsoAutomatico: number | null
}

export interface PreferenciasDeCombate {
  estilo: EstiloDeCombate
  porcentagemDoLimiarDeVidaDefensiva: number
  espacosDeConsumiveis: [EspacoDeConsumivelDeCombate, EspacoDeConsumivelDeCombate]
  /** Por técnica; ausente nas partidas em que o jogador nunca mudou nenhuma. */
  condicoesDefensivas?: Record<string, CondicaoDefensiva>
}

/** Recursos atuais e máximos. Podem atravessar salas de uma expedição sem cura automática. */
export interface RecursosDeCombate {
  vida: number
  vidaMaxima: number
  mana: number
  manaMaxima: number
  folego: number
  folegoMaximo: number
}

export interface EntradaDoRegistroDeCombate {
  instanteEmSegundos: number
  agente: "jogador" | "parceira" | "inimigo" | 'system'
  tipo:
    | "basico"
    | "habilidade"
    | "consumivel"
    | "avisoDeAtaque"
    | "interromper"
    | "situacao"
    | "postura"
    | "resultado"
    | "guarda"
  mensagem: string
  /** Dano aplicado por esta entrada, para a apresentação dos golpes. */
  dano?: number
  critico?: boolean
  /** Quem sofreu, quando não foi o herói. */
  alvo?: 'inimigo' | 'parceira'
  /** Fotografia dos recursos logo após o acontecimento; a tela não recalcula a luta. */
  estado?: { vida: number; mana: number; folego: number; vidaDoInimigo: number; vidaDaParceira?: number; foco?: AlvoDoInimigo }
}

/** Quem o inimigo pretende atacar agora, segundo a Ameaça (GDD §21). */
export type AlvoDoInimigo = 'jogador' | 'parceira'

/** Decisão tomada durante a luta. Entra no relógio da simulação e nunca concede uma ação extra. */
export interface IntervencaoDeCombate {
  instanteEmSegundos: number
  tipo: 'guarda' | 'consumivel'
  /** Espaço do consumível; sem uso na guarda. */
  espaco?: 0 | 1
}

/** Guarda ativa: gasta Fôlego, atrasa a próxima ação e reduz o próximo golpe direto recebido na janela. */
export const GUARDA_ATIVA = {
  duracaoEmSegundos: 1.2,
  janelaPerfeitaEmSegundos: 0.4,
  recargaEmSegundos: 4,
  fracaoDeFolego: 0.08,
  atrasoDaAcaoEmSegundos: 0.6,
  multiplicadorDeDano: 0.5,
  multiplicadorPerfeito: 0.15,
  vulnerabilidadeDoInimigo: { multiplicador: 1.25, duracaoEmSegundos: 2 },
} as const

/** Resultado transitório completo: inclui registro para apresentação e consumos a debitar da partida. */
export interface ResultadoDeCombate {
  desfecho: "vitoria" | "derrota" | "tempoEsgotado"
  duracaoEmSegundos: number
  jogador: RecursosDeCombate
  vidaDoInimigo: number
  xpConcedido: number
  itensConsumidos: PilhaDoInventario[]
  registro: EntradaDoRegistroDeCombate[]
  /** Só nas lutas em dupla. */
  parceira?: { vida: number; vidaMaxima: number }
  /** Vida que o herói perdeu aos poucos, sem uma linha no registro a cada instante. */
  danoAosPoucos?: { veneno: number; queimadura: number }
  semente: number
}

export interface ResumoDeCombate {
  idDaDefinicaoDoInimigo: string
  desfecho: ResultadoDeCombate["desfecho"]
  duracaoEmSegundos: number
  semente: number
  concluidoEm: string
}

/** Parte persistida: preferências e resumo da última luta, sem armazenar todo o registro da simulação. */
export interface EstadoDeCombate {
  preferencias: PreferenciasDeCombate
  ultimaExpedicao: ResumoDeCombate | null
  loboDerrotado: boolean
  /** Vitórias por criatura; ausente nas partidas anteriores aos caminhos. */
  vitoriasPorInimigo?: Record<string, number>
}
