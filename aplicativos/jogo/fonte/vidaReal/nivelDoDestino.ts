/** @file Leituras da Vida Real para a tela. Funções puras; as regras ficam no domínio. */
import type { AtividadeDaVidaReal } from '@paralaxe/conteudo'
import { atualizarNivelGeral, obterXpDeProfissaoParaProximoNivel, registrarVidaReal, XP_GERAL_PARA_PROXIMO_NIVEL, type DestinoDaVidaReal, type PartidaLocal } from '@paralaxe/dominio'

export interface NivelDoDestino {
  nivel: number
  xp: number
  /** Nulo no nível máximo. */
  xpParaSubir: number | null
}

export function lerNivelDoDestino(partida: PartidaLocal, destino: DestinoDaVidaReal): NivelDoDestino {
  if (destino !== 'heroi') {
    const { nivel, xp } = partida.profissoes[destino]
    return { nivel, xp, xpParaSubir: obterXpDeProfissaoParaProximoNivel(nivel) }
  }
  const { nivel, xp } = atualizarNivelGeral(partida).personagem
  const anteriores = XP_GERAL_PARA_PROXIMO_NIVEL.slice(0, nivel - 1).reduce((soma, custo) => soma + custo, 0)
  return { nivel, xp: Math.max(0, xp - anteriores), xpParaSubir: XP_GERAL_PARA_PROXIMO_NIVEL[nivel - 1] ?? null }
}

/** Como o destino ficaria. A própria regra do jogo faz a conta; nada é gravado. */
export function preverNivelDoDestino(partida: PartidaLocal, destino: DestinoDaVidaReal, minutos: number, dia: string): NivelDoDestino {
  return lerNivelDoDestino(registrarVidaReal(partida, destino, minutos, dia, partida.atualizadoEm), destino)
}

/** O ofício em que a pessoa já trabalha vem escolhido, quando a atividade permite. */
export function sugerirDestino(partida: PartidaLocal, atividade: AtividadeDaVidaReal): DestinoDaVidaReal {
  const id = partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade ?? partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita
  const emCurso = id?.split('.')[1]
  return atividade.destinos.find(destino => destino === emCurso) ?? atividade.destinos[0]
}
