/** @file O que os comandos da partida recebem de fora: a fila que salva, o horário e se há risco em curso. */
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'

/** Dependências dos comandos: fila transacional, horário e estado transitório de risco. */
export interface PortasDasAcoes {
  persistir: PersistirAlteracaoDaPartida
  agora: () => string
  estaEmRisco: () => boolean
}
