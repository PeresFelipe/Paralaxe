import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'

/** Dependências dos comandos: fila transacional, horário e estado transitório de risco. */
export interface PortasDasAcoes {
  persistir: PersistirAlteracaoDaPartida
  agora: () => string
  estaEmRisco: () => boolean
}
