/** @file Tela de quem abre o jogo numa segunda aba. O jogo só é montado na aba que tem a vez. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Card } from '@/compartilhado/componentes/interface'
import LogoDoParalaxe from '@/compartilhado/componentes/marca/LogoDoParalaxe'
import { disputarJogo, type SituacaoDaAba } from './disputaDoJogo'
import estilos from './UmaAbaPorVez.module.css'

/** `retomada` avisa que o jogo já esteve aberto nesta página e voltou a ter a vez. */
export default function UmaAbaPorVez({ children }: { children: (retomada: boolean) => ReactNode }) {
  const gerente = navigator.locks as LockManager | undefined
  const [situacao, definirSituacao] = useState<SituacaoDaAba>(gerente ? 'verificando' : 'livre')
  const [retomada, definirRetomada] = useState(false)
  const disputa = useRef<ReturnType<typeof disputarJogo> | null>(null)

  useEffect(() => {
    if (!gerente) return
    let jogou = false
    const atual = disputarJogo(gerente, nova => {
      if (nova === 'livre') jogou = true
      else if (jogou) definirRetomada(true)
      definirSituacao(nova)
    })
    disputa.current = atual
    return () => atual.encerrar()
  }, [gerente])

  if (situacao === 'livre') return children(retomada)
  if (situacao === 'verificando') return null
  return <AvisoDeOutraAba aoJogar={() => disputa.current?.tomar()} />
}

export function AvisoDeOutraAba({ aoJogar }: { aoJogar: () => void }) {
  return <main className={estilos.tela}>
    <Card as="section" className={estilos.cartao} aria-labelledby="outra-aba-titulo">
      <p className={estilos.marca}><LogoDoParalaxe /></p>
      <div role="status">
        <h1 id="outra-aba-titulo">O jogo está aberto em outra aba</h1>
        <p>Jogue em uma aba por vez, para não perder progresso. Se você continuar aqui, a outra aba para.</p>
      </div>
      <Button variant="primary" fullWidth onClick={aoJogar}>Jogar aqui</Button>
    </Card>
  </main>
}
