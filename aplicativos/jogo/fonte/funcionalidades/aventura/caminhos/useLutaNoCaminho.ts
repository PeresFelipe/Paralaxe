/** @file Coordena as lutas de um caminho: preparo, decisões, gravação única, reprise sem prêmio e lutas em sequência. */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ajustarRecompensaDaEstrada, derivarEstatisticasDeCombateDoJogador, retomarTrabalhoAposRisco, simularCombateComContinuidade,
  type FimDaLutaNoCaminho, type IntervencaoDeCombate, type PartidaLocal, type RecursosDeCombate, type ResultadoDeCombate,
} from '@paralaxe/dominio'
import { catalogoDeCombate, criarConfirmacaoDoCombate } from '@/funcionalidades/aventura/duelo/combateDaEstrada'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import { useLuta, type OuvinteDaLuta } from '@/funcionalidades/aventura/masmorra/luta/useLuta'
import { obterEsperaEntreLutas, SESSAO_VAZIA, somarNaSessao } from './sessao'

export interface PropriedadesDaLutaNoCaminho {
  partida: PartidaLocal
  prepararRisco: () => Promise<PartidaLocal>
  aoAlterarPartida: PersistirAlteracaoDaPartida
  aoAlterarEstadoDeRisco?: (ativo: boolean) => void
}
export interface FimDaLuta extends Omit<FimDaLutaNoCaminho, 'partida'> { idDoInimigo: string; resultado: ResultadoDeCombate; recursos: RecursosDeCombate }

export function useLutaNoCaminho({ partida, prepararRisco, aoAlterarPartida, aoAlterarEstadoDeRisco, ouvinte }: PropriedadesDaLutaNoCaminho & { ouvinte: OuvinteDaLuta }) {
  /** Partida, criatura e sorteio da luta em curso: cada decisão refaz a mesma luta a partir deles. */
  const base = useRef<{ partida: PartidaLocal; semente: number; idDoInimigo: string; inicio: number } | null>(null)
  const confirmacao = useRef<ReturnType<typeof criarConfirmacaoDoCombate> | null>(null)
  const reprise = useRef<ResultadoDeCombate | null>(null)
  const operacaoPendente = useRef(false)
  const [preparando, definirPreparando] = useState(false)
  const [assistindo, definirAssistindo] = useState(false)
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [falhaAoRetomar, definirFalhaAoRetomar] = useState(false)
  const [fim, definirFim] = useState<FimDaLuta | null>(null)
  const [semParar, definirSemParar] = useState(false)
  const [sessao, definirSessao] = useState(SESSAO_VAZIA)
  /** Segundos que faltam para a próxima luta poder começar. */
  const [espera, definirEspera] = useState(0)
  const continuar = useRef(false)
  const recursos = useMemo((): RecursosDeCombate => {
    const { vidaMaxima, manaMaxima, folegoMaximo } = derivarEstatisticasDeCombateDoJogador(partida, catalogoDeCombate)
    return { vida: vidaMaxima, vidaMaxima, mana: manaMaxima, manaMaxima, folego: folegoMaximo, folegoMaximo }
  }, [partida])

  function simularLuta(intervencoes: readonly IntervencaoDeCombate[]) {
    if (!base.current) throw new Error('A luta ainda não foi preparada.')
    const { partida: preparada, semente, idDoInimigo } = base.current
    const resultado = simularCombateComContinuidade(preparada, catalogoDeCombate, idDoInimigo, semente, 180, undefined, undefined, intervencoes)
    return idDoInimigo === 'inimigo.estrada-lobo' ? ajustarRecompensaDaEstrada(preparada, resultado) : resultado
  }

  const luta = useLuta({
    ouvinte,
    simular: intervencoes => reprise.current ?? simularLuta(intervencoes),
    gravar: async (intervencoes) => {
      if (reprise.current) { reprise.current = null; definirAssistindo(false); return }
      if (!base.current) return
      const { idDoInimigo, inicio } = base.current
      const resultado = simularLuta(intervencoes)
      // A mesma confirmação atende às novas tentativas: o prêmio entra uma única vez.
      confirmacao.current ??= criarConfirmacaoDoCombate(idDoInimigo, resultado)
      const { partida: _gravada, ...ganhos } = await confirmacao.current.confirmar(aoAlterarPartida, new Date().toISOString())
      definirFim({ ...ganhos, idDoInimigo, resultado, recursos })
      definirSessao(atual => somarNaSessao(atual, ganhos, resultado.desfecho === 'vitoria'))
      definirEspera(obterEsperaEntreLutas(resultado.duracaoEmSegundos, (Date.now() - inicio) / 1000))
      const segue = continuar.current && resultado.desfecho === 'vitoria'
      if (!segue) mudarSequencia(false)
      // Em sequência o jogo continua em risco, para a tela não pular entre uma luta e outra.
      aoAlterarEstadoDeRisco?.(segue)
    },
  })

  useEffect(() => () => aoAlterarEstadoDeRisco?.(false), [aoAlterarEstadoDeRisco])
  useEffect(() => {
    if (espera <= 0) return
    const passo = window.setTimeout(() => definirEspera(atual => Math.max(0, atual - 1)), 1000)
    return () => window.clearTimeout(passo)
  }, [espera])

  function mudarSequencia(ligada: boolean) {
    continuar.current = ligada
    definirSemParar(ligada)
  }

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

  /** `nova` zera a conta da sequência. Devolve se a luta começou, para a cena se preparar só quando houver o que mostrar. */
  async function iniciarLuta(idDoInimigo: string, nova: boolean) {
    if (luta.ativa || operacaoPendente.current || espera > 0) return false
    operacaoPendente.current = true
    definirPreparando(true)
    definirMensagem(null)
    try {
      base.current = { partida: await prepararRisco(), semente: Date.now() >>> 0, idDoInimigo, inicio: Date.now() }
      confirmacao.current = null
      reprise.current = null
      luta.iniciar()
      definirFim(null)
      if (nova) definirSessao(SESSAO_VAZIA)
      aoAlterarEstadoDeRisco?.(true)
      return true
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível iniciar o combate.')
      mudarSequencia(false)
      // Também trata a falha entre pausar o trabalho e produzir a simulação.
      operacaoPendente.current = false
      await retomarTrabalho()
      return false
    } finally {
      operacaoPendente.current = false
      definirPreparando(false)
    }
  }

  /** Para depois da luta em curso; entre duas lutas, para na hora. */
  function pararSequencia() {
    mudarSequencia(false)
    if (!luta.ativa && !operacaoPendente.current) aoAlterarEstadoDeRisco?.(false)
  }

  /** Passa de novo a luta que terminou; nada é gravado, gasto ou ganho. */
  function assistirDeNovo() {
    if (!fim || luta.ativa || operacaoPendente.current) return false
    reprise.current = fim.resultado
    definirAssistindo(true)
    luta.iniciar()
    return true
  }

  /** Sai do resultado e volta ao lugar, zerando a conta da sequência. */
  function voltarAoLugar() {
    if (luta.ativa || semParar) return
    definirFim(null)
    definirSessao(SESSAO_VAZIA)
  }

  return {
    luta, fim, recursos, mensagem, preparando, assistindo, falhaAoRetomar, espera, semParar, sessao,
    iniciarLuta, assistirDeNovo, retomarTrabalho, voltarAoLugar, pararSequencia, ligarSequencia: () => mudarSequencia(true),
  }
}
