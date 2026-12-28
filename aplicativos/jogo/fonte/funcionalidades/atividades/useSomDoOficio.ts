/** @file Som do trabalho: toca quando um item fica pronto, só com a tela daquele ofício aberta. */
import { useEffect } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import { tocar } from '@/compartilhado/som/tocador'
import { obterProgressoDoTrabalho } from './visualizacaoDoTrabalho'

type Ciclo = { segundosPorAcao: number; segundosRestantes: number; processadoPorUltimoEm: string }

/** Milissegundos até o próximo item, pela mesma conta da barra. A folga evita dois sons no mesmo item. */
export function obterEsperaDoProximoItem({ segundosPorAcao, segundosRestantes, processadoPorUltimoEm }: Ciclo, agora: number) {
  const andado = (segundosRestantes + Math.max(0, (agora - Date.parse(processadoPorUltimoEm)) / 1000)) % segundosPorAcao
  const falta = segundosPorAcao - andado
  return Math.round((falta < 0.1 ? falta + segundosPorAcao : falta) * 1000)
}

export function useSomDoOficio(partida: PartidaLocal, audivel: boolean) {
  useEffect(() => {
    const trabalho = audivel ? obterProgressoDoTrabalho(partida) : null
    if (!trabalho) return
    let temporizador = 0
    const agendar = () => { temporizador = window.setTimeout(() => { tocar(`oficio-${trabalho.idDaProfissao}`); agendar() }, obterEsperaDoProximoItem(trabalho, Date.now())) }
    agendar()
    return () => window.clearTimeout(temporizador)
  }, [partida, audivel])
}
