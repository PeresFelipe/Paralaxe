import { useRelogioDaInterface, lerTempoMonotonico } from './useRelogioDaInterface'
/** Coordena reprodução visual e confirmação da luta, mantendo a falha de save recuperável. */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ajustarRecompensaDaEstrada, derivarEstatisticasDeCombateDoJogador,
  simularCombateComContinuidade, retomarTrabalhoAposRisco, type PartidaLocal, type ResultadoDeCombate,
} from '@paralaxe/dominio'
import { catalogoDeCombate, criarConfirmacaoDoCombate } from '@/services/combateDaEstrada'
import type { VelocidadeDaLuta } from '@/vida/masmorra/useLuta'
import type { PersistirAlteracaoDaPartida } from '@/services/alteracoesDaPartida'

export interface PropriedadesDoCombateDaEstrada {
  partida: PartidaLocal
  prepararRisco: () => Promise<PartidaLocal>
  aoAlterarPartida: PersistirAlteracaoDaPartida
  aoAlterarEstadoDeRisco?: (ativo: boolean) => void
  aoRetorno?: () => void
}
type Fase = 'ocioso' | 'preparando' | 'reproduzindo' | 'salvando' | 'falhaAoSalvar' | 'falhaAoRetomar' | 'concluido'

export function useCombateDaEstrada({ partida, prepararRisco, aoAlterarPartida, aoAlterarEstadoDeRisco }: PropriedadesDoCombateDaEstrada) {
  const [resultado, definirResultado] = useState<ResultadoDeCombate | null>(null)
  const confirmacao = useMemo(() => resultado ? criarConfirmacaoDoCombate(resultado) : null, [resultado])
  const [fase, definirFase] = useState<Fase>('ocioso')
  const [inicioDaReproducao, definirInicioDaReproducao] = useState(0)
  const [velocidade, definirVelocidade] = useState<VelocidadeDaLuta>(1)
  const agora = useRelogioDaInterface(fase === 'reproduzindo', 100, lerTempoMonotonico)
  const visivelSegundos = resultado ? Math.min(resultado.duracaoEmSegundos, Math.max(0, (agora - inicioDaReproducao) / 1000 * velocidade)) : 0
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [registroAbrir, definirRegistroAbrir] = useState(false)
  const operacaoPendente = useRef(false)
  const executando = fase !== 'ocioso' && fase !== 'concluido'
  const estatisticas = useMemo(() => derivarEstatisticasDeCombateDoJogador(partida, catalogoDeCombate), [partida])
  const visivelRegistro = resultado?.registro.filter(entrada => entrada.instanteEmSegundos <= visivelSegundos + 0.001) ?? []
  const progresso = resultado && resultado.duracaoEmSegundos > 0 ? Math.min(100, visivelSegundos / resultado.duracaoEmSegundos * 100) : 0
  const maisRecenteAvisoDeAtaque = [...visivelRegistro].reverse().find(entrada => entrada.tipo === 'avisoDeAtaque') ?? null

  async function confirmarResultado() {
    if (!confirmacao || operacaoPendente.current) return
    operacaoPendente.current = true
    definirFase('salvando')
    try {
      const salva = await confirmacao.confirmar(aoAlterarPartida, new Date().toISOString())
      definirMensagem(salva.mensagem)
      definirFase('concluido')
      aoAlterarEstadoDeRisco?.(false)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível salvar o combate. Tente novamente.')
      definirFase('falhaAoSalvar')
      // O resultado permanece disponível; risco e controles ficam bloqueados até confirmar a gravação.
    } finally {
      operacaoPendente.current = false
    }
  }

  useEffect(() => {
    if (fase === 'reproduzindo' && resultado && visivelSegundos + 0.0001 >= resultado.duracaoEmSegundos) void confirmarResultado()
  }, [fase, resultado, visivelSegundos, aoAlterarPartida, aoAlterarEstadoDeRisco])

  useEffect(() => () => aoAlterarEstadoDeRisco?.(false), [aoAlterarEstadoDeRisco])

  async function retomarTrabalho() {
    if (operacaoPendente.current) return
    operacaoPendente.current = true
    try {
      await aoAlterarPartida(atual => retomarTrabalhoAposRisco(atual, new Date().toISOString()))
      definirFase('ocioso')
      aoAlterarEstadoDeRisco?.(false)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível retomar o trabalho.')
      definirFase('falhaAoRetomar')
      aoAlterarEstadoDeRisco?.(true)
    } finally { operacaoPendente.current = false }
  }

  async function iniciarLuta(manualEspaco?: 0 | 1, semente = Date.now() >>> 0) {
    if (executando || operacaoPendente.current) return
    operacaoPendente.current = true
    definirFase('preparando')
    try {
      definirMensagem(null)
      const preparada = await prepararRisco()
      const simulado = ajustarRecompensaDaEstrada(preparada, simularCombateComContinuidade(preparada, catalogoDeCombate, 'inimigo.estrada-lobo', semente, 180, undefined, manualEspaco))
      definirResultado(simulado)
      definirInicioDaReproducao(lerTempoMonotonico())
      definirRegistroAbrir(false)
      aoAlterarEstadoDeRisco?.(true)
      definirFase('reproduzindo')
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível iniciar o combate.')
      // Também trata a falha entre pausar o trabalho e produzir a simulação.
      operacaoPendente.current = false
      await retomarTrabalho()
    } finally { operacaoPendente.current = false }
  }

  /** A luta continua do segundo em que está; só o relógio anda mais rápido. */
  function mudarVelocidade(nova: VelocidadeDaLuta) {
    definirInicioDaReproducao(agora - visivelSegundos * 1000 / nova)
    definirVelocidade(nova)
  }
  /** O resultado já está calculado; pular só leva a apresentação ao fim. */
  function pular() {
    if (fase === 'reproduzindo' && resultado) definirInicioDaReproducao(agora - resultado.duracaoEmSegundos * 1000 / velocidade)
  }

  function repetirSemente() { if (resultado && !executando) void iniciarLuta(undefined, resultado.semente) }
  return { resultado, executando, visivelSegundos, mensagem, registroAbrir, definirRegistroAbrir,
    estatisticas, visivelRegistro, progresso, maisRecenteAvisoDeAtaque, iniciarLuta,
    reproduzindo: fase === 'reproduzindo', velocidade, mudarVelocidade, pular,
    repetirSemente, confirmarResultado, retomarTrabalho, falhaAoRetomar: fase === 'falhaAoRetomar', falhaAoSalvar: fase === 'falhaAoSalvar', salvando: fase === 'salvando' }
}
