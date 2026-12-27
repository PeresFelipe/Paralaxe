/** @file Significado das palavras do jogo: a lista completa nas Configurações e só as da tela onde elas aparecem. */
import { useState } from 'react'
import JanelaDeLeitura from '@/compartilhado/componentes/JanelaDeLeitura/JanelaDeLeitura'
import { Button } from '@/compartilhado/componentes/interface'
import { GRUPOS_DE_TERMOS, IDS_DOS_TERMOS, TERMOS, type IdDoTermo } from './termos'
import estilos from './Glossario.module.css'

function Lista({ ids }: { ids: readonly IdDoTermo[] }) {
  return <dl className={estilos.lista}>{ids.map((id) => <div key={id}><dt>{TERMOS[id].nome}</dt><dd>{TERMOS[id].texto}</dd></div>)}</dl>
}

/** Sem `ids`, mostra tudo separado por assunto. */
export function ListaDeTermos({ ids }: { ids?: readonly IdDoTermo[] | undefined }) {
  if (ids) return <div className={estilos.raiz}><Lista ids={ids} /></div>
  return (
    <div className={estilos.raiz}>
      {GRUPOS_DE_TERMOS.map(([grupo, titulo]) => (
        <section key={grupo}><h3>{titulo}</h3><Lista ids={IDS_DOS_TERMOS.filter((id) => TERMOS[id].grupo === grupo)} /></section>
      ))}
    </div>
  )
}

/** Botão discreto para o lugar em que as palavras aparecem. */
export function BotaoDoGlossario({ ids }: { ids: readonly IdDoTermo[] }) {
  const [aberto, definirAberto] = useState(false)
  return (
    <>
      <Button variant="ghost" size="sm" className={estilos.botao ?? ''} aria-haspopup="dialog" onClick={() => definirAberto(true)}>O que significa?</Button>
      {aberto ? <Glossario ids={ids} aoFechar={() => definirAberto(false)} /> : null}
    </>
  )
}

export default function Glossario({ ids, aoFechar }: { ids?: readonly IdDoTermo[]; aoFechar: () => void }) {
  return <JanelaDeLeitura titulo="Glossário" aoFechar={aoFechar}><ListaDeTermos ids={ids} /></JanelaDeLeitura>
}
