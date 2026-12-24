/** Coordena o duelo da Estrada Baixa: preparo, luta com decisões, gravação única e reprise sem prêmio. */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ajustarRecompensaDaEstrada, derivarEstatisticasDeCombateDoJogador, retomarTrabalhoAposRisco, simularCombateComContinuidade,
  type IntervencaoDeCombate, type PartidaLocal, type RecursosDeCombate, type ResultadoDeCombate,
} from '@paralaxe/dominio'
import { catalogoDeCombate, criarConfirmacaoDoCombate } from '@/services/combateDaEstrada'
import type { PersistirAlteracaoDaPartida } from '@/services/alteracoesDaPartida'
import { useLuta, type OuvinteDaLuta } from '@/vida/masmorra/useLuta'

export const ID_DO_LOBO = 'inimigo.estrada-lobo'

export interface PropriedadesDoCombateDaEstrada {
  partida: PartidaLocal
  prepararRisco: () => Promise<PartidaLocal>
  aoAlterarPartida: PersistirAlteracaoDaPartida
  aoAlterarEstadoDeRisco?: (ativo: boolean) => void
  aoRetorno?: () => void
}
export interface FimDaLuta { resultado: ResultadoDeCombate; recursos: RecursosDeCombate; xp: number; ouro: number }

export function useCombateDaEstrada({ partida, prepararRisco, aoAlterarPartida, aoAlterarEstadoDeRisco, ouvinte }: PropriedadesDoCombateDaEstrada & { ouvinte: OuvinteDaLuta }) {
  /** Partida e sorteio da luta em curso: cada decisão refaz a mesma luta a partir deles. */
  const base = useRef<{ partida: PartidaLocal; semente: number } | null>(null)
  const confirmacao = useRef<ReturnType<typeof criarConfirmacaoDoCombate> | null>(null)
  const reprise = useRef<ResultadoDeCombate | null>(null)
  const operacaoPendente = useRef(false)
  const [preparando, definirPreparando] = useState(false)
  const [assistindo, definirAssistindo] = useState(false)
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [falhaAoRetomar, definirFalhaAoRetomar] = useState(false)
  const [fim, definirFim] = useState<FimDaLuta | null>(null)
  const recursos = useMemo((): RecursosDeCombate => {
    const { vidaMaxima, manaMaxima, folegoMaximo } = derivarEstatisticasDeCombateDoJogador(partida, catalogoDeCombate)
    return { vida: vidaMaxima, vidaMaxima, mana: manaMaxima, manaMaxima, folego: folegoMaximo, folegoMaximo }
  }, [partida])

  const luta = useLuta({
    ouvinte,
    simular: (intervencoes: readonly IntervencaoDeCombate[]) => {
      if (reprise.current) return reprise.current
      if (!base.current) throw new Error('A luta ainda não foi preparada.')
      const { partida: preparada, semente } = base.current
      return ajustarRecompensaDaEstrada(preparada, simularCombateComContinuidade(preparada, catalogoDeCombate, ID_DO_LOBO, semente, 180, undefined, undefined, intervencoes))
    },
    gravar: async (intervencoes) => {
      if (reprise.current) { reprise.current = null; definirAssistindo(false); return }
      if (!base.current) return
      const { partida: preparada, semente } = base.current
      const resultado = ajustarRecompensaDaEstrada(preparada, simularCombateComContinuidade(preparada, catalogoDeCombate, ID_DO_LOBO, semente, 180, undefined, undefined, intervencoes))
      // A mesma confirmação atende às novas tentativas: o prêmio entra uma única vez.
      confirmacao.current ??= criarConfirmacaoDoCombate(resultado)
      const { xp, ouro } = await confirmacao.current.confirmar(aoAlterarPartida, new Date().toISOString())
      definirFim({ resultado, recursos, xp, ouro })
      aoAlterarEstadoDeRisco?.(false)
    },
  })

  useEffect(() => () => aoAlterarEstadoDeRisco?.(false), [aoAlterarEstadoDeRisco])

  async function retomarTrabalho() {
    if (operacaoPendente.current) return
    operacaoPendente.current = true
    try {
      await aoAlterarPartida(atual => retomarTrabalhoAposRisco(atual, new Date().toISOString()))
      definirFalhaAoRetomar(false)
      aoAlterarEstadoDeRisco?.(false)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível retomar o trabalho.')
      definirFalhaAoRetomar(true)
      aoAlterarEstadoDeRisco?.(true)
    } finally { operacaoPendente.current = false }
  }

  /** Devolve se a luta começou, para a cena se preparar só quando houver o que mostrar. */
  async function iniciarLuta() {
    if (luta.ativa || operacaoPendente.current) return false
    operacaoPendente.current = true
    definirPreparando(true)
    definirMensagem(null)
    try {
      base.current = { partida: await prepararRisco(), semente: Date.now() >>> 0 }
      confirmacao.current = null
      reprise.current = null
      luta.iniciar()
      definirFim(null)
      aoAlterarEstadoDeRisco?.(true)
      return true
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível iniciar o combate.')
      // Também trata a falha entre pausar o trabalho e produzir a simulação.
      operacaoPendente.current = false
      await retomarTrabalho()
      return false
    } finally {
      operacaoPendente.current = false
      definirPreparando(false)
    }
  }

  /** Passa de novo a luta que terminou; nada é gravado, gasto ou ganho. */
  function assistirDeNovo() {
    if (!fim || luta.ativa || operacaoPendente.current) return false
    reprise.current = fim.resultado
    definirAssistindo(true)
    luta.iniciar()
    return true
  }

  return { luta, fim, recursos, mensagem, preparando, assistindo, falhaAoRetomar, iniciarLuta, assistirDeNovo, retomarTrabalho }
}
