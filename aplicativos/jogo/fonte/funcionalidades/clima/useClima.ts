/** @file O clima de agora, atualizado na hora em que muda e quando a aba volta. */
import { useEffect, useState } from 'react'
import { obterClima, type IdDoClima } from '@paralaxe/dominio'
import { lerHorarioCivil, observarRelogioDaInterface } from '@/compartilhado/ganchos/relogioDaInterface'

export function useClima(): IdDoClima {
  const [clima, definirClima] = useState<IdDoClima>(() => obterClima(lerHorarioCivil()).id)
  useEffect(() => observarRelogioDaInterface(lerHorarioCivil, instante => definirClima(obterClima(instante).id), 60_000), [])
  return clima
}
