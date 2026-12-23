/** @file Contratos que ficam entre a aplicação e seus adaptadores. */
import type { PartidaLocal } from '@paralaxe/dominio'

export const DIRECAO_DA_INTERFACE = "web-prioritaria-2d-centrada-na-interface" as const

/** Porta de armazenamento usada pelos casos de aplicação, sem acoplamento a IndexedDB. */
export interface RepositorioDePartidasLocais {
  /** Entrega as partidas legíveis; falha somente quando nenhuma pode ser lida. */
  listar(): Promise<PartidaLocal[]>
  /** Quantos registros a última listagem não conseguiu ler. Eles continuam no armazenamento. */
  quantidadeIlegivel?(): number
  obter(idDaPartida: string): Promise<PartidaLocal | null>
  salvar(partida: PartidaLocal): Promise<void>
  salvarVarias?(partidas: readonly PartidaLocal[]): Promise<void>
}
export type { CredenciaisDeEntrada, CadastroDeConta, ContaAutenticada, ProvedorDeAutenticacao } from './autenticacao'
