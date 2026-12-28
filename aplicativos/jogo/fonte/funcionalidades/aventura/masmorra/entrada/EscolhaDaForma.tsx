/** @file Pergunta feita antes do treino: jogar tocando na cena ou pelos botões. */
import { useEffect, useRef } from 'react'
import { Button, Card } from '@/compartilhado/componentes/interface'
import CenaEmPixel from '@/compartilhado/animacao/CenaEmPixel'
import Dedo from '@/funcionalidades/aventura/masmorra/treino/Dedo'
import type { FormaDeJogar } from './formaDeJogar'
import estilos from './EscolhaDaForma.module.css'

export default function EscolhaDaForma({ atual, aoEscolher, aoVoltar }: {
  atual: FormaDeJogar | null
  aoEscolher: (forma: FormaDeJogar) => void
  aoVoltar: () => void
}) {
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); titulo.current?.scrollIntoView({ block: 'center' }) }, [])
  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`} aria-labelledby="forma-de-jogar">
      <div className={estilos.topo}>
        <h2 ref={titulo} tabIndex={-1} id="forma-de-jogar" className="destaque-titulo">Como você quer jogar?</h2>
        {atual ? <Button variant="secondary" size="sm" onClick={aoVoltar}>Voltar</Button> : null}
      </div>
      <p className="atenuado">Um treino curto vem em seguida. Dá para trocar durante a expedição.</p>
      <div className={estilos.opcoes}>
        <Card className={estilos.opcao}>
          <div className={estilos.arte} aria-hidden="true"><CenaEmPixel cena="dun-liath" /><Dedo x={50} y={36} /></div>
          <div>
            <h3>Tocando na cena</h3>
            <p>Toque nas portas, nos objetos e nos inimigos.</p>
          </div>
          <Button variant="secondary" fullWidth aria-pressed={atual === 'toque'} onClick={() => aoEscolher('toque')}>Jogar tocando na cena</Button>
        </Card>
        <Card className={estilos.opcao}>
          <div className={estilos.arte} aria-hidden="true">
            <span className={estilos.lista}><b>Vasculhar barril</b><b>Entrar em combate</b><b>Abrir o baú</b></span><Dedo x={76} y={52} />
          </div>
          <div>
            <h3>Pelos botões</h3>
            <p>Escolha cada ação em uma lista. Bom também para teclado.</p>
          </div>
          <Button variant="secondary" fullWidth aria-pressed={atual === 'botoes'} onClick={() => aoEscolher('botoes')}>Jogar pelos botões</Button>
        </Card>
      </div>
    </section>
  )
}
