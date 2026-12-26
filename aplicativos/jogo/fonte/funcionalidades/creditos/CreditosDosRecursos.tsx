/** @file Botão dos créditos. A janela e o catálogo só são baixados por quem os abre. */
import { lazy, Suspense, useState } from 'react'
import estilos from './BotaoDosCreditos.module.css'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button } from '@/compartilhado/componentes/interface'

const JanelaDeCreditos = lazy(() => import('./JanelaDeCreditos'))

/** Mantém apenas o estado de abertura; desmontar a janela executa a restauração do foco. */
export default function CreditosDosRecursos() {
  const [aberto, definirAberto] = useState(false)
  return <div className={estilos.trigger}>
    <Button variant="secondary" icon={<IconeDoJogo icone="livro-abrir" tamanho={24} />} aria-haspopup="dialog" onClick={() => definirAberto(true)}>
      Créditos e licenças
    </Button>
    {aberto ? <Suspense fallback={null}><JanelaDeCreditos aoFechar={() => definirAberto(false)} /></Suspense> : null}
  </div>
}
