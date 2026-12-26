/** @file Conquistas liberadas nesta visita: as que o aviso ainda mostra e as que a pessoa ainda não foi ver. */
import { useCallback, useState } from 'react'

export interface ConquistasDaVisita {
  noAviso: readonly string[]
  semVer: readonly string[]
  dispensar: () => void
  marcarComoVistas: () => void
}

const NENHUMA: readonly string[] = []

export function useConquistas() {
  const [noAviso, definirNoAviso] = useState(NENHUMA)
  const [semVer, definirSemVer] = useState(NENHUMA)
  const registrar = useCallback((ids: readonly string[]) => {
    if (!ids.length) return
    definirNoAviso(atuais => [...atuais, ...ids])
    definirSemVer(atuais => [...atuais, ...ids])
  }, [])
  const dispensar = useCallback(() => definirNoAviso(NENHUMA), [])
  const marcarComoVistas = useCallback(() => definirSemVer(NENHUMA), [])
  const recomecar = useCallback(() => { definirNoAviso(NENHUMA); definirSemVer(NENHUMA) }, [])
  return { conquistas: { noAviso, semVer, dispensar, marcarComoVistas } satisfies ConquistasDaVisita, registrar, recomecar }
}
