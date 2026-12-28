/** @file Quadro de Pedidos: cinco pedidos, três fecham o quadro. As regras e os pagamentos ficam no domínio. */
import { useState } from 'react'
import { atualizarQuadroDePedidos, CARTAS, descreverPedido, MORADORES_DOS_PEDIDOS, obterFalaDoMorador, obterSubstitutoDoPedido, pedidoEstaPronto, trocarPedidoDoQuadro } from '@paralaxe/conteudo'
import {
  calcularMoedasDoPedido, contarPedidosConcluidos, entregarPedido, fecharQuadro, MOEDAS_DO_QUADRO_SEM_CARTAS, obterAmizade, obterProgressoDoPedido, PEDIDOS_PARA_FECHAR, quadroPodeFechar, tipoDePacoteEstaNoMaximo,
  type ModoDoPedido, type PartidaLocal, type PedidoDoQuadro, type TipoDoPacote,
} from '@paralaxe/dominio'
import RetratoDoMorador from '@/funcionalidades/cidade/retratos/RetratoDoMorador'
import AmizadesDosMoradores, { Coracoes } from '@/funcionalidades/cidade/amizades/AmizadesDosMoradores'
import MiniaturaDaCriatura from '@/funcionalidades/aventura/caminhos/MiniaturaDaCriatura'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card, ProgressBar } from '@/compartilhado/componentes/interface'
import type { DestinoDoPasso } from '@/funcionalidades/guia/proximoPasso'
import HistoriasDosMoradores from '@/funcionalidades/cidade/missoes/HistoriasDosMoradores'
import { obterMissaoQueEspera, obterNomeDoMorador } from '@/funcionalidades/cidade/missoes/missoes'
import { obterIconeDoItem } from '@/compartilhado/apresentacao/iconesDosRecursos'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import { obterDestinoDoPedido } from './pedidos'
import estilos from './QuadroDePedidos.module.css'

const NOMES_DOS_PACOTES: Record<TipoDoPacote, string> = { oficio: 'Pacote de ofício', luta: 'Pacote de luta' }

function Assunto({ pedido }: { pedido: PedidoDoQuadro }) {
  if (pedido.modo === 'luta') return <span className={estilos.criatura}><MiniaturaDaCriatura idDoInimigo={pedido.alvo} /></span>
  const icone = pedido.modo === 'carta' ? 'livro-abrir' : pedido.modo === 'obra' ? 'reconstrucao' : obterIconeDoItem(pedido.alvo)
  return <IconeDoJogo icone={icone} tamanho={40} />
}

export function AtalhoDoQuadro({ partida, aoAbrir }: { partida: PartidaLocal; aoAbrir: () => void }) {
  if (!partida.pedidos?.pedidos.length) return null
  const feitos = contarPedidosConcluidos(partida)
  const prontos = partida.pedidos.pedidos.filter(pedido => pedidoEstaPronto(partida, pedido)).length
  const historia = obterMissaoQueEspera(partida)
  return (
    <Card appearance="soft" className={estilos.atalho}>
      <IconeDoJogo icone="quadro" tamanho={40} />
      <div>
        <h2>Quadro de Pedidos</h2>
        <p data-tom={quadroPodeFechar(partida) || prontos > 0 ? 'ganho' : undefined}>
          {quadroPodeFechar(partida) ? 'Escolha seu pacote de cartas' : prontos > 0 ? `${prontos} para entregar` : `${feitos} de ${PEDIDOS_PARA_FECHAR} feitos`}
        </p>
        {historia ? <p>{obterNomeDoMorador(historia.missao)} {historia.situacao === 'pronta' ? 'espera por você' : 'quer conversar'}</p> : null}
      </div>
      <Button variant="secondary" onClick={aoAbrir}>Ver pedidos</Button>
    </Card>
  )
}

export default function QuadroDePedidos({ partida, aoPersistir, aoIr }: {
  partida: PartidaLocal; aoPersistir: PersistirAlteracaoDaPartida; aoIr: (destino: DestinoDoPasso) => void
}) {
  const [ocupado, definirOcupado] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const estado = partida.pedidos
  if (!estado?.pedidos.length) return (
    <section className={estilos.tela}><h1 className="destaque-titulo">Quadro de Pedidos</h1><p>Vença o Lobo de Estrada, na Estrada Baixa, para abrir o quadro.</p></section>
  )

  const feitos = contarPedidosConcluidos(partida)
  const completo = quadroPodeFechar(partida)
  const primeiroPronto = completo ? undefined : estado.pedidos.find(pedido => pedidoEstaPronto(partida, pedido))?.modo

  async function executar(alterar: (atual: PartidaLocal) => PartidaLocal, mensagem?: string) {
    if (ocupado) return
    definirOcupado(true)
    definirErro(null)
    try { await aoPersistir(alterar, mensagem) }
    catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : 'Não foi possível atualizar o quadro.') }
    finally { definirOcupado(false) }
  }
  const agora = () => new Date().toISOString()
  const entregar = (modo: ModoDoPedido) => void executar(atual => entregarPedido(atual, modo, agora()))
  const trocar = (modo: ModoDoPedido) => void executar(atual => trocarPedidoDoQuadro(atual, modo, agora()))
  const fechar = (tipo: TipoDoPacote) => void executar(
    // O quadro seguinte já abre na mesma gravação.
    atual => atualizarQuadroDePedidos(fecharQuadro(atual, tipo, CARTAS, agora())),
    tipoDePacoteEstaNoMaximo(partida, tipo, CARTAS) ? `Você ganhou ${MOEDAS_DO_QUADRO_SEM_CARTAS} moedas. Um novo quadro abriu.` : `${NOMES_DOS_PACOTES[tipo]} guardado em Cartas. Um novo quadro abriu.`,
  )

  return (
    <section className={estilos.tela} aria-labelledby="titulo-pedidos">
      <header className="telaDoJogo-tituloDaSecao">
        <div><h1 id="titulo-pedidos" className="destaque-titulo">Quadro de Pedidos</h1></div>
        <p className={estilos.contador}>{Math.min(feitos, PEDIDOS_PARA_FECHAR)} de {PEDIDOS_PARA_FECHAR} feitos</p>
      </header>
      {erro ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
      {completo ? (
        <Card className={estilos.premio}>
          <img src="/arte/cartas/pacote-oficios.svg" alt="" />
          <div>
            <h2>Quadro completo</h2>
            <p>Escolha seu pacote. {feitos < estado.pedidos.length ? 'Os pedidos que faltam saem do quadro, então termine antes os que quiser.' : 'Um novo quadro abre em seguida.'}</p>
            <div className={estilos.escolhas}>
              {(['oficio', 'luta'] as const).map(tipo => (
                <Button key={tipo} variant="secondary" loading={ocupado} onClick={() => fechar(tipo)}
                  icon={<IconeDoJogo icone={tipo === 'luta' ? 'espada-longa' : 'picareta'} tamanho={32} />}>
                  {NOMES_DOS_PACOTES[tipo]}{tipoDePacoteEstaNoMaximo(partida, tipo, CARTAS) ? `: ${MOEDAS_DO_QUADRO_SEM_CARTAS} moedas` : ''}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      ) : <p className="atenuado">Faça três pedidos e escolha um pacote de cartas. Sem prazo.</p>}
      <ul className={estilos.lista}>
        {estado.pedidos.map(pedido => {
          const { nome } = MORADORES_DOS_PEDIDOS[pedido.modo]
          const progresso = obterProgressoDoPedido(partida, pedido)
          const pronto = pedidoEstaPronto(partida, pedido)
          const { acao, destino } = obterDestinoDoPedido(partida, pedido)
          return (
            <li key={pedido.modo}><Card appearance="soft" className={estilos.pedido} data-concluido={pedido.concluido || undefined}>
              <div className={estilos.morador}>
                <RetratoDoMorador modo={pedido.modo} />
                <div><p><strong>{nome}</strong><Coracoes nivel={obterAmizade(partida, pedido.modo).nivel} /></p><span>{obterFalaDoMorador(partida, pedido.modo)}</span></div>
              </div>
              <div className={estilos.objetivo}>
                <Assunto pedido={pedido} />
                <h2>{descreverPedido(pedido)}</h2>
              </div>
              <div className={estilos.progresso}>
                <ProgressBar label={`Progresso do pedido de ${nome}`} value={progresso} max={pedido.quantidade} />
                <span>{progresso}/{pedido.quantidade}</span>
              </div>
              {pedido.concluido ? <p className={estilos.feito} data-tom="ganho">✓ Feito · {pedido.moedas} moedas recebidas</p> : <>
                <p className={estilos.paga}><IconeDoJogo icone="coroa-moeda" tamanho={20} />{calcularMoedasDoPedido(partida, pedido)} moedas</p>
                <div className={estilos.acoes}>
                  {pronto
                    ? <Button variant={pedido.modo === primeiroPronto ? 'primary' : 'secondary'} loading={ocupado} onClick={() => entregar(pedido.modo)}>Entregar</Button>
                    : <Button variant="secondary" onClick={() => aoIr(destino)}>{acao}</Button>}
                  {!completo && obterSubstitutoDoPedido(partida, pedido.modo)
                    ? <Button variant="ghost" disabled={ocupado} aria-label={`Trocar o pedido de ${nome}`} onClick={() => trocar(pedido.modo)}>Trocar</Button> : null}
                </div>
              </>}
            </Card></li>
          )
        })}
      </ul>
      <HistoriasDosMoradores partida={partida} aoPersistir={aoPersistir} aoIr={aoIr} />
      <AmizadesDosMoradores partida={partida} />
      <p className="atenuado">Nas entregas, vale o que está na bolsa e no banco. {estado.trocaUsada ? 'Você já usou a troca deste quadro.' : 'Você pode trocar um pedido por quadro, de graça.'}</p>
    </section>
  )
}
