/** @file Histórias dos moradores dentro do Quadro de Pedidos: um cartão por morador e a janela da conversa. */
import { useId, useState } from 'react'
import { descreverPedido, MISSOES, MORADORES_DOS_PEDIDOS } from '@paralaxe/conteudo'
import {
  concluirCapitulo, contarCapitulosConcluidos, obterProgressoDoPedido, obterSituacaoDaMissao, obterTarefaDaMissao, responderNaMissao,
  type DefinicaoDaMissao, type PartidaLocal,
} from '@paralaxe/dominio'
import { Button, Card, Modal, ProgressBar } from '@/compartilhado/componentes/interface'
import type { DestinoDoPasso } from '@/funcionalidades/guia/proximoPasso'
import { obterDestinoDoPedido } from '@/funcionalidades/cidade/pedidos/pedidos'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import { obterNomeDoMorador } from './missoes'
import estilos from './HistoriasDosMoradores.module.css'

/** A conversa do capítulo que começa, o desfecho do que terminou ou tudo o que já aconteceu. */
type Janela = { missao: DefinicaoDaMissao; tipo: 'conversa' | 'desfecho' | 'lembrancas' }

function Retrato({ missao }: { missao: DefinicaoDaMissao }) {
  return <img className={estilos.retrato} src={`/arte/mapa-da-cidade/${MORADORES_DOS_PEDIDOS[missao.morador].figura}.png`} alt="" />
}

function JanelaDaHistoria({ partida, janela: { missao, tipo }, ocupado, erro, aoResponder, aoFechar }: {
  partida: PartidaLocal; janela: Janela; ocupado: boolean; erro: string | null; aoResponder: (resposta: string) => void; aoFechar: () => void
}) {
  const tituloId = useId()
  const nome = obterNomeDoMorador(missao)
  const concluidos = contarCapitulosConcluidos(partida, missao.id)
  const indice = tipo === 'desfecho' ? concluidos - 1 : concluidos
  const capitulo = missao.capitulos[indice]
  return (
    <Modal className={estilos.janela} labelledBy={tituloId} onClose={aoFechar}>
      <header className={estilos.cabecalho}>
        <Retrato missao={missao} />
        <div><h2 id={tituloId}>{tipo === 'lembrancas' ? `A história de ${nome}` : capitulo?.titulo}</h2><p>{nome}</p></div>
        <Button variant="ghost" size="sm" onClick={aoFechar}>Fechar</Button>
      </header>
      {tipo === 'lembrancas' ? missao.capitulos.slice(0, concluidos).map(item => (
        <section key={item.titulo} className={estilos.texto}><h3>{item.titulo}</h3>{item.desfecho(partida).map(linha => <p key={linha}>{linha}</p>)}</section>
      )) : capitulo ? <>
        <div className={estilos.texto}>
          {(tipo === 'conversa' ? capitulo.conversa : capitulo.desfecho)(partida).map(linha => <p key={linha}>{linha}</p>)}
        </div>
        {erro ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
        {tipo === 'conversa' ? <div className={estilos.respostas}>
          {capitulo.respostas.map(({ id, texto }) => <Button key={id} variant="secondary" fullWidth disabled={ocupado} onClick={() => aoResponder(id)}>{texto}</Button>)}
        </div> : <>
          <p className={estilos.ganho} data-tom="ganho">Você ganhou {capitulo.moedas} moedas{capitulo.pacote ? ' e um pacote de cartas' : ''}.</p>
          <Button variant="primary" fullWidth autoFocus onClick={aoFechar}>Continuar</Button>
        </>}
      </> : null}
    </Modal>
  )
}

export default function HistoriasDosMoradores({ partida, aoPersistir, aoIr }: {
  partida: PartidaLocal; aoPersistir: PersistirAlteracaoDaPartida; aoIr: (destino: DestinoDoPasso) => void
}) {
  const [janela, definirJanela] = useState<Janela | null>(null)
  const [ocupado, definirOcupado] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const abertas = MISSOES.map(missao => ({ missao, situacao: obterSituacaoDaMissao(partida, missao) })).filter(({ situacao }) => situacao !== 'fechada')
  if (!abertas.length) return null

  async function executar(alterar: (atual: PartidaLocal) => PartidaLocal, seguinte: Janela | null) {
    if (ocupado) return
    definirOcupado(true)
    definirErro(null)
    try { await aoPersistir(alterar); definirJanela(seguinte) }
    catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : 'Não foi possível continuar a história.') }
    finally { definirOcupado(false) }
  }
  function abrir(seguinte: Janela | null) { definirErro(null); definirJanela(seguinte) }
  const agora = () => new Date().toISOString()

  return (
    <section className={estilos.raiz} aria-labelledby="titulo-historias">
      <h2 id="titulo-historias">Histórias dos moradores</h2>
      {erro && !janela ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
      <ul className={estilos.lista}>
        {abertas.map(({ missao, situacao }) => {
          const nome = obterNomeDoMorador(missao)
          const concluidos = contarCapitulosConcluidos(partida, missao.id)
          const tarefa = obterTarefaDaMissao(partida, missao)
          const ida = tarefa && situacao === 'tarefa' ? obterDestinoDoPedido(partida, tarefa) : null
          const progresso = tarefa ? obterProgressoDoPedido(partida, tarefa) : 0
          return (
            <li key={missao.id}><Card appearance="soft" className={estilos.cartao}>
              <div className={estilos.morador}>
                <Retrato missao={missao} />
                <div>
                  <h3>{missao.capitulos[concluidos]?.titulo ?? `A história de ${nome}`}</h3>
                  <p>{nome} · {situacao === 'concluida' ? 'Concluída' : `Capítulo ${concluidos + 1} de ${missao.capitulos.length}`}</p>
                </div>
              </div>
              {tarefa ? <>
                <p>{descreverPedido(tarefa)}</p>
                <div className={estilos.progresso}>
                  <ProgressBar label={`Progresso da tarefa de ${nome}`} value={progresso} max={tarefa.quantidade} /><span>{progresso}/{tarefa.quantidade}</span>
                </div>
              </> : situacao === 'conversa' ? <p>{nome} quer falar com você.</p> : null}
              <div className={estilos.acoes}>
                {situacao === 'conversa' ? <Button variant="secondary" onClick={() => abrir({ missao, tipo: 'conversa' })}>Conversar</Button> : null}
                {ida ? <Button variant="secondary" onClick={() => aoIr(ida.destino)}>{ida.acao}</Button> : null}
                {situacao === 'pronta' ? <Button variant="secondary" loading={ocupado}
                  onClick={() => void executar(atual => concluirCapitulo(atual, missao, agora()), { missao, tipo: 'desfecho' })}>Concluir capítulo</Button> : null}
                {concluidos > 0 ? <Button variant={situacao === 'concluida' ? 'secondary' : 'ghost'} aria-label={`Relembrar a história de ${nome}`} onClick={() => abrir({ missao, tipo: 'lembrancas' })}>Relembrar</Button> : null}
              </div>
            </Card></li>
          )
        })}
      </ul>
      {janela ? <JanelaDaHistoria partida={partida} janela={janela} ocupado={ocupado} erro={erro} aoFechar={() => abrir(null)}
        aoResponder={resposta => void executar(atual => responderNaMissao(atual, janela.missao, resposta, agora()), null)} /> : null}
    </section>
  )
}
