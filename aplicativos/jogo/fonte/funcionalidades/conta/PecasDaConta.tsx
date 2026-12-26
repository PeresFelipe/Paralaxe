/** @file Peças da conta Google usadas na entrada e nas configurações: o botão oficial e o retrato de quem joga. */
import { useState } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import type { ContaGoogle, DisponibilidadeDoGoogle } from './contaGoogle'
import estilos from './PecasDaConta.module.css'

const AVISOS: Record<Exclude<DisponibilidadeDoGoogle, 'pronto'>, string> = {
  'sem-configuracao': 'O login com Google ainda vai ser ativado.',
  aplicativo: 'No aplicativo, jogue como convidado por enquanto.',
  'sem-suporte': 'Este navegador não permite o login com Google.',
}

export function MarcaDoGoogle({ tamanho }: { tamanho: number }) {
  return <img src="/arte/interface/google.svg" alt="" width={tamanho} height={tamanho} draggable={false} />
}

/** Cores e textos seguem as regras de marca do "Fazer login com o Google"; não adaptar ao tema do jogo. */
export function BotaoDoGoogle({ disponibilidade, conectando = false, desativado = false, larguraTotal = false, aoConectar }: {
  disponibilidade: DisponibilidadeDoGoogle; conectando?: boolean; desativado?: boolean; larguraTotal?: boolean; aoConectar: () => void
}) {
  const pronto = disponibilidade === 'pronto'
  return (
    <div className={estilos.entrada} data-largura-total={larguraTotal || undefined}>
      <Button variant="secondary" className={estilos.botao} fullWidth={larguraTotal} loading={conectando} disabled={!pronto || conectando || desativado}
        icon={<MarcaDoGoogle tamanho={20} />} onClick={aoConectar}>
        {conectando ? 'Conectando…' : 'Continuar com o Google'}
      </Button>
      {pronto ? null : <p className={estilos.aviso}>{AVISOS[disponibilidade]}</p>}
    </div>
  )
}

/** Foto do Google com a inicial por baixo: sem internet, a inicial aparece no lugar. */
export function RetratoDaConta({ conta }: { conta: ContaGoogle }) {
  const [falhou, definirFalhou] = useState(false)
  return (
    <span className={estilos.retrato} aria-hidden="true">
      <span className={estilos.foto}>
        {conta.foto && !falhou
          ? <img src={conta.foto} alt="" referrerPolicy="no-referrer" onError={() => definirFalhou(true)} />
          : Array.from(conta.nome)[0]?.toLocaleUpperCase('pt-BR')}
      </span>
      <span className={estilos.selo}><MarcaDoGoogle tamanho={14} /></span>
    </span>
  )
}
