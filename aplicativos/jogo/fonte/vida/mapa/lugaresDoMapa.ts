/**
 * @file Lugares do mapa da Cidade Livre: posição no desenho, câmera e dados mostrados no cartão.
 * Todos os números vêm da partida; o mapa não cria recursos, bônus ou estados próprios.
 */
import { NIVEL_MAXIMO_DO_DISTRITO, type IdDaProfissao, type IdDoDistrito, type PartidaLocal } from '@paralaxe/dominio'
import { obterProgressoDoTrabalho } from '@/services/visualizacaoDoTrabalho'
import type { NomeDoIconeDoJogo } from '@/iconesDosRecursos'
import type { TelaDaCidade } from '@/features/navegacao/tiposDeNavegacao'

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
  { id: 'praca', nome: 'Praça', icone: 'torre', resumo: 'O coração da Cidade Livre, reerguido projeto a projeto.', acao: 'Ver projetos de reconstrução', area: { x: 480, y: 345, largura: 220, altura: 210 }, destino: { tipo: 'cidade', tela: 'reconstrucao' }, distrito: 'praca' },
  { id: 'taverna', nome: 'Taverna', icone: 'pocao-vermelho', resumo: 'Contratos e conversas ao redor do fogo de Brann.', acao: 'Entrar na Taverna', area: { x: 640, y: 215, largura: 180, altura: 180 }, destino: { tipo: 'cidade', tela: 'taverna' }, distrito: 'taverna' },
  { id: 'mercado', nome: 'Mercado', icone: 'coroa-moeda', resumo: 'Barracas, moedas e ofertas de passagem.', acao: 'Visitar o Mercado', area: { x: 365, y: 500, largura: 180, altura: 180 }, destino: { tipo: 'cidade', tela: 'mercado' }, distrito: 'mercado' },
  { id: 'ferreiro', nome: 'Ferreiro', icone: 'ferreiro', resumo: 'A bigorna ainda canta. Serviços em desenvolvimento.', acao: 'Consultar o Ferreiro', area: { x: 365, y: 25, largura: 180, altura: 180 }, destino: { tipo: 'cidade', tela: 'ferreiro' }, distrito: 'ferreiro' },
  { id: 'banco', nome: 'Banco', icone: 'bau', resumo: 'Armazenamento seguro para o que não cabe na bolsa.', acao: 'Abrir o Banco', area: { x: 365, y: 215, largura: 180, altura: 180 }, destino: { tipo: 'cidade', tela: 'banco' }, distrito: 'banco' },
  { id: 'relicario', nome: 'Relicário', icone: 'pedraRunica', resumo: 'Runas antigas despertam. Serviços em desenvolvimento.', acao: 'Consultar o Relicário', area: { x: 640, y: 25, largura: 180, altura: 180 }, destino: { tipo: 'cidade', tela: 'relicario' }, distrito: 'relicario' },
  { id: 'portoes', nome: 'Portões', icone: 'espada-longa', resumo: 'Além da muralha, a estrada leva a Dún Liath.', acao: 'Ver Dún Liath', area: { x: 440, y: 695, largura: 300, altura: 180 }, destino: { tipo: 'aventura' }, distrito: 'muralhas' },
  { id: 'mineracao', nome: 'Mina', icone: 'picareta', resumo: 'Veios minerais e galerias sob a montanha.', acao: 'Ir para Mineração', area: { x: 25, y: 25, largura: 320, altura: 370 }, destino: { tipo: 'oficio', profissao: 'mineracao' } },
  { id: 'lenhador', nome: 'Bosque', icone: 'machado', resumo: 'Troncos antigos, seiva e o eco do machado.', acao: 'Ir para Lenhador', area: { x: 845, y: 25, largura: 330, altura: 370 }, destino: { tipo: 'oficio', profissao: 'lenhador' } },
  { id: 'pesca', nome: 'Lago', icone: 'pesca-vara', resumo: 'Águas calmas, cardumes e uma velha doca.', acao: 'Ir para Pesca', area: { x: 845, y: 500, largura: 330, altura: 375 }, destino: { tipo: 'oficio', profissao: 'pesca' } },
  { id: 'herbologia', nome: 'Campo', icone: 'erva', resumo: 'Canteiros de ervas entre ovelhas e cercas.', acao: 'Ir para Herbologia', area: { x: 25, y: 500, largura: 320, altura: 375 }, destino: { tipo: 'oficio', profissao: 'herbologia' } },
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
  if (lugar.destino.tipo === 'oficio') {
    const { profissao } = lugar.destino
    const progresso = partida.profissoes[profissao]
    return [
      { rotulo: 'Nível', valor: String(progresso.nivel) },
      { rotulo: 'Experiência', valor: `${progresso.xp.toLocaleString('pt-BR')} XP` },
      { rotulo: 'Trabalho', valor: obterProfissoesTrabalhando(partida).has(profissao) ? 'Em andamento' : 'Livre' },
    ]
  }
  const nivel = lugar.distrito ? partida.legado.distritos[lugar.distrito] : 0
  const restauro = { rotulo: 'Restauração', valor: `${nivel} de ${NIVEL_MAXIMO_DO_DISTRITO}` }
  if (lugar.destino.tipo === 'aventura') {
    return [restauro, { rotulo: 'Contrato', valor: partida.masmorra.contratoConcluido ? 'Concluído' : partida.masmorra.contratoAceito ? 'Aceito' : 'Ainda não aceito' }]
  }
  if (lugar.id === 'mercado') return [restauro, { rotulo: 'Suas moedas', valor: partida.personagem.ouro.toLocaleString('pt-BR') }]
  return [restauro]
}
