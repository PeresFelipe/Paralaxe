/** @file O mínimo do Cloudflare que o servidor usa, sem trazer a biblioteca de tipos inteira. */
export interface Armazenamento {
  get<T>(chave: string): Promise<T | undefined>
  put(chave: string, valor: unknown): Promise<void>
  list<T>(opcoes: { prefix: string }): Promise<Map<string, T>>
  delete(chave: string): Promise<boolean>
  deleteAll(): Promise<void>
  getAlarm(): Promise<number | null>
  setAlarm(quando: number): Promise<void>
}
export interface EstadoDoObjeto { storage: Armazenamento }
export interface IdDaConta { toString(): string }
export interface EspacoDeContas {
  idFromName(nome: string): IdDaConta
  /** Lança erro quando o texto não é um ID emitido por este espaço. */
  idFromString(id: string): IdDaConta
  get(id: IdDaConta): { fetch(pedido: Request): Promise<Response> }
}
export interface Ambiente {
  CONTAS: EspacoDeContas
  /** Um armazenamento só, com os totais de uso do jogo. */
  MEDICOES: EspacoDeContas
  /** Segredo do painel: e-mails com acesso ao modo de testes, separados por vírgula. */
  EMAILS_DO_MODO_DE_TESTES?: string
}
