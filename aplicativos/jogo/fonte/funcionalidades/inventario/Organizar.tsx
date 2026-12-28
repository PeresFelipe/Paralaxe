/** @file Botão Organizar da bolsa, do Banco e da venda. A escolha vale para os três e para o que chegar depois. */
import { useId, useRef, useState } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import { guardarOpcao, lerOpcao } from '@/compartilhado/preferencias/preferenciasDeLeitura'
import { CHAVE_DA_ORDEM_DA_BOLSA, ORDENS_DA_BOLSA, rotulosDasOrdens, type OrdemDaBolsa } from './ordemDaBolsa'
import estilos from './Organizar.module.css'

export function useOrdemDaBolsa() {
  const [ordem, definirOrdem] = useState(() => lerOpcao(CHAVE_DA_ORDEM_DA_BOLSA, ORDENS_DA_BOLSA))
  return [ordem, (nova: OrdemDaBolsa) => { definirOrdem(nova); guardarOpcao(CHAVE_DA_ORDEM_DA_BOLSA, nova) }] as const
}

export default function Organizar({ ordem, aoOrganizar }: { ordem: OrdemDaBolsa; aoOrganizar: (ordem: OrdemDaBolsa) => void }) {
  const [aberto, definirAberto] = useState(false)
  const idDasOpcoes = useId()
  const raiz = useRef<HTMLDivElement>(null)
  return (
    <div className={estilos.raiz} ref={raiz}>
      <Button variant="secondary" size="sm" aria-expanded={aberto} aria-controls={aberto ? idDasOpcoes : undefined} onClick={() => definirAberto(!aberto)}>
        {ordem === 'chegada' ? 'Organizar' : `Organizar: ${rotulosDasOrdens[ordem].toLowerCase()}`}
      </Button>
      {aberto ? (
        <div className={estilos.opcoes} id={idDasOpcoes} role="group" aria-label="Organizar por">
          {ORDENS_DA_BOLSA.map(opcao => (
            <Button key={opcao} variant="filter" aria-pressed={ordem === opcao} onClick={() => {
              aoOrganizar(opcao)
              definirAberto(false)
              raiz.current?.querySelector('button')?.focus()
            }}>{rotulosDasOrdens[opcao]}</Button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
