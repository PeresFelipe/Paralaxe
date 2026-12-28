/**
 * @file Lugares do mapa da Cidade Livre: posição no desenho, câmera e dados mostrados no cartão.
 * Todos os números vêm da partida; o mapa não cria recursos, bônus ou estados próprios.
 */
import { PREMIO_DA_OBRA } from '@paralaxe/conteudo'
import { obterNivelMaximoDoDistrito, type IdDaProfissao, type IdDoDistrito, type PartidaLocal } from '@paralaxe/dominio'
import { obterProgressoDoTrabalho } from '@/funcionalidades/atividades/visualizacaoDoTrabalho'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import type { TelaDaCidade } from '@/compartilhado/navegacao/tiposDeNavegacao'

/** Cada bloco do terreno tem 16 pixels de arte e ocupa 30 unidades do desenho. */
export const BLOCO = 30
export const LARGURA_DO_MAPA = 1200
export const ALTURA_DO_MAPA = 900

export type IdDoLugar = 'praca' | 'taverna' | 'mercado' | 'ferreiro' | 'banco' | 'relicario' | 'portoes'
  | 'mineracao' | 'lenhador' | 'pesca' | 'herbologia'
export type DestinoDoLugar =
  | { tipo: 'cidade'; tela: TelaDaCidade }
  | { tipo: 'oficio'; profissao: IdDaProfissao }
  | { tipo: 'aventura' }

export type LugarDoMapa = {
  id: IdDoLugar; nome: string; icone: NomeDoIconeDoJogo; resumo: string; acao: string
  area: { x: number; y: number; largura: number; altura: number }
  destino: DestinoDoLugar; distrito?: IdDoDistrito
}

export const LUGARES_DO_MAPA: readonly LugarDoMapa[] = [
  { id: 'praca', nome: 'Praça', icone: 'torre', resumo: 'O coração da Cidade Livre, reerguido obra a obra.', acao: 'Ver obras', area: { x: 510, y: 360, largura: 180, altura: 180 }, destino: { tipo: 'cidade', tela: 'reconstrucao' }, distrito: 'praca' },
  { id: 'taverna', nome: 'Taverna', icone: 'caneca', resumo: 'Contratos e conversas ao redor do fogo de Brann.', acao: 'Entrar na Taverna', area: { x: 645, y: 195, largura: 180, altura: 162 }, destino: { tipo: 'cidade', tela: 'taverna' }, distrito: 'taverna' },
  { id: 'mercado', nome: 'Mercado', icone: 'barraca', resumo: 'Barracas, moedas e ofertas de passagem.', acao: 'Visitar o Mercado', area: { x: 345, y: 534, largura: 210, altura: 156 }, destino: { tipo: 'cidade', tela: 'mercado' }, distrito: 'mercado' },
  { id: 'ferreiro', nome: 'Ferreiro', icone: 'ferreiro', resumo: 'A bigorna e a fornalha onde você forja equipamentos.', acao: 'Ir para a Forja', area: { x: 375, y: 42, largura: 180, altura: 144 }, destino: { tipo: 'oficio', profissao: 'forja' }, distrito: 'ferreiro' },
  { id: 'banco', nome: 'Banco', icone: 'bau', resumo: 'Armazenamento seguro para o que não cabe na bolsa.', acao: 'Abrir o Banco', area: { x: 375, y: 195, largura: 180, altura: 165 }, destino: { tipo: 'cidade', tela: 'banco' }, distrito: 'banco' },
  { id: 'relicario', nome: 'Relicário', icone: 'sacrario', resumo: 'O Códice guarda aqui tudo o que você já descobriu.', acao: 'Abrir o Códice', area: { x: 645, y: 15, largura: 180, altura: 150 }, destino: { tipo: 'cidade', tela: 'codice' }, distrito: 'relicario' },
  { id: 'portoes', nome: 'Portões', icone: 'espada-longa', resumo: 'Além da muralha, a estrada leva a Dún Liath.', acao: 'Ver Dún Liath', area: { x: 375, y: 678, largura: 450, altura: 168 }, destino: { tipo: 'aventura' }, distrito: 'muralhas' },
  { id: 'mineracao', nome: 'Mina', icone: 'picareta', resumo: 'Veios minerais e galerias sob a montanha.', acao: 'Ir para Mineração', area: { x: 21, y: 21, largura: 348, altura: 366 }, destino: { tipo: 'oficio', profissao: 'mineracao' } },
  { id: 'lenhador', nome: 'Bosque', icone: 'machado', resumo: 'Troncos antigos, seiva e o eco do machado.', acao: 'Ir para Lenhador', area: { x: 828, y: 12, largura: 354, altura: 384 }, destino: { tipo: 'oficio', profissao: 'lenhador' } },
  { id: 'pesca', nome: 'Lago', icone: 'pesca-vara', resumo: 'Águas calmas, cardumes e uma velha doca.', acao: 'Ir para Pesca', area: { x: 855, y: 525, largura: 324, altura: 354 }, destino: { tipo: 'oficio', profissao: 'pesca' } },
  { id: 'herbologia', nome: 'Campo', icone: 'erva', resumo: 'Canteiros de ervas entre ovelhas e cercas.', acao: 'Ir para Herbologia', area: { x: 18, y: 498, largura: 318, altura: 378 }, destino: { tipo: 'oficio', profissao: 'herbologia' } },
]

export type Camera = { x: number; y: number; zoom: number }

/** Enquadra o lugar com folga e impede que a câmera mostre o lado de fora do mapa. */
export function enquadrar(lugar: LugarDoMapa | null): Camera {
  if (!lugar) return { x: LARGURA_DO_MAPA / 2, y: ALTURA_DO_MAPA / 2, zoom: 1 }
  const { x, y, largura, altura } = lugar.area
  const zoom = Math.min(2.6, (LARGURA_DO_MAPA * 0.66) / largura, (ALTURA_DO_MAPA * 0.72) / altura)
  const limitar = (centro: number, total: number) => Math.min(total - total / 2 / zoom, Math.max(total / 2 / zoom, centro))
  return { x: limitar(x + largura / 2, LARGURA_DO_MAPA), y: limitar(y + altura / 2, ALTURA_DO_MAPA), zoom }
}

/** Profissões com trabalho em curso em qualquer um dos três espaços. */
export function obterProfissoesTrabalhando(partida: PartidaLocal): ReadonlySet<IdDaProfissao> {
  const emCurso = (['principal', 'secundaria', 'terciaria'] as const).flatMap(espaco =>
    (['atividade', 'fabricacao'] as const).map(tipo => obterProgressoDoTrabalho(partida, espaco, tipo)?.idDaProfissao))
  return new Set(emCurso.filter(id => id !== undefined))
}

export function obterDadosDoLugar(lugar: LugarDoMapa, partida: PartidaLocal): readonly { rotulo: string; valor: string }[] {
  const nivel = lugar.distrito ? partida.legado.distritos[lugar.distrito] : 0
  const restauro = { rotulo: 'Obras', valor: `${nivel} de ${lugar.distrito ? obterNivelMaximoDoDistrito(lugar.distrito) : 0}` }
  const premio = lugar.distrito && nivel > 0 ? [{ rotulo: 'Prêmio', valor: PREMIO_DA_OBRA[lugar.distrito](nivel) }] : []
  if (lugar.destino.tipo === 'oficio') {
    const { profissao } = lugar.destino
    const progresso = partida.profissoes[profissao]
    return [
      { rotulo: 'Nível', valor: String(progresso.nivel) },
      lugar.distrito ? restauro : { rotulo: 'Experiência', valor: `${progresso.xp.toLocaleString('pt-BR')} XP` },
      { rotulo: 'Trabalho', valor: obterProfissoesTrabalhando(partida).has(profissao) ? 'Em andamento' : 'Livre' },
      ...premio,
    ]
  }
  if (lugar.destino.tipo === 'aventura') {
    return [restauro, ...premio, { rotulo: 'Contrato', valor: partida.masmorra.contratoConcluido ? 'Concluído' : partida.masmorra.contratoAceito ? 'Aceito' : 'Ainda não aceito' }]
  }
  if (lugar.id === 'mercado') return [restauro, ...premio, { rotulo: 'Suas moedas', valor: partida.personagem.ouro.toLocaleString('pt-BR') }]
  return [restauro, ...premio]
}
