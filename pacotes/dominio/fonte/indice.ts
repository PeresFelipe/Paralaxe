/**
 * @file Entrada pública do pacote de domínio.
 * Exporta regras e tipos usados pela aplicação, pelo conteúdo e pela persistência.
 * A fase e o modo explicitam que esta versão funciona com partidas locais.
 */
export const FASE_DA_VERSAO = "fase-1-local" as const
export const MODO_DA_PARTIDA = "LOCAL" as const


export * from './personagem/personagem'
export * from './oficios/ocioso'
export * from './oficios/prioridadesDeOficio'
export * from './masmorra/classificacaoDeDecisoes'
export * from './oficios/minigamesDeOficio'
export * from './personagem/equipamento'
export * from './oficios/fabricacao'
export * from './oficios/jornada'
export * from './combate/tiposDeCombate'
export * from './combate/preferenciasDeCombate'
export { derivarEstatisticasDeCombateDoJogador, obterDanoBaseDoGolpe } from './combate/estatisticasDeCombate'
export * from './combate/combate'
export * from './combate/grupo'
export * from './combate/ameaca'
export * from './combate/combateEmGrupo'
export * from './masmorra/tiposDaMasmorra'
export * from './masmorra/masmorra'
export { encerrarExpedicaoComDerrota, extrairExpedicaoDaMasmorra } from './masmorra/retornoDaMasmorra'
export * from './masmorra/interacoesDaMasmorra'
export * from './masmorra/eventosDaMasmorra'
export * from './masmorra/memoriasDaPedra'
export * from './masmorra/incursaoAutomatica'
export * from './masmorra/perfisDeDunLiath'
export * from './masmorra/geracaoDeDunLiath'
export * from './personagem/progressao'
export * from './personagem/prestigio'
export * from './cidade/economia'
export * from './personagem/introducao'
export * from './oficios/animo'
export * from './oficios/vidaReal'
export * from './combate/caminhos'
export * from './oficios/continuidade'
export * from './cidade/armazenamento'
export * from './cidade/vigiliaDaCidade'
export * from './cidade/legadoDaCidade'

export * from './cartas/cartas'
export * from './cartas/marcosDePacote'
export * from './cidade/quadroDePedidos'
export * from './cidade/amizades'
export * from './mundo/clima'
export * from './cartas/sobrasDasCartas'
export * from './cidade/missoes'
