/** @file Tutorial jogável de cada forma de jogar. Usa a própria bancada da masmorra sobre uma cópia descartável da partida. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import BancadaDaMasmorra from '@/funcionalidades/aventura/masmorra/BancadaDaMasmorra'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import { NOMES_DAS_FORMAS, type FormaDeJogar } from '@/funcionalidades/aventura/masmorra/entrada/formaDeJogar'
import { criarPartidaDeTreino, obterPassoDoTreino, terminouOTreino, TOTAL_DE_PASSOS, type MomentoDoTreino } from './treino'
import estilos from './TreinoDaMasmorra.module.css'

export default function TreinoDaMasmorra({ partida, forma, aoTerminar, aoTrocar }: {
  partida: PartidaLocal
  forma: FormaDeJogar
  aoTerminar: () => void
  aoTrocar: () => void
}) {
  const [copia, definirCopia] = useState(() => criarPartidaDeTreino(partida, new Date().toISOString()))
  const atual = useRef(copia)
  const conclusao = useRef<HTMLHeadingElement>(null)
  const terminou = terminouOTreino(copia)
  useEffect(() => { if (terminou) conclusao.current?.focus() }, [terminou])

  const alterar = useCallback<PersistirAlteracaoDaPartida>(async mudar => {
    const proxima = mudar(atual.current)
    // Uma derrota encerraria a expedição; no treino, ela só recomeça.
    atual.current = proxima.masmorra.expedicaoAtiva ? proxima : criarPartidaDeTreino(partida, new Date().toISOString())
    definirCopia(atual.current)
    return atual.current
  }, [partida])
  const preparar = useCallback(async () => atual.current, [])

  if (terminou) return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="treino-concluido">
      <Card className={estilos.conclusao}>
        <h2 ref={conclusao} tabIndex={-1} id="treino-concluido" className="destaque-titulo">Você está pronto</h2>
        <ul>
          <li>Armadilhas e decisões importantes sempre aparecem em botões.</li>
          <li>Se perder uma luta, você perde o que achou na expedição.</li>
          <li>Quando surgir a opção de sair em segurança, dá para voltar e guardar tudo.</li>
        </ul>
        <div className={estilos.acoes}>
          <Button variant="primary" onClick={aoTerminar}>Começar a expedição</Button>
          <Button variant="secondary" onClick={aoTrocar}>Trocar a forma de jogar</Button>
        </div>
      </Card>
    </section>
  )

  const orientar = (momento: MomentoDoTreino) => {
    const passo = obterPassoDoTreino(momento)
    return {
      alvo: passo.alvo,
      faixa: (
        <Card as="section" className={estilos.faixa} aria-label="Treino">
          <div className={estilos.topo}>
            <p>Treino: {NOMES_DAS_FORMAS[momento.forma].toLowerCase()} · {passo.numero} de {TOTAL_DE_PASSOS}</p>
            <Button variant="ghost" size="sm" onClick={aoTerminar}>Pular treino</Button>
          </div>
          <div aria-live="polite">
            <h2>{passo.titulo}</h2>
            <p>{passo.texto}{passo.numero === 1 ? ' Nada do treino é gasto nem guardado.' : ''}</p>
          </div>
        </Card>
      ),
    }
  }
  return <BancadaDaMasmorra partida={copia} prepararRisco={preparar} aoAlterarPartida={alterar} forma={forma} orientar={orientar} />
}
