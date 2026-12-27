/**
 * @file Entrada pública dos catálogos de Paralaxe.
 * A versão do conteúdo identifica as definições usadas ao criar a partida, enquanto
 * a versão do esquema no domínio descreve a estrutura dos dados salvos.
 */
export const VERSAO_DO_CONTEUDO = '0.1.0-dev' as const

export * from './personagem/criacaoDePersonagem'
export * from './oficios/atividadesOciosas'
export * from './personagem/conteudoDePrestigios'
export * from './oficios/receitasDeEspolios'
export * from './oficios/receitasDeFabricacao'
export * from './personagem/equipamento'
export * from './combate/combate'
export * from './combate/caminhos'
export * from './combate/parceiros'
export * from './masmorra/cenasDeMira'
export * from './combate/licoesDeTecnica'
export * from './masmorra/conhecimentoDeDunLiath'
export * from './masmorra/conhecimentoDoMosteiro'
export { EQUIPAMENTOS_DO_MOSTEIRO } from './personagem/equipamentosDoMosteiro'
export * from './masmorra/masmorra'
export * from './masmorra/mosteiro'
export * from './oficios/oficios'
export * from './masmorra/tiposDeSala'
export * from './cidade/mercado'
export * from './oficios/jornada'
export * from './personagem/codiceEConquistas'
export * from './personagem/conquistas'
export * from './cidade/cidadeEvolutiva'
export * from './cidade/projetosDaCidade'
export * from './cidade/quadroDePedidos'

export * from './cartas/cartas'
export * from './oficios/vidaReal'
export * from './cidade/missoes'
export * from './cidade/amizades'
