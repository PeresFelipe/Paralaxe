/** @file Janela das conversas com Mira: o que acontece, a resposta da pessoa, a reação dela e, uma vez, a lição da luta em dupla. */
import { useEffect, useId, useRef, useState } from 'react'
import type { ConversaComMira as Conversa, RespostaAMira } from '@paralaxe/conteudo'
import { Button, Modal } from '@/compartilhado/componentes/interface'
import RetratoDoMorador from '@/funcionalidades/cidade/retratos/RetratoDoMorador'
import estilos from './ConversaComMira.module.css'

/** Sem `aoFechar`, a conversa só termina com uma resposta: na masmorra, ela decide quem está ao lado do herói. */
export default function ConversaComMira({ conversa, aoTerminar, aoFechar }: {
  conversa: Conversa; aoTerminar: (resposta: RespostaAMira) => Promise<void>; aoFechar?: () => void
}) {
  const tituloId = useId()
  const [resposta, definirResposta] = useState<RespostaAMira | null>(null)
  const [ocupado, definirOcupado] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => { titulo.current?.focus() }, [resposta])

  async function terminar(escolhida: RespostaAMira) {
    if (ocupado) return
    definirOcupado(true)
    definirErro(null)
    try { await aoTerminar(escolhida) }
    catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : 'Não foi possível salvar a conversa.') }
    finally { definirOcupado(false) }
  }
  const responder = (escolhida: RespostaAMira) => escolhida.reacao.length || conversa.licao ? definirResposta(escolhida) : void terminar(escolhida)

  return (
    <Modal className={estilos.janela} labelledBy={tituloId} onClose={() => { if (!resposta && !ocupado) aoFechar?.() }} data-conversa-com-mira>
      <header className={estilos.cabecalho}>
        {conversa.presente ? <RetratoDoMorador modo="mira" grande /> : null}
        <div><h2 id={tituloId} ref={titulo} tabIndex={-1}>{conversa.titulo}</h2>{conversa.presente ? <p>Mira</p> : null}</div>
        {aoFechar && !resposta ? <Button variant="secondary" size="sm" onClick={aoFechar}>Fechar</Button> : null}
      </header>
      <div className={estilos.texto}>{(resposta?.reacao ?? conversa.linhas).map(linha => <p key={linha}>{linha}</p>)}</div>
      {resposta && conversa.licao ? <section className={estilos.licao}>
        <h3>{conversa.licao.titulo}</h3>
        <ul>{conversa.licao.pontos.map(ponto => <li key={ponto}>{ponto}</li>)}</ul>
      </section> : null}
      {erro ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
      <div className={estilos.respostas}>
        {resposta ? <Button variant="primary" fullWidth loading={ocupado} onClick={() => void terminar(resposta)}>Continuar</Button>
          : conversa.respostas.map(opcao => <Button key={opcao.id} variant="secondary" fullWidth disabled={ocupado} onClick={() => responder(opcao)}>{opcao.texto}</Button>)}
      </div>
    </Modal>
  )
}
