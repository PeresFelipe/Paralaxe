/**
 * @file Um lugar da Aventura: criaturas soltas na cena, a escolhida em destaque e o duelo no mesmo palco.
 * O domínio calcula a luta; a cena e as barras só mostram o registro. Erguer a guarda é opcional.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { CARTAS, obterDefinicaoDeInimigo, obterSaque } from '@paralaxe/conteudo'
import { ANIMO_MAXIMO, XP_DO_LOBO_REPETIDO, contarVitorias, obterAnimo, obterBonusNosCaminhos, type DefinicaoDoCaminho, type EspacoDaCarta } from '@paralaxe/dominio'
import FaixaDoAnimo from '@/funcionalidades/animo/FaixaDoAnimo'
import CartaEmUso from '@/funcionalidades/cartas/CartaEmUso'
import { catalogoDeCombate } from '@/funcionalidades/aventura/duelo/combateDaEstrada'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card, Checkbox } from '@/compartilhado/componentes/interface'
import { obterTecnicaEmUso } from '@/compartilhado/apresentacao/acontecimentos'
import type { ControleDoDuelo } from '@/funcionalidades/aventura/duelo/motorDoDuelo'
import CamadaDoClima from '@/funcionalidades/clima/CamadaDoClima'
import { useClima } from '@/funcionalidades/clima/useClima'
import PalcoDoDuelo from '@/funcionalidades/aventura/duelo/PalcoDoDuelo'
import estilosDaLuta from '@/funcionalidades/aventura/duelo/estrada.module.css'
import { BotaoDoGlossario } from '@/funcionalidades/glossario/Glossario'
import { descreverCusto, obterIconeDaTecnica } from '@/funcionalidades/personagem/tecnicas/tecnicas'
import PreparoDeSuprimentos from '@/funcionalidades/aventura/suprimentos/PreparoDeSuprimentos'
import { contarNaBolsa } from '@/funcionalidades/aventura/suprimentos/suprimentos'
import { obterTomDoDesfecho, obterTomDoRegistro } from '@/compartilhado/apresentacao/tons'
import { BarrasDaLuta, ComandosDaLuta, type PocaoDaLuta } from '@/funcionalidades/aventura/masmorra/luta/PainelDaLuta'
import { lerMomentoDaLuta } from '@/funcionalidades/aventura/masmorra/luta/reproducaoDaLuta'
import { useTelaCheia } from '@/compartilhado/ganchos/useTelaCheia'
import { usePreferenciaDeTela } from '@/compartilhado/ganchos/usePreferenciaDeTela'
import { useMusicaDoLugar } from '@/compartilhado/som/useMusicaDoLugar'
import { escreverDiarioDaDerrota } from '@/funcionalidades/aventura/derrota/diarioDaDerrota'
import ResumoDaDerrota from '@/funcionalidades/aventura/derrota/ResumoDaDerrota'
import CenaDoLugar from './CenaDoLugar'
import { escolherCriatura, listarFraquezas, listarNomes, listarSaque, obterCaminhoAbertoPor } from './escolhas'
import { ficaAoArLivre, obterCenario } from './lugares'
import ListaDeItens from './ListaDeItens'
import MiniaturaDaCriatura from './MiniaturaDaCriatura'
import { useLutaNoCaminho, type PropriedadesDaLutaNoCaminho } from './useLutaNoCaminho'
import estilos from './caminhos.module.css'

const titulos = { vitoria: 'Vitória', derrota: 'Derrota', tempoEsgotado: 'Ninguém venceu' } as const
/** Tempo para ver o prêmio antes da próxima luta da sequência. */
const PAUSA_NA_SEQUENCIA = 2200
const APRESENTACOES_DA_LUTA = ['escolher', 'tela-cheia', 'na-pagina'] as const
type ApresentacaoDaLuta = typeof APRESENTACOES_DA_LUTA[number]

export default function TelaDoCaminho({ caminho, aoAbrirCaminho, aoVerCartas, ...props }: PropriedadesDaLutaNoCaminho & {
  caminho: DefinicaoDoCaminho; aoAbrirCaminho: (id: string) => void; aoVerCartas: (espaco: EspacoDaCarta) => void
}) {
  const { partida } = props
  const clima = useClima()
  const palco = useRef<ControleDoDuelo | null>(null)
  const ouvinte = useMemo(() => ({
    acontecer: (...argumentos: Parameters<ControleDoDuelo['acontecer']>) => palco.current?.acontecer(...argumentos),
    encerrar: (...argumentos: Parameters<ControleDoDuelo['encerrar']>) => palco.current?.encerrar(...argumentos),
  }), [])
  const {
    luta, fim, recursos, mensagem, preparando, assistindo, falhaAoRetomar, espera, semParar, sessao,
    iniciarLuta, assistirDeNovo, retomarTrabalho, voltarAoLugar, pararSequencia, ligarSequencia,
  } = useLutaNoCaminho({ ...props, ouvinte })
  const [idDoInimigo, definirIdDoInimigo] = useState(() => escolherCriatura(partida, caminho))
  useMusicaDoLugar((luta.ativa || semParar) && idDoInimigo === caminho.idDoChefe ? 'chefe' : null)
  const [querSequencia, definirQuerSequencia] = useState(false)
  const [golpesAbertos, definirGolpesAbertos] = useState(false)
  const [apresentacao, definirApresentacao] = usePreferenciaDeTela<ApresentacaoDaLuta>(
    'luta.apresentacao', 'escolher', APRESENTACOES_DA_LUTA,
  )
  const temTrabalho = Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva)

  const inimigo = obterDefinicaoDeInimigo(idDoInimigo)
  const criaturas = useMemo(() => caminho.idsDosInimigos.map(id => ({ id, nome: obterDefinicaoDeInimigo(id)?.nome ?? '', chefe: id === caminho.idDoChefe })), [caminho])
  const fraquezas = inimigo ? listarFraquezas(inimigo) : ''
  const vitorias = contarVitorias(partida, idDoInimigo)
  const premio = obterSaque(idDoInimigo).primeiraVitoria
  // Se o trabalho não voltou, o aviso com o botão precisa ficar à vista.
  const emDuelo = luta.ativa || (fim !== null && !falhaAoRetomar)
  const telaCheia = apresentacao === 'tela-cheia'
  useTelaCheia(emDuelo && telaCheia)
  const tecnicas = partida.personagem.espacosDeHabilidadesAtivas.map(id => (id && catalogoDeCombate.obterDefinicaoDeHabilidade(id)) || null)
  const vazios = tecnicas.filter(tecnica => tecnica === null).length
  const resultado = luta.resultado ?? fim?.resultado ?? null
  const instante = luta.resultado ? luta.instante : resultado?.duracaoEmSegundos ?? 0
  const iniciais = fim && !luta.resultado ? fim.recursos : recursos
  const momento = resultado ? lerMomentoDaLuta(resultado, instante, iniciais) : null
  const emUso = luta.resultado ? obterTecnicaEmUso(luta.resultado, instante, tecnicas.filter(tecnica => tecnica !== null)) : null
  const pocoes = partida.combate.preferencias.espacosDeConsumiveis.flatMap(({ idDaDefinicao }, espaco): PocaoDaLuta[] => {
    const nome = idDaDefinicao ? catalogoDeCombate.obterDefinicaoDeConsumivel(idDaDefinicao)?.nome : null
    if (!idDaDefinicao || !nome) return []
    const usadas = luta.resultado?.registro.filter(entrada => entrada.tipo === 'consumivel'
      && entrada.instanteEmSegundos <= luta.instante && entrada.mensagem.startsWith(`${nome}:`)).length ?? 0
    return [{ espaco: espaco as 0 | 1, idDaDefinicao, nome, quantidade: contarNaBolsa(partida, idDaDefinicao) - usadas }]
  })
  const aberto = fim?.primeiraVitoria ? obterCaminhoAbertoPor(fim.idDoInimigo) : null

  function lutar(nova = true) {
    if (apresentacao === 'escolher') return
    void iniciarLuta(idDoInimigo, nova).then(comecou => {
      if (!comecou) return
      definirGolpesAbertos(false)
      palco.current?.preparar()
    })
  }
  const terminou = fim !== null && !luta.ativa
  const premioRef = useRef<HTMLDivElement>(null)
  // Os comandos saem da tela no fim da luta; o foco segue para o resultado.
  useEffect(() => { if (terminou) premioRef.current?.focus({ preventScroll: true }) }, [terminou])

  const proximaLuta = useRef(() => lutar(false))
  useEffect(() => { proximaLuta.current = () => lutar(false) })
  const segueSozinho = semParar && terminou && espera === 0
  useEffect(() => {
    if (!segueSozinho) return
    const relogio = window.setTimeout(() => proximaLuta.current(), PAUSA_NA_SEQUENCIA)
    return () => window.clearTimeout(relogio)
  }, [segueSozinho])

  const rotuloDeLutar = espera > 0 ? `Recuperando o fôlego: ${espera}s` : null
  const ganhos = semParar || sessao.vitorias > 1 ? sessao : fim
  const diario = terminou && fim ? escreverDiarioDaDerrota(partida, fim.resultado, inimigo?.nome ?? 'A criatura') : null
  const dobrados = sessao.vitorias > 1 ? sessao.dobrados : Number(fim?.usouAnimo ?? false)
  const alternarApresentacao = () => definirApresentacao(telaCheia ? 'na-pagina' : 'tela-cheia')
  const continuarLutando = () => { ligarSequencia(); lutar() }

  return (
    <section className={`funcionalidade-telaDoJogo ${estilosDaLuta.raiz}`} aria-labelledby="caminho-titulo">
      <div className="telaDoJogo-tituloDaSecao">
        <h2 id="caminho-titulo" className="destaque-titulo">{caminho.nome}</h2>
      </div>
      {falhaAoRetomar ? <div role="alert" className="informacao-alerta">
        <p>{mensagem}</p>
        <Button variant="primary" onClick={() => void retomarTrabalho()}>Voltar ao trabalho</Button>
      </div> : null}

      {emDuelo ? <div className={`${estilosDaLuta.cena} ${telaCheia ? estilosDaLuta.arena : estilosDaLuta.batalhaNaPagina}`} data-arena>
        <PalcoDoDuelo classe={partida.personagem.idDaClasse} idDoInimigo={idDoInimigo} fundo={obterCenario(caminho.id).fundo} controle={palco}>
          {ficaAoArLivre(caminho.id) ? <CamadaDoClima clima={clima} /> : null}
        </PalcoDoDuelo>
        <div className={estilosDaLuta.topoDaArena} data-topo-da-luta>
          <div className={estilosDaLuta.controlesDaArena}>
            <Button variant="secondary" size="sm" onClick={alternarApresentacao}>
              {telaCheia ? 'Voltar à página' : 'Ampliar luta'}
            </Button>
          </div>
          {inimigo && momento ? <BarrasDaLuta nome={partida.personagem.nome} recursos={iniciais} momento={momento} inimigo={inimigo} /> : null}
        </div>
        {luta.ativa && momento ? <div className={estilosDaLuta.painelDaArena} data-painel-da-luta>
          <ul className={estilosDaLuta.tecnicas} aria-label="Suas técnicas">
            {tecnicas.map(tecnica => tecnica ? (
              <li key={tecnica.id} data-em-uso={tecnica.id === emUso}>
                <IconeDoJogo icone={obterIconeDaTecnica(tecnica)} tamanho={24} />
                {tecnica.nome}
              </li>
            ) : null)}
          </ul>
          <ComandosDaLuta luta={luta} momento={momento} pocoes={pocoes} assistindo={assistindo} />
          {semParar ? <div className={estilos.sequencia}>
            <span>{sessao.vitorias === 0 ? 'Lutando sem parar' : `${sessao.vitorias} ${sessao.vitorias === 1 ? 'vitória seguida' : 'vitórias seguidas'}`}</span>
            <Button variant="secondary" size="sm" onClick={pararSequencia}>Parar depois desta</Button>
          </div> : null}
        </div> : null}
        {terminou && ganhos ? <div ref={premioRef} tabIndex={-1} className={estilosDaLuta.resultadoDaArena} data-painel-da-luta><Card as="section" className={estilosDaLuta.cartao} style={{ backgroundColor: 'var(--ui-dungeon-fundo)', borderColor: 'var(--ui-dungeon-pedra)', color: 'var(--ui-dungeon-texto)' }} aria-labelledby="fim-da-luta">
        <h3 id="fim-da-luta" role="status" data-tom={obterTomDoDesfecho(fim.resultado.desfecho)}>
          {titulos[fim.resultado.desfecho]}{sessao.vitorias > 1 ? fim.resultado.desfecho === 'vitoria' ? `, ${sessao.vitorias} seguidas` : ` depois de ${sessao.vitorias} vitórias` : fim.primeiraVitoria ? ' pela primeira vez' : ''}
        </h3>
        {ganhos.xp > 0 || ganhos.moedas !== 0 ? <dl className={estilosDaLuta.ganhos}>
          {ganhos.xp > 0 ? <div><dt>XP geral</dt><dd data-tom="ganho">+{ganhos.xp}</dd></div> : null}
          {ganhos.moedas !== 0 ? <div><dt>{Math.abs(ganhos.moedas) === 1 ? 'moeda' : 'moedas'}</dt><dd data-tom={ganhos.moedas > 0 ? 'ganho' : 'perigo'}>{ganhos.moedas > 0 ? '+' : '−'}{Math.abs(ganhos.moedas)}</dd></div> : null}
        </dl> : null}
        <ListaDeItens itens={ganhos.itens} rotulo="Itens ganhos" />
        {dobrados > 0 ? <p className={estilos.dobro}><IconeDoJogo icone="animo" tamanho={24} />{dobrados === 1 ? 'Saque em dobro' : `${dobrados} saques em dobro`} · Ânimo {obterAnimo(partida).pontos} de {ANIMO_MAXIMO}</p> : null}
        {ganhos.noBanco.length > 0 ? <p data-tom="atencao">Bolsa cheia. Foi para o Banco: {listarNomes(ganhos.noBanco)}.</p> : null}
        {ganhos.deixados.length > 0 ? <p data-tom="perigo">Bolsa e Banco cheios. Ficou para trás: {listarNomes(ganhos.deixados)}.</p> : null}
        {aberto ? <p>Um novo caminho se abriu: <strong>{aberto.nome}</strong>.</p> : null}
        {diario ? <ResumoDaDerrota diario={diario} /> : null}
        {semParar ? <Button variant="secondary" fullWidth onClick={pararSequencia}>Parar de lutar</Button> : <>
          {temTrabalho ? <p className="atenuado">Seu trabalho voltou.</p> : null}
          {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
          <div className={estilosDaLuta.acoes}>
            {aberto
              ? <Button variant="primary" fullWidth onClick={() => aoAbrirCaminho(aberto.id)}>Ir para {aberto.nome}</Button>
              : <Button variant="primary" fullWidth loading={preparando} disabled={preparando || espera > 0} onClick={() => lutar()}>{rotuloDeLutar ?? 'Lutar de novo'}</Button>}
            <Button className={estilosDaLuta.sequenciaDaLuta} variant="secondary" fullWidth loading={preparando} disabled={preparando || espera > 0} onClick={continuarLutando}>{rotuloDeLutar ?? 'Lutar sem parar'}</Button>
            <Button variant="secondary" fullWidth onClick={voltarAoLugar}>Ver criaturas</Button>
            <Button variant="secondary" fullWidth onClick={() => { if (assistirDeNovo()) { definirGolpesAbertos(false); palco.current?.preparar() } }}>Rever luta</Button>
          </div>
          {!semParar ? <p className="atenuado pequeno-texto">As próximas lutas começam sozinhas. Você pode parar depois de qualquer luta.</p> : null}
          <Button variant="ghost" fullWidth aria-expanded={golpesAbertos} onClick={() => definirGolpesAbertos(atual => !atual)}>{golpesAbertos ? 'Esconder golpes' : 'Ver golpes'}</Button>
          {golpesAbertos ? <ol className={estilosDaLuta.registro}>
            {fim.resultado.registro.map((entrada, indice) => (
              <li key={`${entrada.instanteEmSegundos}-${indice}`}>
                <time>{entrada.instanteEmSegundos.toFixed(1).replace('.', ',')} s</time>
                <span data-tom={obterTomDoRegistro(entrada)}>{entrada.mensagem}</span>
              </li>
            ))}
          </ol> : null}
        </>}
      </Card></div> : null}
      </div> : <div className={estilosDaLuta.cena}>
        <CenaDoLugar classe={partida.personagem.idDaClasse} idDoCaminho={caminho.id} criaturas={criaturas} selecionada={idDoInimigo} aoEscolher={definirIdDoInimigo} />
      </div>}

      {!emDuelo && !falhaAoRetomar && inimigo ? <>
        <ul className={estilos.bichos} aria-label="Criaturas deste lugar">
          {criaturas.map(({ id, nome, chefe }) => (
            <li key={id}>
              <Button variant="filter" aria-pressed={id === idDoInimigo} onClick={() => definirIdDoInimigo(id)}>
                <MiniaturaDaCriatura idDoInimigo={id} />
                <span>{nome}</span>
                <small>{chefe ? 'Chefe' : `Nível ${obterDefinicaoDeInimigo(id)?.nivelDeCombate}`}</small>
              </Button>
            </li>
          ))}
        </ul>
        <Card as="section" className={estilosDaLuta.cartao} data-alvo="luta" aria-labelledby="criatura-titulo">
          <div className={estilosDaLuta.linha}>
            <h3 id="criatura-titulo">{inimigo.nome}</h3>
            <span className="atenuado">{vitorias === 0 ? 'Nenhuma vitória ainda' : vitorias === 1 ? '1 vitória' : `${vitorias} vitórias`}</span>
          </div>
          <dl className={estilos.ficha}>
            <div><dt>Nível</dt><dd data-tom={inimigo.nivelDeCombate > partida.personagem.nivel + 4 ? 'perigo' : undefined}>{inimigo.nivelDeCombate}</dd></div>
            <div><dt>Vida</dt><dd>{inimigo.vidaMaxima}</dd></div>
            <div><dt>XP geral</dt><dd>{idDoInimigo === 'inimigo.estrada-lobo' && vitorias > 0 ? XP_DO_LOBO_REPETIDO : inimigo.recompensaDeXp}</dd></div>
          </dl>
          {fraquezas ? <p>Fraquezas: <strong>{fraquezas}</strong>.</p> : null}
          {vitorias === 0 ? <p>Na primeira vitória: <span data-tom="ganho">+{premio.moedas} moedas e +{premio.xp} XP geral</span>.</p> : null}
          {inimigo.nivelDeCombate > partida.personagem.nivel + 4 ? <p data-tom="atencao">Criatura bem acima do seu nível ({partida.personagem.nivel}). Perder a luta custa moedas.</p> : null}
          {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
          {apresentacao === 'escolher' ? <Card as="section" className={estilosDaLuta.escolhaDaApresentacao} aria-labelledby="escolha-apresentacao-titulo">
            <h4 id="escolha-apresentacao-titulo">Como quer ver as lutas?</h4>
            <p>Você pode trocar durante a batalha. Essa escolha vale neste navegador.</p>
            <div>
              <Button variant="filter" aria-pressed={false} onClick={() => definirApresentacao('tela-cheia')}>Tela cheia</Button>
              <Button variant="filter" aria-pressed={false} onClick={() => definirApresentacao('na-pagina')}>Na página</Button>
            </div>
            <p className="atenuado pequeno-texto">Tela cheia amplia a cena. Na página mantém a navegação e o caminho à vista.</p>
          </Card> : null}
          <Button variant="primary" fullWidth loading={preparando} disabled={preparando || espera > 0 || apresentacao === 'escolher'} onClick={() => { if (querSequencia) ligarSequencia(); lutar() }}>{apresentacao === 'escolher' ? 'Escolha como ver a luta' : rotuloDeLutar ?? 'Lutar'}</Button>
          <Checkbox label="Lutar sem parar, até perder ou eu mandar" checked={querSequencia} onChange={evento => definirQuerSequencia(evento.currentTarget.checked)} />
          {temTrabalho ? <p className="atenuado">Seu trabalho espera a luta e volta depois.</p> : null}
          <FaixaDoAnimo partida={partida} dentro />
          <h4>Saque e chance por vitória</h4>
          <ul className={estilos.saque}>
            {listarSaque(idDoInimigo, obterBonusNosCaminhos(partida, CARTAS).saquePercentual, partida).map(({ id, nome, icone, chance, raro, garantia }) => (
              <li key={id} data-raro={raro}><IconeDoJogo icone={icone} tamanho={32} /><span>{nome}{garantia ? <small>{garantia}</small> : null}</span><strong>{chance}</strong></li>
            ))}
          </ul>
        </Card>
        <PreparoDeSuprimentos partida={partida} aoAlterarPartida={props.aoAlterarPartida} />
        <Card as="section" className={estilosDaLuta.cartao} aria-label="Sua carta de luta"><CartaEmUso partida={partida} espaco="combate" aoVerCartas={aoVerCartas} /></Card>
        <Card as="section" className={estilosDaLuta.cartao} aria-labelledby="tecnicas-da-luta">
          <div className={estilosDaLuta.linha}>
            <h3 id="tecnicas-da-luta">Suas técnicas</h3>
            <BotaoDoGlossario ids={['aviso', 'interromper', 'guarda', 'folego', 'mana', 'defesa', 'elemento', 'sangramento', 'veneno', 'queimadura', 'congelamento', 'atordoamento', 'animo']} />
          </div>
          <ol className={estilosDaLuta.lista}>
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
    </section>
  )
}
