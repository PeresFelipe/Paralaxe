/** @file Primeira tela da primeira partida: uma ideia só e um botão. O resto o guia conta quando chegar a vez. */
import { useId } from 'react'
import { Button, Modal } from '@/compartilhado/componentes/interface'
import CenaDoGuia from './CenaDoGuia'
import estilos from './ComoJogar.module.css'

export default function BoasVindas({ aoComecar }: { aoComecar: () => void }) {
  const tituloId = useId()
  return (
    <Modal className={estilos.janela} labelledBy={tituloId} onClose={aoComecar}>
      <CenaDoGuia assunto="minerar" />
      <div className={estilos.licao}>
        <h2 id={tituloId}>Comece pela mineração</h2>
        <p>O trabalho rende sozinho, mesmo com o jogo fechado. Toque no botão Minerar que está brilhando.</p>
      </div>
      <Button variant="primary" size="lg" fullWidth autoFocus onClick={aoComecar}>Começar a minerar</Button>
    </Modal>
  )
}
