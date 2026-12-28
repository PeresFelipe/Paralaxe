/** @file Cartão com tudo o que veio da última expedição. Fica na tela até ser fechado ou a pessoa sair da Aventura. */
import { useEffect, useRef } from 'react'
import { Button, Card } from '@/compartilhado/componentes/interface'
import { listarNomes } from '@/funcionalidades/aventura/caminhos/escolhas'
import ListaDeItens from '@/funcionalidades/aventura/caminhos/ListaDeItens'
import { descreverIdaAoBanco, type VoltaDaExpedicao } from './voltaDaExpedicao'
import estilos from './CartaoDaVolta.module.css'

export default function CartaoDaVolta({ volta, aoFechar }: { volta: VoltaDaExpedicao; aoFechar: () => void }) {
  const { lugar, concluiu, trazidos, premios, moedas } = volta
  const banco = descreverIdaAoBanco(volta)
  const titulo = useRef<HTMLHeadingElement>(null)
  // A página chega rolada pela masmorra; sem isto o cartão nasceria fora da vista.
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true })
    titulo.current?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <Card as="section" className={estilos.volta} aria-labelledby="volta-titulo">
      <h2 ref={titulo} id="volta-titulo" tabIndex={-1}>{concluiu ? `${lugar} concluída` : 'Você voltou em segurança'}</h2>
      {trazidos.length ? <ListaDeItens itens={trazidos} rotulo="O que você trouxe" /> : <p className="atenuado">Você não trouxe nenhum item.</p>}
      {premios.length ? <p>Prêmio da primeira conclusão: <strong data-tom="raro">{listarNomes(premios)}</strong>.</p> : null}
      {moedas > 0 ? <p>Pagamento do contrato: <strong data-tom="ganho">+{moedas} {moedas === 1 ? 'moeda' : 'moedas'}</strong>.</p> : null}
      {banco ? <p data-tom="atencao">{banco}</p> : null}
      <Button variant="secondary" size="sm" onClick={aoFechar}>Fechar</Button>
    </Card>
  )
}
