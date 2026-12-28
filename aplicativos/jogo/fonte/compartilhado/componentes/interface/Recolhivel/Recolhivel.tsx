/** @file Detalhe que começa fechado: quem procura abre, quem está começando não precisa ler. */
import type { ReactNode } from 'react'
import estilos from './Recolhivel.module.css'

export function Recolhivel({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <details className={estilos.raiz}><summary>{titulo}</summary><div className={estilos.conteudo}>{children}</div></details>
}
