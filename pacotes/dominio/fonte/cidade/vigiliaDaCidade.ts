/**
 * @file Dados da antiga Vigília da Cidade, que saiu do jogo. As partidas antigas ainda os guardam:
 * aqui ficam só o formato e a validação. Os distritos e estágios continuam em uso pelas obras.
 */
export const IDS_DOS_DISTRITOS = [
  'praca', 'taverna', 'ferreiro', 'mercado',
  'banco', 'relicario', 'codice', 'muralhas',
] as const

export type IdDoDistrito = (typeof IDS_DOS_DISTRITOS)[number]
const NIVEL_MAXIMO_DO_DISTRITO = 4
/** Lugares que ganharam uma quinta obra, feita com o bronze de Cill Bháite. */
const COM_QUINTA_OBRA: ReadonlySet<IdDoDistrito> = new Set(['praca', 'codice', 'muralhas'])
export const obterNivelMaximoDoDistrito = (id: IdDoDistrito) => COM_QUINTA_OBRA.has(id) ? 5 : NIVEL_MAXIMO_DO_DISTRITO
export const TOTAL_DE_OBRAS = IDS_DOS_DISTRITOS.reduce((soma, id) => soma + obterNivelMaximoDoDistrito(id), 0)
const DURACAO_MINIMA_DA_VIGILIA = 10
const DURACAO_MAXIMA_DA_VIGILIA = 120
const LIMITE_DO_HISTORICO_DA_VIGILIA = 120
/** Quantidade acumulada de melhorias exigida por estágio visual (0..4). */
export const LIMIARES_DOS_ESTAGIOS = [0, 3, 8, 15, 24] as const

export interface SessaoDeVigilia {
  id: string
  nome: string
  inicioEm: string
  terminoPrevistoEm: string
  duracaoMinutos: number
}

export interface RegistroDeVigilia extends SessaoDeVigilia {
  encerradaEm: string
  resultado: 'concluida' | 'cancelada'
  brasasRecebidas: number
}

export interface EstadoDaVigilia {
  sessaoAtiva: SessaoDeVigilia | null
  saldoBrasas: number
  brasasAcumuladas: number
  sessoesConcluidas: number
  minutosDeFoco: number
  distritos: Record<IdDoDistrito, number>
  /** Últimas 120 sessões; totais agregados não são descartados. */
  historico: RegistroDeVigilia[]
}

export interface DefinicaoDoDistrito {
  id: IdDoDistrito
  nome: string
  descricao: string
}

export function criarEstadoInicialDaVigilia(): EstadoDaVigilia {
  return {
    sessaoAtiva: null,
    saldoBrasas: 0,
    brasasAcumuladas: 0,
    sessoesConcluidas: 0,
    minutosDeFoco: 0,
    distritos: Object.fromEntries(IDS_DOS_DISTRITOS.map(id => [id, 0])) as Record<IdDoDistrito, number>,
    historico: [],
  }
}

function instanteValido(iso: string): number {
  const tempo = Date.parse(iso)
  if (!Number.isFinite(tempo)) throw new Error('Horário inválido na Vigília.')
  return tempo
}

function minutosValidos(duracao: number): boolean {
  return Number.isInteger(duracao) && duracao >= DURACAO_MINIMA_DA_VIGILIA && duracao <= DURACAO_MAXIMA_DA_VIGILIA
}

/** Validação limitada aos dados da Vigília para não mascarar saves v12 quebrados. */
export function validarEstadoDaVigilia(valor: unknown): asserts valor is EstadoDaVigilia {
  if (!valor || typeof valor !== 'object') throw new Error('Save sem estado válido da Vigília.')
  const estado = valor as Partial<EstadoDaVigilia>
  for (const campo of ['saldoBrasas', 'brasasAcumuladas', 'sessoesConcluidas', 'minutosDeFoco'] as const) {
    if (!Number.isSafeInteger(estado[campo]) || estado[campo]! < 0) throw new Error(`Save inválido: ${campo}.`)
  }
  if (!estado.distritos || typeof estado.distritos !== 'object') throw new Error('Distritos inválidos no save.')
  for (const id of IDS_DOS_DISTRITOS) {
    const nivel = estado.distritos[id]
    if (!Number.isInteger(nivel) || nivel < 0 || nivel > NIVEL_MAXIMO_DO_DISTRITO) throw new Error(`Distrito inválido: ${id}.`)
  }
  if (estado.saldoBrasas! > estado.brasasAcumuladas!) throw new Error('Saldo de Brasas maior que a quantidade obtida.')
  if (!Array.isArray(estado.historico) || estado.historico.length > LIMITE_DO_HISTORICO_DA_VIGILIA) throw new Error('Histórico de Vigília inválido.')
  const idsRegistrados = new Set<string>()
  for (const registro of estado.historico) {
    if (!registro || typeof registro.id !== 'string' || !registro.id.trim() || idsRegistrados.has(registro.id)) throw new Error('Registro de Vigília duplicado ou inválido.')
    if (typeof registro.nome !== 'string' || !minutosValidos(registro.duracaoMinutos) || !['concluida', 'cancelada'].includes(registro.resultado)) throw new Error('Registro de Vigília malformado.')
    if (!Number.isSafeInteger(registro.brasasRecebidas) || registro.brasasRecebidas < 0) throw new Error('Recompensa de Vigília inválida.')
    if (registro.resultado === 'cancelada' && registro.brasasRecebidas !== 0) throw new Error('Uma sessão cancelada não pode conceder Brasas.')
    instanteValido(registro.inicioEm)
    instanteValido(registro.terminoPrevistoEm)
    instanteValido(registro.encerradaEm)
    idsRegistrados.add(registro.id)
  }
  if (estado.sessaoAtiva !== null) {
    if (!estado.sessaoAtiva || typeof estado.sessaoAtiva.id !== 'string' || !estado.sessaoAtiva.id.trim() || idsRegistrados.has(estado.sessaoAtiva.id) || typeof estado.sessaoAtiva.nome !== 'string' || !minutosValidos(estado.sessaoAtiva.duracaoMinutos)) {
      throw new Error('Sessão de Vigília inválida no save.')
    }
    instanteValido(estado.sessaoAtiva.inicioEm)
    instanteValido(estado.sessaoAtiva.terminoPrevistoEm)
  }
}
