/** @file Mostra uma lista longa aos poucos, para a página não virar uma rolagem sem fim. */
import { useState, type ReactNode } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import estilos from './ListaEmPartes.module.css'

export const ITENS_POR_PARTE = 12

/** Fragmento de uma grade: devolve os itens visíveis e, se sobrar algo, o botão que mostra a próxima parte. */
export default function ListaEmPartes({ itens, parte = ITENS_POR_PARTE }: { itens: readonly ReactNode[]; parte?: number }) {
  const [limite, definirLimite] = useState(parte)
  const restantes = itens.length - limite
  return (
    <>
      {itens.slice(0, limite)}
      {restantes > 0 ? (
        <Button variant="secondary" className={estilos.mais ?? ''} onClick={() => definirLimite(limite + parte)}>
          Mostrar mais {Math.min(parte, restantes)}
        </Button>
      ) : null}
    </>
  )
}
