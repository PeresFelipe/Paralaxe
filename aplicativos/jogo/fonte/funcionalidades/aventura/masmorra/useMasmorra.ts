/** @file Controle da tela da masmorra: pausa o trabalho, envia cada comando para salvar e guarda mensagem, luta e estado de espera. */
import { useRelogioDaInterface, lerHorarioCivil } from '@/compartilhado/ganchos/useRelogioDaInterface'
/** Estado de apresentação e envio de comandos de expedição; as transições ficam nos casos de uso. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { DUN_LIATH, LUGARES_DAS_MASMORRAS, lugarEstaAberto, obterLugarDaExpedicao, consultarResultadoDaIncursaoAutomatica, obterDificuldadesDesbloqueadasDaMasmorra, retomarTrabalhoAposRisco,
  type IdDoLugar, type PartidaLocal, type DificuldadeDaMasmorra, type PresetDeIncursao, type ResultadoDeCombate, type AcoesDoJogadorNaSala } from '@paralaxe/dominio'
import { aceitarContrato, terminarConversaComMira, iniciarExpedicao, resolverSala, seguirCaminho, decidirProtetor, extrairExpedicao,
  iniciarIncursao, finalizarIncursao, cancelarIncursao, mapaDaMasmorra, type AcaoDaMasmorra, type ResultadoDaAcaoDaMasmorra } from './acoesDaMasmorra'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import type { DiarioDaDerrota } from '@/funcionalidades/aventura/derrota/diarioDaDerrota'
import type { VoltaDaExpedicao } from './voltaDaExpedicao'

export interface PropriedadesDaMasmorra {
  partida: PartidaLocal
  /** Masmorra aberta na Aventura; uma expedição em curso vale mais que a escolha. */
  lugar?: IdDoLugar
  prepararRisco: () => Promise<PartidaLocal>
  aoAlterarPartida: PersistirAlteracaoDaPartida
  aoAlterarEstadoDeRisco?: (ativo: boolean) => void
  aoAlterarEstadoDePreparacao?: (ativo: boolean) => void
  aoRetorno?: (volta?: VoltaDaExpedicao) => void
}
export const nomesDasDificuldades: Record<DificuldadeDaMasmorra, string> = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil', impossivel: 'Impossível' }
export function useMasmorra({ partida, lugar: lugarEscolhido = 'dun-liath', prepararRisco, aoAlterarPartida, aoAlterarEstadoDeRisco, aoAlterarEstadoDePreparacao, aoRetorno }: PropriedadesDaMasmorra) {
  const [mensagem, definirTextoDaMensagem] = useState<string | null>(null)
  const [mensagemDeErro, definirMensagemDeErro] = useState(false)
  function definirMensagem(texto: string | null, erro = false) { definirTextoDaMensagem(texto); definirMensagemDeErro(erro) }
  const [resultadoDeCombate, definirCombateResultado] = useState<ResultadoDeCombate | null>(null)
  const [diario, definirDiario] = useState<DiarioDaDerrota | null>(null)
  const [ocupado, definirOcupado] = useState(false)
  const pendente = useRef(false)
  /** Lida pela cena quando a sala muda; não participa da renderização. */
  const ultimaResposta = useRef<ResultadoDaAcaoDaMasmorra | null>(null)
  const [falhaAoRetomar, definirFalhaAoRetomar] = useState(false)
  const [dificuldadeSelecionada, definirDificuldadeSelecionada] = useState<DificuldadeDaMasmorra>('facil')
  const [preparando, definirPreparando] = useState(false)
  const [presetDeIncursao, definirPresetDeIncursao] = useState<PresetDeIncursao>('cautelosa')
  const execucao = partida.masmorra.expedicaoAtiva
  const incursaoAtiva = partida.masmorra.incursaoAutomaticaAtiva ?? null
  const relogioIncursao = useRelogioDaInterface(Boolean(incursaoAtiva), 1000, lerHorarioCivil)
  const resultadoDaIncursao = incursaoAtiva ? consultarResultadoDaIncursaoAutomatica(incursaoAtiva, new Date(relogioIncursao).toISOString()) : null
  const progressoDaIncursao = incursaoAtiva ? Math.max(0, Math.min(100, 100 * (relogioIncursao - Date.parse(incursaoAtiva.iniciadaEm)) / Math.max(1, Date.parse(incursaoAtiva.terminaEm) - Date.parse(incursaoAtiva.iniciadaEm)))) : 0
  const nomesDosPresets: Record<PresetDeIncursao, string> = { cautelosa: 'Cautelosa', equilibrada: 'Equilibrada', ousada: 'Ousada' }
  // Uma partida importada pode ter progresso menor que o lugar lembrado neste navegador.
  const lugar = execucao ? obterLugarDaExpedicao(partida.masmorra) : lugarEstaAberto(partida.masmorra, lugarEscolhido) ? LUGARES_DAS_MASMORRAS[lugarEscolhido] : DUN_LIATH
  const dificuldadesDisponiveis = obterDificuldadesDesbloqueadasDaMasmorra(partida.masmorra, lugar.id)
  const mapaDaExpedicao = mapaDaMasmorra(partida)
  const atualSala = useMemo(() => execucao ? mapaDaExpedicao.salas.find(s => s.id === execucao.idDaSalaAtual) ?? null : null, [execucao, mapaDaExpedicao])
  const salaResolvido = Boolean(atualSala && execucao?.idsDasSalasResolvidas.includes(atualSala.id))
  useEffect(() => { aoAlterarEstadoDeRisco?.(Boolean(execucao || incursaoAtiva || falhaAoRetomar)) }, [aoAlterarEstadoDeRisco, execucao, incursaoAtiva, falhaAoRetomar])
  useEffect(() => () => aoAlterarEstadoDeRisco?.(false), [aoAlterarEstadoDeRisco])
  useEffect(() => { aoAlterarEstadoDePreparacao?.(preparando) }, [aoAlterarEstadoDePreparacao, preparando])
  useEffect(() => () => aoAlterarEstadoDePreparacao?.(false), [aoAlterarEstadoDePreparacao])

  async function retomarTrabalho() {
    if (pendente.current) return
    pendente.current = true
    definirOcupado(true)
    try {
      const recuperada = await aoAlterarPartida(atual => atual.masmorra.expedicaoAtiva || atual.masmorra.incursaoAutomaticaAtiva ? atual : retomarTrabalhoAposRisco(atual, new Date().toISOString()))
      definirFalhaAoRetomar(false)
      aoAlterarEstadoDeRisco?.(Boolean(recuperada.masmorra.expedicaoAtiva || recuperada.masmorra.incursaoAutomaticaAtiva))
    } catch {
      definirFalhaAoRetomar(true)
      definirMensagem('Não foi possível gravar a retomada do trabalho. Tente novamente antes de sair.', true)
      aoAlterarEstadoDeRisco?.(true)
    } finally { pendente.current = false; definirOcupado(false) }
  }

  async function executar(acao: AcaoDaMasmorra, entrarEmRisco = false, apos?: () => void, propagarFalha = false) {
    if (pendente.current) return
    pendente.current = true
    definirOcupado(true)
    try {
      if (entrarEmRisco) await prepararRisco()
      let resposta: ResultadoDaAcaoDaMasmorra | undefined
      const salva = await aoAlterarPartida(atual => {
        resposta = acao(atual, new Date().toISOString())
        ultimaResposta.current = resposta
        return resposta.partida
      }, () => resposta?.mensagem)
      definirMensagem(resposta?.mensagem ?? null)
      definirCombateResultado(resposta?.combate ?? null)
      definirDiario(resposta?.diario ?? null)
      aoAlterarEstadoDeRisco?.(Boolean(salva.masmorra.expedicaoAtiva || salva.masmorra.incursaoAutomaticaAtiva))
      apos?.()
    } catch (erro) {
      if (propagarFalha) throw erro
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível salvar a ação da expedição.', true)
      if (entrarEmRisco) {
        pendente.current = false
        await retomarTrabalho()
      }
    } finally { pendente.current = false; definirOcupado(false) }
  }
  const tratarAceitarContrato = () => executar(aceitarContrato)
  const tratarIniciar = () => executar(iniciarExpedicao(dificuldadeSelecionada, Date.now() >>> 0, lugar.id), true, () => definirPreparando(false))
  const tratarResolver = (acoes: AcoesDoJogadorNaSala = {}, propagarFalha = false) => executar(resolverSala(acoes), false, undefined, propagarFalha)
  const tratarCaminho = (id: string, propagarFalha = true) => executar(seguirCaminho(id), false, undefined, propagarFalha)
  const tratarProtetor = (decisao: 'morto' | 'poupado') => executar(decidirProtetor(decisao), false, undefined, true)
  const tratarConversaComMira = () => executar(terminarConversaComMira, false, undefined, true)
  const tratarExtrair = (propagarFalha = false) => executar(extrairExpedicao, false, () => { definirPreparando(false); aoRetorno?.(ultimaResposta.current?.volta) }, propagarFalha)
  const tratarIniciarIncursao = () => executar(iniciarIncursao(presetDeIncursao, Date.now() >>> 0), true)
  const tratarFinalizarIncursao = () => executar(finalizarIncursao)
  const tratarCancelarIncursao = () => executar(cancelarIncursao)
  return { lugar, ultimaResposta, mensagem, mensagemDeErro, resultadoDeCombate, diario, ocupado, falhaAoRetomar, retomarTrabalho, dificuldadeSelecionada, definirDificuldadeSelecionada,
    preparando, definirPreparando, presetDeIncursao, definirPresetDeIncursao, execucao, incursaoAtiva, resultadoDaIncursao,
    progressoDaIncursao, relogioIncursao, nomesDosPresets, dificuldadesDisponiveis, mapaDaExpedicao, atualSala, salaResolvido,
    tratarAceitarContrato, tratarIniciar, tratarResolver, tratarCaminho, tratarProtetor, tratarConversaComMira, tratarExtrair,
    tratarIniciarIncursao, tratarFinalizarIncursao, tratarCancelarIncursao }
}

/** Tudo o que as telas da masmorra leem e pedem; cada uma usa a sua parte. */
export type ControleDaMasmorra = ReturnType<typeof useMasmorra>
