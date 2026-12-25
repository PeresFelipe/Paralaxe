/**
 * @file Entrada pública do pacote de domínio.
 * Exporta regras e tipos usados pela aplicação, pelo conteúdo e pela persistência.
 * A fase e o modo explicitam que esta versão funciona com partidas locais.
 */
export const FASE_DA_VERSAO = "fase-1-local" as const
export const MODO_DA_PARTIDA = "LOCAL" as const

export type FaseDaVersao = typeof FASE_DA_VERSAO
export type ModoDaPartida = typeof MODO_DA_PARTIDA

export * from './personagem'
export * from './ocioso'
export * from './prioridadesDeOficio'
export * from './classificacaoDeDecisoes'
export * from './minigamesDeOficio'
export * from './equipamento'
export * from './fabricacao'
export * from './jornada'
export * from './combate'
export * from './grupo'
export * from './ameaca'
export * from './combateEmGrupo'
export * from './masmorra'
export * from './interacoesDaMasmorra'
export * from './eventosDaMasmorra'
export * from './incursaoAutomatica'
export * from './perfisDeDunLiath'
export * from './geracaoDeDunLiath'
export * from './progressao'
export * from './prestigio'
export * from './economia'
export * from './introducao'
export * from './animo'
export * from './vidaReal'
export * from './caminhos'
export * from './continuidade'
export * from './armazenamento'
export * from './vigiliaDaCidade'
export * from './legadoDaCidade'

export * from './cartas'
export * from './marcosDePacote'
export * from './quadroDePedidos'
export * from './sobrasDasCartas'
