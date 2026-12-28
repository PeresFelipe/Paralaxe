/** @file Painel de uso do jogo: quem está online, tempo por tela, tutorial e retorno. O servidor só o entrega para a conta autorizada. */
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Button, Card, Recolhivel } from '@/compartilhado/componentes/interface'
import { criarServidorDaConta } from '@/funcionalidades/conta/servidorDaConta'
import type { DadosDoPainel } from './contratoDaMedicao'
import { mostrarData, mostrarNumero, mostrarParte, mostrarTempo, PERIODOS, resumirPainel, type Periodo } from './resumoDoPainel'
import estilos from './PainelDeObservacao.module.css'

const ATUALIZAR_A_CADA_MS = 60_000
type Resumo = ReturnType<typeof resumirPainel>
const medida = (nome: string, valor: number) => ({ [nome]: `${valor * 100}%` }) as CSSProperties

function Numero({ rotulo, valor, detalhe }: { rotulo: string; valor: string; detalhe?: string }) {
  return <div className={estilos.numero}><dt>{rotulo}</dt><dd><strong>{valor}</strong>{detalhe ? <span>{detalhe}</span> : null}</dd></div>
}
function Quadro({ titulo, explicacao, children }: { titulo: string; explicacao?: string; children: ReactNode }) {
  return <Card as="section" appearance="soft" className={estilos.quadro}><h2>{titulo}</h2>{explicacao ? <p className={estilos.explicacao}>{explicacao}</p> : null}{children}</Card>
}
const Vazio = ({ children = 'Nada contado neste período.' }: { children?: string }) => <p className={estilos.explicacao}>{children}</p>

/** Nome, número e barra na mesma linha: a lista já é a versão em texto do gráfico. */
function Barras({ itens }: { itens: readonly { nome: string; valor: string; detalhe?: string; parte: number }[] }) {
  if (!itens.length) return <Vazio />
  return (
    <ul className={estilos.barras}>
      {itens.map(({ nome, valor, detalhe, parte }) => (
        <li key={nome}>
          <span>{nome}{detalhe ? <small>{detalhe}</small> : null}</span><strong>{valor}</strong>
          <i aria-hidden="true" style={medida('--parte', parte)} />
        </li>
      ))}
    </ul>
  )
}

function PessoasPorDia({ porDia }: { porDia: Resumo['porDia'] }) {
  const [escolhido, definirEscolhido] = useState<string | null>(null)
  const maior = Math.max(...porDia.map(dia => dia.pessoas), 1)
  const { data, pessoas, visitas, novos } = porDia.find(dia => dia.data === escolhido) ?? porDia.at(-1)!
  return <>
    <p className={estilos.leitura}><strong>{mostrarNumero(pessoas)} {pessoas === 1 ? 'pessoa' : 'pessoas'}</strong> em {mostrarData(data)}: {mostrarNumero(novos)} {novos === 1 ? 'nova' : 'novas'}, {mostrarNumero(visitas)} {visitas === 1 ? 'visita' : 'visitas'}</p>
    <div className={estilos.grafico} aria-hidden="true">
      <span className={estilos.topo}>{mostrarNumero(maior)}</span>
      <div className={estilos.colunas} onPointerLeave={() => definirEscolhido(null)}>
        {porDia.map(dia => <span key={dia.data} data-escolhido={dia.data === data || undefined} onPointerEnter={() => definirEscolhido(dia.data)}><i style={medida('--altura', dia.pessoas / maior)} /></span>)}
      </div>
      <span className={estilos.datas}><span>{mostrarData(porDia[0]!.data)}</span><span>Hoje</span></span>
    </div>
    <Recolhivel titulo="Ver em tabela">
      <table className={estilos.tabela}>
        <thead><tr><th scope="col">Dia</th><th scope="col">Pessoas</th><th scope="col">Novas</th><th scope="col">Visitas</th></tr></thead>
        <tbody>{porDia.toReversed().map(dia => <tr key={dia.data}><th scope="row">{mostrarData(dia.data)}</th><td>{mostrarNumero(dia.pessoas)}</td><td>{mostrarNumero(dia.novos)}</td><td>{mostrarNumero(dia.visitas)}</td></tr>)}</tbody>
      </table>
    </Recolhivel>
  </>
}

export function QuadrosDoPainel({ dados, periodo }: { dados: DadosDoPainel; periodo: Periodo }) {
  const resumo = useMemo(() => resumirPainel(dados, periodo), [dados, periodo])
  const emFatias = (fatias: Resumo['aparelhos']) => fatias.map(({ nome, total, parte }) => ({ nome, valor: mostrarNumero(total), detalhe: mostrarParte(parte), parte }))
  const maiorTempo = resumo.telas[0]?.segundos ?? 1
  return <>
    {dados.cheio ? <p className={estilos.aviso} role="status">A contagem de hoje chegou ao limite diário e parou. O jogo e o save seguem normais, e ela volta amanhã.</p> : null}
    <dl className={estilos.numeros}>
      <Numero rotulo="Online agora" valor={mostrarNumero(dados.online.total)} />
      <Numero rotulo="Pessoas hoje" valor={mostrarNumero(resumo.hoje.pessoas)} detalhe={`${mostrarNumero(resumo.hoje.novos)} ${resumo.hoje.novos === 1 ? 'nova' : 'novas'}`} />
      <Numero rotulo="Tempo por visita" valor={mostrarTempo(resumo.tempoPorVisita)} detalhe={`em ${periodo} dias`} />
    </dl>
    <div className={estilos.quadros}>
      <Quadro titulo="Pessoas por dia" explicacao="Cada navegador ou aplicativo conta como uma pessoa."><PessoasPorDia porDia={resumo.porDia} /></Quadro>
      <Quadro titulo="Onde estão agora" explicacao="Quem deu sinal nos últimos 6 minutos.">
        {resumo.online.length ? <Barras itens={resumo.online.map(({ nome, total }) => ({ nome, valor: mostrarNumero(total), parte: total / dados.online.total }))} /> : <Vazio>Ninguém online agora.</Vazio>}
      </Quadro>
      <Quadro titulo="Tempo por tela" explicacao="Total no período e média de cada vez que a tela foi aberta.">
        <Barras itens={resumo.telas.map(({ nome, segundos, media, parte }) => ({ nome, valor: mostrarTempo(segundos), detalhe: `${mostrarParte(parte)} do tempo, ${mostrarTempo(media)} por vez`, parte: segundos / maiorTempo }))} />
      </Quadro>
      <Quadro titulo="Tutorial" explicacao="Quantas pessoas novas chegaram a cada passo.">
        {resumo.tutorial[0]!.total ? <Barras itens={emFatias(resumo.tutorial)} /> : <Vazio>Ninguém começou o tutorial neste período.</Vazio>}
      </Quadro>
      <Quadro titulo="Quem voltou" explicacao="Das pessoas novas, quantas abriram o jogo exatamente nesse dia.">
        <dl className={estilos.numeros}>
          {resumo.retorno.map(({ depois, novos, voltaram, parte }) => <Numero key={depois} rotulo={depois === 1 ? '1 dia depois' : `${depois} dias`}
            valor={novos ? mostrarParte(parte) : '–'} detalhe={novos ? `${mostrarNumero(voltaram)} de ${mostrarNumero(novos)}` : 'sem dados'} />)}
        </dl>
      </Quadro>
      <Quadro titulo="Aparelho"><Barras itens={emFatias(resumo.aparelhos)} /></Quadro>
      <Quadro titulo="Como entraram"><Barras itens={emFatias(resumo.entrada)} /></Quadro>
      <Quadro titulo="Versão do jogo"><Barras itens={emFatias(resumo.versoes)} /></Quadro>
      <Quadro titulo="Erros por tela">{resumo.erros.length ? <Barras itens={emFatias(resumo.erros)} /> : <Vazio>Nenhum erro neste período.</Vazio>}</Quadro>
    </div>
  </>
}

export default function PainelDeObservacao({ aoVoltar }: { aoVoltar: () => void }) {
  const servidor = useMemo(() => criarServidorDaConta(), [])
  const [dados, definirDados] = useState<DadosDoPainel | null>(null)
  const [atualizadoAs, definirAtualizadoAs] = useState('')
  const [erro, definirErro] = useState<string | null>(null)
  const [periodo, definirPeriodo] = useState<Periodo>(7)
  const atualizar = useCallback(() => servidor.painel().then(novos => {
    definirDados(novos)
    definirErro(null)
    definirAtualizadoAs(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))
  }, () => definirErro('Não foi possível buscar os números agora.')), [servidor])

  useEffect(() => {
    void atualizar()
    const relogio = window.setInterval(() => { if (document.visibilityState === 'visible') void atualizar() }, ATUALIZAR_A_CADA_MS)
    return () => window.clearInterval(relogio)
  }, [atualizar])

  return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="painel-titulo">
      <nav className="trilha-navegacao" aria-label="Voltar"><Button variant="ghost" size="sm" autoFocus onClick={aoVoltar}><span aria-hidden="true">←</span> Configurações</Button></nav>
      <h1 className="destaque-titulo" id="painel-titulo">Observação</h1>
      <div className={estilos.controles}>
        <div className={estilos.periodos} role="group" aria-label="Período">
          {PERIODOS.map(dias => <Button key={dias} variant="tab" aria-pressed={periodo === dias} onClick={() => definirPeriodo(dias)}>{dias} dias</Button>)}
        </div>
        <Button variant="secondary" onClick={() => { void atualizar() }}>Atualizar</Button>
        {atualizadoAs ? <p className={estilos.explicacao}>Atualizado às {atualizadoAs}</p> : null}
      </div>
      {erro ? <p className={estilos.aviso} role="alert">{erro}</p> : null}
      {dados ? <QuadrosDoPainel dados={dados} periodo={periodo} /> : erro ? null : <p role="status">Buscando os números…</p>}
    </section>
  )
}
