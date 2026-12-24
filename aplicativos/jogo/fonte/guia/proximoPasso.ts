/**
 * @file Regra única do "próximo passo": o tutorial de quatro passos e, depois dele, a história.
 * Tudo é deduzido da partida; nada aqui grava progresso, por isso partidas antigas pulam o que já fizeram.
 */
import { obterDefinicaoDeReceitaDeFabricacao } from '@paralaxe/conteudo'
import { obterProgressoDaMetaDaJornada, type IdDaProfissao, type PartidaLocal } from '@paralaxe/dominio'
import type { DestinoPrincipal } from '@/features/navegacao/tiposDeNavegacao'

const MINERAR_CLOCH = 'coletar.mineracao.cloch'
const PRIMEIRA_RECEITA = 'receita.metalurgia.tratada-cloch'

/** Para onde o botão do guia leva. */
export type DestinoDoPasso =
  | { tipo: 'oficio'; profissao: IdDaProfissao }
  | { tipo: 'cartas' }
  | { tipo: 'servico' }
  | { tipo: 'masmorra' }
  | { tipo: 'taverna' }

/** Marca `data-alvo` do elemento que pulsa na tela do passo. */
export type AlvoDoGuia = 'cloch' | 'tratada' | 'pacote' | 'luta'

export type ProximoPasso = {
  id: string
  /** Posição no tutorial; ausente nos passos da história. */
  numero: number | null
  titulo: string
  texto: string
  /** Instrução usada quando a pessoa já está no lugar certo; sem ela, o guia some ali. */
  textoNoLugar?: string
  /** Ausente quando basta esperar. */
  alvo?: AlvoDoGuia
  acao: string
  destino: DestinoDoPasso
}

function jaTrabalhou(partida: PartidaLocal) {
  return Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva)
    || Object.values(partida.profissoes).some(({ xp, nivel, prestigio }) => xp > 0 || nivel > 1 || prestigio > 0)
}

function passoDeFabricacao(partida: PartidaLocal): ProximoPasso {
  const receita = obterDefinicaoDeReceitaDeFabricacao(PRIMEIRA_RECEITA)
  const progresso = receita ? obterProgressoDaMetaDaJornada(partida, receita) : null
  const minerandoCloch = partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade === MINERAR_CLOCH
  const base = { id: 'fabricar', numero: 3, titulo: 'Faça seu primeiro item' }
  if (progresso && !progresso.pronto && !progresso.fabricacao) return {
    ...base,
    texto: `Junte ${progresso.exigido} Cloch na Mineração (${progresso.coletado} de ${progresso.exigido}).`,
    textoNoLugar: minerandoCloch
      ? `Minerando Cloch: ${progresso.coletado} de ${progresso.exigido}. Pode esperar aqui ou passear pelo jogo.`
      : `Toque em Minerar na linha da Cloch: ${progresso.coletado} de ${progresso.exigido}.`,
    ...(minerandoCloch ? {} : { alvo: 'cloch' as const }),
    acao: 'Ir para a Mineração', destino: { tipo: 'oficio', profissao: 'mineracao' },
  }
  return {
    ...base,
    texto: progresso?.fabricacao ? 'Sua Cloch Tratada está quase pronta.' : 'Você já tem o material. Faça Cloch Tratada na Metalurgia.',
    textoNoLugar: progresso?.fabricacao ? 'Lapidando… fica pronto em segundos.' : partida.ocioso.atividadeAtiva
      ? 'Toque em Lapidar na linha da Cloch Tratada e confirme a troca de trabalho.' : 'Toque em Lapidar na linha da Cloch Tratada.',
    ...(progresso?.fabricacao ? {} : { alvo: 'tratada' as const }),
    acao: 'Ir para a Metalurgia', destino: { tipo: 'oficio', profissao: 'metalurgia' },
  }
}

/** Quem já chegou ao contrato de Dún Liath conhece o jogo, mesmo sem ter feito cada passo na ordem. */
function jaConheceOJogo({ combate, masmorra }: PartidaLocal) {
  return combate.loboDerrotado && (masmorra.contratoAceito || masmorra.contratoConcluido)
}

/** O primeiro passo ainda não feito; null quando não há nada a sugerir. */
export function obterProximoPasso(partida: PartidaLocal): ProximoPasso | null {
  return (jaConheceOJogo(partida) ? null : obterPassoDoTutorial(partida)) ?? obterPassoDaHistoria(partida)
}

function obterPassoDoTutorial(partida: PartidaLocal): ProximoPasso | null {
  if (!jaTrabalhou(partida)) return {
    id: 'coletar', numero: 1, titulo: 'Comece a minerar',
    texto: 'Escolha um trabalho e ele continua sozinho, mesmo com o jogo fechado.',
    textoNoLugar: 'Toque em Minerar na linha da Cloch. É só isso: o trabalho segue sozinho.', alvo: 'cloch',
    acao: 'Ir para a Mineração', destino: { tipo: 'oficio', profissao: 'mineracao' },
  }
  if (partida.cartas.idsDasCartasObtidas.length === 0 && partida.cartas.pacotesDisponiveis > 0) return {
    id: 'cartas', numero: 2, titulo: 'Abra seu pacote de cartas',
    texto: 'Você ganhou um pacote. Cada carta melhora um ofício quando equipada.',
    textoNoLugar: 'Toque em Abrir pacote e revele as três cartas.', alvo: 'pacote',
    acao: 'Ver meu pacote', destino: { tipo: 'cartas' },
  }
  if (partida.jornada.idsDasReceitasFabricadas.length === 0) return passoDeFabricacao(partida)
  if (!partida.combate.loboDerrotado) return {
    id: 'lutar', numero: 4, titulo: 'Vença sua primeira luta',
    texto: 'Há um perigo na Estrada Baixa. A luta é curta.',
    textoNoLugar: 'Toque em Lutar. Seu trabalho espera e volta sozinho depois.', alvo: 'luta',
    acao: 'Ir para a Estrada Baixa', destino: { tipo: 'servico' },
  }
  return null
}

function obterPassoDaHistoria(partida: PartidaLocal): ProximoPasso | null {
  if (partida.masmorra.contratoConcluido) return null
  if (partida.masmorra.contratoAceito) return {
    id: 'dun-liath', numero: null, titulo: 'Explore Dún Liath',
    texto: 'Recupere o Registro de Suprimentos para cumprir o contrato.',
    acao: 'Preparar expedição', destino: { tipo: 'masmorra' },
  }
  return {
    id: 'brann', numero: null, titulo: 'Fale com Brann',
    texto: 'Ele tem um contrato para você na Taverna.',
    acao: 'Ir para a Taverna', destino: { tipo: 'taverna' },
  }
}

/** Botão da navegação que o passo pede; serve para destacá-lo. */
export function obterDestinoPrincipalDoPasso({ destino }: ProximoPasso): DestinoPrincipal {
  if (destino.tipo === 'oficio') return 'atividades'
  if (destino.tipo === 'cartas') return 'cartas'
  return destino.tipo === 'taverna' ? 'cidade' : 'aventura'
}
