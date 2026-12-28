/** @file Janela para mover ou vender uma quantidade exata de um item empilhado. */
import { useId, useState } from 'react'
import { Button, Modal, TextField } from '@/compartilhado/componentes/interface'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import estilos from './EscolhaDeQuantidade.module.css'

/** Só inteiros de 1 até o que o jogador tem; qualquer outro texto não vale. */
export function lerQuantidade(texto: string, maximo: number): number | null {
  const valor = /^\d+$/.test(texto.trim()) ? Number(texto) : 0
  return valor >= 1 && valor <= maximo ? valor : null
}

export default function EscolhaDeQuantidade({ verbo, nome, maximo, descrever, aoConfirmar, aoFechar }: {
  verbo: string
  nome: string
  maximo: number
  /** Consequência da quantidade; `impede` diz por que ela não serve. */
  descrever?: (quantidade: number) => { texto: string; impede?: boolean }
  aoConfirmar: (quantidade: number) => Promise<void>
  aoFechar: () => void
}) {
  const [texto, definirTexto] = useState('1')
  const { executar, pendente, erro, mensagem } = useAcaoAssincrona()
  const id = useId()
  const quantidade = lerQuantidade(texto, maximo)
  const consequencia = quantidade === null ? null : descrever?.(quantidade)
  const bloqueado = pendente || quantidade === null || consequencia?.impede === true
  const atalhos = [...new Map([[1, '1'], [Math.floor(maximo / 2), 'Metade'], [maximo, 'Tudo']] as const)].filter(([valor]) => valor > 0)

  function confirmar() {
    if (bloqueado) return
    void executar(async () => { await aoConfirmar(quantidade); aoFechar() })
  }

  return (
    <Modal className={estilos.janela} labelledBy={`${id}-titulo`} onClose={() => { if (!pendente) aoFechar() }}>
      <h2 id={`${id}-titulo`}>{verbo} {nome}</h2>
      <TextField label={`Quantidade (de 1 a ${maximo.toLocaleString('pt-BR')})`} type="number" inputMode="numeric" min="1" max={maximo} step="1" autoFocus value={texto}
        onFocus={evento => evento.currentTarget.select()} onChange={evento => definirTexto(evento.target.value)}
        onKeyDown={evento => { if (evento.key === 'Enter') { evento.preventDefault(); confirmar() } }} />
      <div className={estilos.atalhos} role="group" aria-label="Quantidades prontas">
        {atalhos.map(([valor, rotulo]) => <Button key={valor} variant="filter" size="sm" aria-pressed={quantidade === valor} onClick={() => definirTexto(String(valor))}>{rotulo}</Button>)}
      </div>
      <p role="status" data-tom={quantidade === null || consequencia?.impede ? 'atencao' : undefined}>
        {quantidade === null ? `Escolha de 1 a ${maximo.toLocaleString('pt-BR')}.` : consequencia?.texto}
      </p>
      {erro && mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
      <div className={estilos.acoes}>
        <Button variant="secondary" disabled={pendente} onClick={aoFechar}>Cancelar</Button>
        <Button variant="primary" loading={pendente} disabled={bloqueado} onClick={confirmar}>{verbo}{quantidade === null ? '' : ` ${quantidade.toLocaleString('pt-BR')}`}</Button>
      </div>
    </Modal>
  )
}
