/** @file Vida Real: a pessoa conta o que fez hoje e recebe XP. Limites e valores ficam no domínio. */
import { useEffect, useRef, useState } from 'react'
import { ATIVIDADES_DA_VIDA_REAL, DURACOES_DA_VIDA_REAL, type AtividadeDaVidaReal } from '@paralaxe/conteudo'
import {
  ANIMO_DE_UMA_NOITE_DE_SONO, ANIMO_MAXIMO, MINUTOS_DE_VIDA_REAL_POR_DIA, obterAnimo, obterDiaLocal, obterMinutosRestantes, obterVidaReal, obterXpDaVidaReal, registrarSono, registrarVidaReal,
  type DestinoDaVidaReal, type PartidaLocal,
} from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card, ProgressBar } from '@/compartilhado/componentes/interface'
import { CenaDoOficio } from '@/funcionalidades/atividades/CenaDoOficio'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import { rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import { iconeDeProfissaoPorId } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { celebrar } from '@/compartilhado/animacao/eventosDeVida'
import { lerNivelDoDestino, preverNivelDoDestino, sugerirDestino, type NivelDoDestino } from './nivelDoDestino'
import estilos from './TelaDaVidaReal.module.css'

const formatar = (numero: number) => numero.toLocaleString('pt-BR')
const nomearDestino = (destino: DestinoDaVidaReal) => destino === 'heroi' ? 'Herói' : rotulosDasProfissoes[destino]
const descreverGanho = (destino: DestinoDaVidaReal, minutos: number) =>
  `+${formatar(obterXpDaVidaReal(destino, minutos))} XP ${destino === 'heroi' ? 'para o herói' : `em ${rotulosDasProfissoes[destino]}`}`

function Nivel({ destino, antes, depois }: { destino: DestinoDaVidaReal; antes: NivelDoDestino; depois: NivelDoDestino }) {
  const subiu = depois.nivel > antes.nivel
  return (
    <div className={estilos.nivel}>
      <IconeDoJogo icone={destino === 'heroi' ? 'elmo-barbuta' : iconeDeProfissaoPorId[destino]} tamanho={32} />
      <div>
        <p><strong data-tom={subiu ? 'ganho' : undefined}>Nível {antes.nivel}{subiu ? ` → ${depois.nivel}` : ''}</strong><span>{depois.xpParaSubir ? `${formatar(depois.xp)} de ${formatar(depois.xpParaSubir)} XP` : 'Nível máximo'}</span></p>
        <ProgressBar label={`Progresso de ${nomearDestino(destino)} para o próximo nível`} value={depois.xpParaSubir ? depois.xp : 1} max={depois.xpParaSubir ?? 1} />
      </div>
    </div>
  )
}

interface Recebido { destino: DestinoDaVidaReal; minutos: number; antes: NivelDoDestino; depois: NivelDoDestino }

export function AtalhoDaVidaReal({ partida, aoAbrir }: { partida: PartidaLocal; aoAbrir: () => void }) {
  const restantes = obterMinutosRestantes(partida, obterDiaLocal(new Date()))
  return (
    <Card appearance="soft" className={estilos.atalho}>
      <IconeDoJogo icone="vida-real" tamanho={40} />
      <div><h2>Vida Real</h2><p>{restantes > 0 ? restantes < MINUTOS_DE_VIDA_REAL_POR_DIA ? `Ainda cabem ${restantes} min hoje.` : 'Fez algo hoje? Ganhe XP.' : 'Tudo recebido por hoje.'}</p></div>
      <Button variant="secondary" onClick={aoAbrir}>Abrir</Button>
    </Card>
  )
}

export default function TelaDaVidaReal({ partida, aoPersistir, aoVoltar }: { partida: PartidaLocal; aoPersistir: PersistirAlteracaoDaPartida; aoVoltar: () => void }) {
  const { executar, pendente, mensagem: erro, limparMensagem } = useAcaoAssincrona()
  const [atividade, definirAtividade] = useState<AtividadeDaVidaReal | null>(null)
  const [destino, definirDestino] = useState<DestinoDaVidaReal>('heroi')
  const [recebido, definirRecebido] = useState<Recebido | null>(null)
  const [duracao, definirDuracao] = useState<number>(DURACOES_DA_VIDA_REAL[0])
  const topo = useRef<HTMLElement>(null)
  useEffect(() => { topo.current?.scrollIntoView({ block: 'start' }) }, [])

  // No celular o cartão nasce abaixo da dobra.
  const cartao = useRef<HTMLDivElement>(null)
  useEffect(() => { if (atividade) cartao.current?.scrollIntoView({ block: 'nearest' }) }, [atividade])
  // O botão tocado some junto com a escolha: o foco segue para o resultado.
  const resultado = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!recebido) return
    resultado.current?.focus({ preventScroll: true })
    resultado.current?.scrollIntoView({ block: 'nearest' })
    celebrar(resultado.current, 'conquista')
  }, [recebido])

  const dia = obterDiaLocal(new Date())
  const { minutos: usados, animoRecebido } = obterVidaReal(partida, dia)
  const restantes = obterMinutosRestantes(partida, dia)
  const aceitos = Math.min(duracao, restantes)
  const animoCheio = obterAnimo(partida).pontos >= ANIMO_MAXIMO

  function escolher(proxima: AtividadeDaVidaReal) {
    limparMensagem()
    definirRecebido(null)
    definirAtividade(proxima)
    definirDestino(sugerirDestino(partida, proxima))
  }
  // O dia é lido de novo ao gravar: a tela pode ter passado da meia-noite aberta.
  const receber = () => void executar(async () => {
    const agora = new Date()
    const hoje = obterDiaLocal(agora)
    let ganho: Recebido | null = null
    await aoPersistir(atual => {
      const proxima = registrarVidaReal(atual, destino, duracao, hoje, agora.toISOString())
      ganho = { destino, minutos: obterVidaReal(proxima, hoje).minutos - obterVidaReal(atual, hoje).minutos, antes: lerNivelDoDestino(atual, destino), depois: lerNivelDoDestino(proxima, destino) }
      return proxima
    })
    definirRecebido(ganho)
    definirAtividade(null)
  })
  const receberSono = () => void executar(async () => {
    const agora = new Date()
    await aoPersistir(atual => registrarSono(atual, obterDiaLocal(agora), agora.toISOString()), 'Você acordou com mais Ânimo.')
  })

  return (
    <section ref={topo} className={estilos.tela} aria-labelledby="titulo-vida-real">
      <nav className="trilha-navegacao" aria-label="Voltar"><Button variant="ghost" size="sm" onClick={aoVoltar}><span aria-hidden="true">←</span> Atividades</Button></nav>
      <header className="telaDoJogo-tituloDaSecao"><div><h1 id="titulo-vida-real" className="destaque-titulo">Vida Real</h1></div></header>
      <p className="atenuado">Conte o que você fez hoje e receba XP. O jogo confia em você.</p>
      <div className={estilos.limite}>
        <ProgressBar label="Minutos usados hoje" value={usados} max={MINUTOS_DE_VIDA_REAL_POR_DIA} />
        <span>{usados} de {MINUTOS_DE_VIDA_REAL_POR_DIA} min hoje</span>
      </div>
      {erro ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
      {recebido ? (
        <div ref={resultado} tabIndex={-1} role="status" className={estilos.cartao}><Card className={estilos.resultado}>
          {recebido.destino === 'heroi' ? null : <CenaDoOficio profissao={recebido.destino} legenda="" emAtividade />}
          <div>
            <h2 data-tom="ganho">{descreverGanho(recebido.destino, recebido.minutos)}</h2>
            <Nivel destino={recebido.destino} antes={recebido.antes} depois={recebido.depois} />
          </div>
        </Card></div>
      ) : null}
      {restantes > 0 ? <>
        <div className={estilos.grade} role="group" aria-label="O que você fez">
          {ATIVIDADES_DA_VIDA_REAL.map(opcao => (
            <Button key={opcao.id} variant="ghost" className={estilos.quadrado} aria-pressed={atividade?.id === opcao.id} disabled={pendente} onClick={() => escolher(opcao)}>
              <IconeDoJogo icone={`vida-${opcao.id}`} tamanho={48} />
              <span>{opcao.nome}</span>
            </Button>
          ))}
        </div>
        {atividade ? (
          <div ref={cartao} className={estilos.cartao}><Card className={estilos.escolha}>
            <h2>{atividade.nome}</h2>
            <div role="group" aria-labelledby="vida-real-tempo">
              <h3 id="vida-real-tempo">Quanto tempo</h3>
              <div className={estilos.opcoes}>
                {DURACOES_DA_VIDA_REAL.map(minutos => <Button key={minutos} variant="filter" aria-pressed={duracao === minutos} onClick={() => definirDuracao(minutos)}>{minutos} min{minutos === MINUTOS_DE_VIDA_REAL_POR_DIA ? ' ou mais' : ''}</Button>)}
              </div>
            </div>
            {atividade.destinos.length > 1 ? (
              <div role="group" aria-labelledby="vida-real-destino">
                <h3 id="vida-real-destino">Quem ganha o XP</h3>
                <div className={estilos.opcoes}>
                  {atividade.destinos.map(opcao => <Button key={opcao} variant="filter" aria-pressed={destino === opcao} onClick={() => definirDestino(opcao)}>{nomearDestino(opcao)}</Button>)}
                </div>
              </div>
            ) : null}
            <p className={estilos.ganho} aria-live="polite">
              <strong data-tom="ganho">{descreverGanho(destino, aceitos)}</strong>
              {aceitos < duracao ? <span className="atenuado">Contam os {aceitos} min que faltam para o limite de hoje.</span> : null}
            </p>
            <Nivel destino={destino} antes={lerNivelDoDestino(partida, destino)} depois={preverNivelDoDestino(partida, destino, aceitos, dia)} />
            <Button variant="primary" loading={pendente} onClick={receber}>Receber</Button>
          </Card></div>
        ) : null}
      </> : <Card appearance="soft"><p>Você já recebeu tudo por hoje. O limite renova à meia-noite.</p></Card>}
      <Card appearance="soft" className={estilos.atalho}>
        <IconeDoJogo icone="vida-sono" tamanho={40} />
        <div><h2>Dormiu bem?</h2><p>{animoRecebido ? 'Ânimo de hoje recebido.' : animoCheio ? 'Seu Ânimo está cheio. Use um pouco e volte.' : `+${ANIMO_DE_UMA_NOITE_DE_SONO} de Ânimo, uma vez por dia.`}</p></div>
        {animoRecebido || animoCheio ? null : <Button variant="secondary" disabled={pendente} onClick={receberSono}>Dormi bem</Button>}
      </Card>
      <p className="atenuado">O que você fez não é gravado, só os minutos usados no dia.</p>
    </section>
  )
}
