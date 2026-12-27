/** @file Sons do que muda na partida e música do momento. */
import { useEffect, useRef } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import { obterSomDaMudanca } from '@/compartilhado/som/sons'
import { tocar, tocarMusica } from '@/compartilhado/som/tocador'

export function useSonsDaPartida(partida: PartidaLocal, emRisco: boolean, aviso: { mensagem: string | null; tipo: 'informacao' | 'conquista' | 'erro' }) {
  const anterior = useRef(partida)
  useEffect(() => {
    const som = obterSomDaMudanca(anterior.current, partida)
    anterior.current = partida
    if (som) tocar(som)
  }, [partida])
  useEffect(() => {
    if (aviso.mensagem && aviso.tipo !== 'informacao') tocar(aviso.tipo)
  }, [aviso.mensagem, aviso.tipo])
  useEffect(() => { tocarMusica(emRisco ? 'luta' : 'vila') }, [emRisco])
  useEffect(() => () => tocarMusica(null), [])
}
