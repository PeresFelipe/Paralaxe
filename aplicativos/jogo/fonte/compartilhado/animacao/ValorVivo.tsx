/** @file Número do cabeçalho que reage a ganhos e perdas. A variação flutuante é decorativa; o valor é o texto real. */
import { useEffect, useRef, useState } from 'react'

/** Número do cabeçalho que reage a ganhos e perdas. A variação flutuante é decorativa; o valor é o texto real. */
export default function ValorVivo({ valor }: { valor: number }) {
  const anterior = useRef(valor)
  const [variacao, definirVariacao] = useState<{ quantia: number; chave: number } | null>(null)
  useEffect(() => {
    const quantia = valor - anterior.current
    anterior.current = valor
    if (quantia) definirVariacao(atual => ({ quantia, chave: (atual?.chave ?? 0) + 1 }))
  }, [valor])
  return (
    <span className="vida-valor">
      <span key={variacao?.chave ?? 0} className={variacao ? 'vida-valor-pulso' : undefined}>{valor.toLocaleString('pt-BR')}</span>
      {variacao ? (
        <span key={`variacao-${variacao.chave}`} className="vida-valor-variacao" data-perda={variacao.quantia < 0} aria-hidden="true">
          {variacao.quantia > 0 ? '+' : ''}{variacao.quantia.toLocaleString('pt-BR')}
        </span>
      ) : null}
    </span>
  )
}
