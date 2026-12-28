/** @file Janela para textos longos: título e Fechar parados no topo, conteúdo rolando. */
import { useId, type ReactNode } from 'react'
import { Button, Modal } from '@/compartilhado/componentes/interface'
import estilos from './JanelaDeLeitura.module.css'

export default function JanelaDeLeitura({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const tituloId = useId()
  return (
    <Modal className={estilos.janela} labelledBy={tituloId} onClose={aoFechar} closeOnBackdropClick>
      <header className={estilos.cabecalho}>
        <h2 id={tituloId}>{titulo}</h2>
        <Button variant="secondary" size="sm" autoFocus onClick={aoFechar} aria-label={`Fechar ${titulo.toLowerCase()}`}>Fechar</Button>
      </header>
      {/* Recebe foco para rolar com as setas do teclado. */}
      <div className={estilos.conteudo} tabIndex={0} role="region" aria-labelledby={tituloId}>{children}</div>
    </Modal>
  )
}
