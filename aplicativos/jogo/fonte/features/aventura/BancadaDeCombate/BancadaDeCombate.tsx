/**
 * @file Duelo contra o Lobo de Estrada: preparo, luta em cena e prêmio, sempre no mesmo palco.
 * O domínio calcula a luta; a cena e as barras só mostram o registro. Erguer a guarda é opcional.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { catalogoDeCombate } from '@/services/combateDaEstrada'
import { IconeDoJogo } from '@/components/jogo'
import { Button, Card } from '@/components/ui'
import { obterTecnicaEmUso } from '@/estrada/acontecimentos'
import type { ControleDaEstrada } from '@/estrada/motorDoDuelo'
import PalcoDaEstrada from '@/estrada/PalcoDaEstrada'
import estilos from '@/estrada/estrada.module.css'
import { BotaoDoGlossario } from '@/glossario/Glossario'
import { ID_DO_LOBO, useCombateDaEstrada, type PropriedadesDoCombateDaEstrada } from '@/hooks/useCombateDaEstrada'
import { descreverCusto, obterIconeDaTecnica } from '@/personagem/tecnicas'
import PreparoDeSuprimentos from '@/suprimentos/PreparoDeSuprimentos'
import { contarNaBolsa } from '@/suprimentos/suprimentos'
import { obterTomDoDesfecho, obterTomDoRegistro } from '@/tons/tons'
import { BarrasDaLuta, ComandosDaLuta, type PocaoDaLuta } from '@/vida/masmorra/PainelDaLuta'
import { lerMomentoDaLuta } from '@/vida/masmorra/reproducaoDaLuta'

const titulos = { vitoria: 'Vitória', derrota: 'Derrota', tempoEsgotado: 'Ninguém venceu' } as const

export default function BancadaDeCombate(props: PropriedadesDoCombateDaEstrada) {
  const { partida, aoRetorno } = props
  const palco = useRef<ControleDaEstrada | null>(null)
  const cena = useRef<HTMLDivElement>(null)
  const ouvinte = useMemo(() => ({
    acontecer: (...argumentos: Parameters<ControleDaEstrada['acontecer']>) => palco.current?.acontecer(...argumentos),
    encerrar: (...argumentos: Parameters<ControleDaEstrada['encerrar']>) => palco.current?.encerrar(...argumentos),
  }), [])
  const { luta, fim, recursos, mensagem, preparando, assistindo, falhaAoRetomar, iniciarLuta, assistirDeNovo, retomarTrabalho } = useCombateDaEstrada({ ...props, ouvinte })
  const temTrabalho = Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva)
  const [golpesAbertos, definirGolpesAbertos] = useState(false)

  const lobo = catalogoDeCombate.obterDefinicaoDeInimigo(ID_DO_LOBO)
  const tecnicas = partida.personagem.espacosDeHabilidadesAtivas.map(id => (id && catalogoDeCombate.obterDefinicaoDeHabilidade(id)) || null)
  const vazios = tecnicas.filter(tecnica => tecnica === null).length
  const resultado = luta.resultado ?? fim?.resultado ?? null
  const instante = luta.resultado ? luta.instante : resultado?.duracaoEmSegundos ?? 0
  const iniciais = fim && !luta.resultado ? fim.recursos : recursos
  const momento = resultado ? lerMomentoDaLuta(resultado, instante, iniciais) : {
    ...iniciais, vidaDoInimigo: null, segundaFase: false, aviso: null, segundosAteOGolpe: null, progressoDoGolpe: 0,
    recargaDaGuarda: 0, podeGuardar: false, ultimaMensagem: null, tomDaMensagem: undefined,
  }
  const emUso = luta.resultado ? obterTecnicaEmUso(luta.resultado, instante, tecnicas.filter(tecnica => tecnica !== null)) : null
  const pocoes = partida.combate.preferencias.espacosDeConsumiveis.flatMap(({ idDaDefinicao }, espaco): PocaoDaLuta[] => {
    const nome = idDaDefinicao ? catalogoDeCombate.obterDefinicaoDeConsumivel(idDaDefinicao)?.nome : null
    if (!idDaDefinicao || !nome) return []
    const usadas = luta.resultado?.registro.filter(entrada => entrada.tipo === 'consumivel'
      && entrada.instanteEmSegundos <= luta.instante && entrada.mensagem.startsWith(`${nome}:`)).length ?? 0
    return [{ espaco: espaco as 0 | 1, idDaDefinicao, nome, quantidade: contarNaBolsa(partida, idDaDefinicao) - usadas }]
  })

  function abrirCena() {
    definirGolpesAbertos(false)
    palco.current?.preparar()
    cena.current?.scrollIntoView({ block: 'start' })
  }
  // O cartão do guia volta depois da luta e empurra a tela: a cena e o prêmio continuam à vista.
  const terminou = fim !== null && !luta.ativa
  useEffect(() => { if (terminou) cena.current?.scrollIntoView({ block: 'start' }) }, [terminou])
  const lutar = () => void iniciarLuta().then(comecou => { if (comecou) abrirCena() })

  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`} aria-labelledby="combate-titulo">
      <div className="telaDoJogo-tituloDaSecao">
        <h2 id="combate-titulo" className="destaque-titulo">Estrada Baixa</h2>
      </div>
      {falhaAoRetomar ? <div role="alert" className="informacao-alerta">
        <p>{mensagem}</p>
        <Button variant="primary" onClick={() => void retomarTrabalho()}>Voltar ao trabalho</Button>
      </div> : null}

      <div ref={cena} className={estilos.cena}>
        <PalcoDaEstrada classe={partida.personagem.idDaClasse} controle={palco} />
        {lobo ? <BarrasDaLuta nome={partida.personagem.nome} recursos={iniciais} momento={momento} inimigo={lobo} /> : null}
        {luta.ativa ? <>
          <ul className={estilos.tecnicas} aria-label="Suas técnicas">
            {tecnicas.map((tecnica, indice) => (
              <li key={tecnica?.id ?? indice} data-em-uso={tecnica !== null && tecnica.id === emUso}>
                {tecnica ? <IconeDoJogo icone={obterIconeDaTecnica(tecnica)} tamanho={24} /> : null}
                {tecnica?.nome ?? 'Vazio'}
              </li>
            ))}
          </ul>
          <ComandosDaLuta luta={luta} momento={momento} pocoes={pocoes} assistindo={assistindo} />
        </> : null}
      </div>

      {!luta.ativa && !fim && !falhaAoRetomar ? <>
        <Card as="section" className={estilos.cartao} data-alvo="luta" aria-labelledby="lobo-titulo">
          <h3 id="lobo-titulo">Lobo de Estrada</h3>
          <p>O herói luta sozinho. Quando o lobo preparar o Bote, você pode erguer a guarda e sofrer menos dano.</p>
          {temTrabalho ? <p className="atenuado">Seu trabalho espera a luta e volta depois.</p> : null}
          {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
          <Button variant="primary" fullWidth loading={preparando} disabled={preparando} onClick={lutar}>Lutar</Button>
        </Card>
        <PreparoDeSuprimentos partida={partida} aoAlterarPartida={props.aoAlterarPartida} />
        <Card as="section" className={estilos.cartao} aria-labelledby="tecnicas-da-luta">
          <div className={estilos.linha}>
            <h3 id="tecnicas-da-luta">Suas técnicas</h3>
            <BotaoDoGlossario ids={['aviso', 'interromper', 'guarda', 'folego', 'mana', 'defesa']} />
          </div>
          <ol className={estilos.lista}>
            {tecnicas.map(tecnica => tecnica ? (
              <li key={tecnica.id}>
                <IconeDoJogo icone={obterIconeDaTecnica(tecnica)} tamanho={32} />
                <div><strong>{tecnica.nome}</strong><small>{descreverCusto(tecnica)}</small></div>
              </li>
            ) : null)}
            {vazios > 0 ? <li className="atenuado">{vazios === 1 ? '1 espaço vazio' : `${vazios} espaços vazios`}</li> : null}
          </ol>
        </Card>
      </> : null}

      {!luta.ativa && fim ? <Card as="section" className={estilos.cartao} aria-labelledby="fim-da-luta">
        <h3 id="fim-da-luta" role="status" data-tom={obterTomDoDesfecho(fim.resultado.desfecho)}>{titulos[fim.resultado.desfecho]}</h3>
        {fim.xp > 0 || fim.ouro !== 0 ? <dl className={estilos.ganhos}>
          {fim.xp > 0 ? <div><dt>XP geral</dt><dd data-tom="ganho">+{fim.xp}</dd></div> : null}
          {fim.ouro !== 0 ? <div><dt>{Math.abs(fim.ouro) === 1 ? 'moeda' : 'moedas'}</dt><dd data-tom={fim.ouro > 0 ? 'ganho' : 'perigo'}>{fim.ouro > 0 ? '+' : '−'}{Math.abs(fim.ouro)}</dd></div> : null}
        </dl> : null}
        {temTrabalho ? <p className="atenuado">Seu trabalho voltou.</p> : null}
        <div className={estilos.acoes}>
          <Button variant="primary" fullWidth loading={preparando} disabled={preparando} onClick={lutar}>Lutar de novo</Button>
          <Button variant="secondary" fullWidth onClick={() => { if (assistirDeNovo()) abrirCena() }}>Rever luta</Button>
          <Button variant="secondary" fullWidth aria-expanded={golpesAbertos} onClick={() => definirGolpesAbertos(aberto => !aberto)}>{golpesAbertos ? 'Esconder golpes' : 'Ver golpes'}</Button>
        </div>
        {golpesAbertos ? <ol className={estilos.registro}>
          {fim.resultado.registro.map((entrada, indice) => (
            <li key={`${entrada.instanteEmSegundos}-${indice}`}>
              <time>{entrada.instanteEmSegundos.toFixed(1).replace('.', ',')} s</time>
              <span data-tom={obterTomDoRegistro(entrada)}>{entrada.mensagem}</span>
            </li>
          ))}
        </ol> : null}
        {aoRetorno ? <Button variant="ghost" fullWidth onClick={aoRetorno}>Voltar à Aventura</Button> : null}
      </Card> : null}
    </section>
  )
}
