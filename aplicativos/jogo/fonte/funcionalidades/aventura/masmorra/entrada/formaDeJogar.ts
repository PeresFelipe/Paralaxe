/** @file As duas formas de jogar a masmorra. A escolha é da tela, por personagem neste navegador; não entra no save. */
import { useState } from 'react'
import { usePreferenciaDeTela } from '@/compartilhado/ganchos/usePreferenciaDeTela'

/** `toque`: portas, objetos e inimigos da cena. `botoes`: a lista de ações abaixo dela. */
export type FormaDeJogar = 'toque' | 'botoes'
export const NOMES_DAS_FORMAS: Record<FormaDeJogar, string> = { toque: 'Toque na cena', botoes: 'Botões' }

type TreinosVistos = 'nenhum' | FormaDeJogar | 'todos'
export type EtapaDaMasmorra = 'escolha' | 'treino' | 'jogo'

export const viuTreino = (vistos: TreinosVistos, forma: FormaDeJogar) => vistos === 'todos' || vistos === forma
export const marcarTreino = (vistos: TreinosVistos, forma: FormaDeJogar): TreinosVistos =>
  vistos === 'nenhum' || vistos === forma ? forma : 'todos'

export function useFormaDeJogar(idDaPartida: string) {
  const [salva, definirSalva] = usePreferenciaDeTela<'escolher' | FormaDeJogar>(`${idDaPartida}.masmorra.forma`, 'escolher', ['escolher', 'toque', 'botoes'])
  const [vistos, definirVistos] = usePreferenciaDeTela<TreinosVistos>(`${idDaPartida}.masmorra.treino`, 'nenhum', ['nenhum', 'toque', 'botoes', 'todos'])
  const [trocando, definirTrocando] = useState(false)
  const [revendo, definirRevendo] = useState(false)
  const forma = salva === 'escolher' ? null : salva
  const etapa: EtapaDaMasmorra = trocando || !forma ? 'escolha' : revendo || !viuTreino(vistos, forma) ? 'treino' : 'jogo'
  return {
    forma, etapa,
    escolher: (nova: FormaDeJogar) => { definirSalva(nova); definirTrocando(false) },
    trocar: () => definirTrocando(true),
    cancelarTroca: () => definirTrocando(false),
    rever: () => definirRevendo(true),
    concluirTreino: () => { if (forma) definirVistos(atuais => marcarTreino(atuais, forma)); definirRevendo(false) },
  }
}
