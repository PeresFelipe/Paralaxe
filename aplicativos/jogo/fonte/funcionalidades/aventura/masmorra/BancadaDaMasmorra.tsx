import { obterTomDoDesfecho } from '@/compartilhado/apresentacao/tons'
import BolsaDaExpedicao from './BolsaDaExpedicao';
import EntradaDaMasmorra from './entrada/EntradaDaMasmorra';
import IncursaoEmAndamento from './entrada/IncursaoEmAndamento';
import PreparacaoDaExpedicao from './entrada/PreparacaoDaExpedicao';
import { TEXTOS_DAS_SALAS } from './textosDasSalas';
import CenaEmPixel from '@/compartilhado/animacao/CenaEmPixel'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NOMES_DAS_FORMAS, type FormaDeJogar } from './entrada/formaDeJogar';
import type { AlvoDoTreino, MomentoDoTreino } from './treino/treino';
import PistaDaPorta from './sala/PistaDaPorta';
import EscolhasDaMasmorra from './sala/EscolhasDaMasmorra';
import CenaDaMasmorra from "./palco/CenaDaMasmorra";
import { nomesDasDificuldades, useMasmorra, type PropriedadesDaMasmorra } from "./useMasmorra";
import { catalogoDaMasmorra, resolverSala } from "./acoesDaMasmorra";
import { nomearItem } from './sala/achados';
import { disporSala, obterPontoDeToque, PONTOS_DE_BUSCA } from './palco/disposicaoDaSala';
import { BarrasDaLuta, ComandosDaLuta, type PocaoDaLuta } from './luta/PainelDaLuta';
import type { AlvoDoPalco, ControleDoPalco } from './palco/palcoVivo';
import { lerMomentoDaLuta } from './luta/reproducaoDaLuta';
import PreparoNaCapela from './sala/PreparoNaCapela';
import TravessiaDaArmadilha from './sala/TravessiaDaArmadilha';
import { useMusicaDoLugar } from '@/compartilhado/som/useMusicaDoLugar';
import { useLuta } from './luta/useLuta';
import ConversaComMira from '@/funcionalidades/aventura/mira/ConversaComMira';
import { CENAS_COM_MIRA } from '@paralaxe/conteudo';
import estilosDaLuta from './masmorra.module.css';
/**
 * @file Fluxo das masmorras: contrato, preparação segura, expedição por salas e retorno.
 * A viagem ativa vive na partida persistida; mensagem, preparação e último resultado
 * são estados de apresentação. Toda decisão relevante solicita gravação por callback.
 */
import { Button, Card } from "@/compartilhado/componentes/interface";
import {
  adaptarInimigoParaDificuldade, aguaPermiteEntrar, miraAcompanhaEm, obterCenaDeMira, reforcarInimigoContraDupla, obterEscolhaDaPedra, obterEventoDaMasmorra, podeEntrarNaSala, salaPermiteBusca,
  type AcoesDoJogadorNaSala
} from "@paralaxe/dominio";
import estilos from "./BancadaDaMasmorra.module.css";

/** Escolhe a apresentação conforme preparação, viagem ativa e sala atual; não mantém uma segunda cópia da expedição. */
export default function BancadaDaMasmorra(props: PropriedadesDaMasmorra & {
  forma: FormaDeJogar
  aoTrocarForma?: () => void
  aoReverTreino?: () => void
  /** Só no treino: a instrução do momento e o alvo que ela aponta. */
  orientar?: (momento: MomentoDoTreino) => { faixa: ReactNode; alvo: AlvoDoTreino }
}) {
  const { partida, forma, aoTrocarForma, aoReverTreino, orientar } = props;
  const masmorra = useMasmorra(props);
  const { lugar, ultimaResposta, mensagem, mensagemDeErro, resultadoDeCombate, ocupado, falhaAoRetomar, retomarTrabalho, preparando, execucao, incursaoAtiva,
    mapaDaExpedicao, atualSala, salaResolvido, tratarResolver, tratarCaminho, tratarProtetor, tratarConversaComMira, tratarExtrair } = masmorra;
  const tituloDaSala = useRef<HTMLHeadingElement>(null);
  const idDaSala = atualSala?.id;
  const salaAnterior = useRef(idDaSala);
  useEffect(() => {
    if (salaAnterior.current && idDaSala && salaAnterior.current !== idDaSala) {
      tituloDaSala.current?.focus();
    }
    salaAnterior.current = idDaSala;
  }, [idDaSala]);
  const palco = useRef<ControleDoPalco | null>(null);
  const cenaRef = useRef<HTMLDivElement>(null);
  const escolhasDoEvento = useRef<HTMLDivElement>(null);
  // Sem a cena não há onde tocar: os botões voltam sozinhos.
  const [semCena, definirSemCena] = useState(false);
  const formaEmUso: FormaDeJogar = semCena ? 'botoes' : forma;
  const comBotoes = formaEmUso === 'botoes';
  const [selecao, definirSelecao] = useState<{ sala: string; rota: string } | null>(null);
  const rotaSelecionada = selecao && selecao.sala === idDaSala ? selecao.rota : null;
  const selecionarRota = (rota: string | null) => definirSelecao(rota && idDaSala ? { sala: idDaSala, rota } : null);
  const ouvinte = useMemo(() => ({
    acontecer: (...argumentos: Parameters<ControleDoPalco['acontecer']>) => palco.current?.acontecer(...argumentos),
    encerrar: (resultado: Parameters<ControleDoPalco['encerrarLuta']>[0]) => palco.current?.encerrarLuta(resultado),
  }), []);
  const luta = useLuta({
    ouvinte,
    // A mesma transição que será gravada produz a luta exibida; aqui a partida resultante é descartada.
    simular: (intervencoes) => {
      const { combate } = resolverSala({ intervencoes })(partida, partida.atualizadoEm);
      if (!combate) throw new Error('A sala atual não tem combate.');
      return combate;
    },
    gravar: (intervencoes) => tratarResolver({ intervencoes }, true),
  });
  useMusicaDoLugar(luta.ativa ? (atualSala?.tipo === 'chefe' ? 'chefe' : 'luta') : execucao || incursaoAtiva ? 'caverna' : null);
  const momento = luta.resultado && execucao ? lerMomentoDaLuta(luta.resultado, luta.instante, execucao.recursos) : null;
  const golpePerto = momento?.segundosAteOGolpe != null && momento.segundosAteOGolpe <= 0.3;
  useEffect(() => { if (golpePerto) palco.current?.ameacar(true); }, [golpePerto]);
  const chavesTrancadas = atualSala?.idsDasProximasSalas.filter((id) => {
    const sala = mapaDaExpedicao.salas.find((candidata) => candidata.id === id);
    return sala && !podeEntrarNaSala(partida, sala);
  }).join('|') ?? '';
  const portasTrancadas = useMemo(() => chavesTrancadas ? chavesTrancadas.split('|') : [], [chavesTrancadas]);
  if (falhaAoRetomar) return <section className="funcionalidade-telaDoJogo">
    <h2 className="destaque-titulo">Trabalho parado</h2>
    <p role="alert">{mensagem}</p>
    <Button variant="primary" disabled={ocupado} onClick={() => void retomarTrabalho()}>Voltar ao trabalho</Button>
  </section>;
  // A preparação só existe sem viagem ativa e informa as consequências antes de chamar tratarIniciar.
  if (!execucao && !incursaoAtiva && preparando) {
    return <PreparacaoDaExpedicao {...props} masmorra={masmorra} />;
  }

  if (incursaoAtiva) {
    return <IncursaoEmAndamento masmorra={masmorra} />;
  }

  if (!execucao) {
    return <EntradaDaMasmorra partida={partida} masmorra={masmorra} />;
  }

  if (!atualSala) {
    return (
      <p className="emLinha-mensagem">
        Não foi possível abrir esta sala.
      </p>
    );
  }

  const emChefePortao = atualSala.id === lugar.idDoPortaoDoChefe;
  const noChefe = atualSala.id === lugar.chefe.idDaSala;
  const emDunLiath = lugar.id === 'dun-liath';
  const bloqueado = ocupado || luta.ativa;
  const evento = obterEventoDaMasmorra(atualSala.idDoEvento);
  const escolhaDaPedra = evento ? obterEscolhaDaPedra(partida, evento.id) : null;
  const aguardaDecisao = Boolean(evento && !salaResolvido) || atualSala.id === "sala.protetor" && !execucao.decisaoSobreOProtetor;
  const temBusca = salaPermiteBusca(atualSala);
  const cenaDeMira = obterCenaDeMira(partida);
  const comMira = miraAcompanhaEm(partida, lugar.id);
  const vidaDeMira = luta.resultado?.parceira?.vidaMaxima ?? 0;
  const obterInimigo = (id: string) => {
    const base = catalogoDaMasmorra.obterDefinicaoDeInimigo(id);
    const adaptado = base && adaptarInimigoParaDificuldade(base, execucao.dificuldade);
    return adaptado && comMira ? reforcarInimigoContraDupla(adaptado) : adaptado;
  };
  const inimigo = atualSala.idDaDefinicaoDoInimigo
    ? obterInimigo(momento?.segundaFase ? lugar.chefe.fases[1]! : atualSala.idDaDefinicaoDoInimigo) : null;
  const inimigoDoCartaz = atualSala.idDaDefinicaoDoInimigo?.replace(/^inimigo\./, '').replace(/-fase1$/, '');
  const pocoes = partida.combate.preferencias.espacosDeConsumiveis.flatMap(({ idDaDefinicao }, espaco): PocaoDaLuta[] => {
    const nome = idDaDefinicao ? catalogoDaMasmorra.obterDefinicaoDeConsumivel(idDaDefinicao)?.nome : null;
    if (!idDaDefinicao || !nome) return [];
    const total = [...partida.personagem.inventario, ...execucao.bolsaDaExpedicao]
      .reduce((soma, pilha) => soma + (pilha.idDaDefinicao === idDaDefinicao ? pilha.quantidade : 0), 0);
    const usadas = luta.resultado?.registro.filter((entrada) => entrada.tipo === 'consumivel'
      && entrada.instanteEmSegundos <= luta.instante && entrada.mensagem.startsWith(`${nome}:`)).length ?? 0;
    return [{ espaco: espaco as 0 | 1, idDaDefinicao, nome, quantidade: total - usadas }];
  });
  const resolver = (acoes: AcoesDoJogadorNaSala = {}) => { if (!bloqueado) void tratarResolver(acoes); };
  function lutar() {
    if (bloqueado) return;
    luta.iniciar();
    palco.current?.iniciarLuta();
    cenaRef.current?.scrollIntoView({ block: 'center' });
  }
  /** Toques na sala seguem as mesmas regras dos botões; bifurcações e o portão pedem um segundo toque. */
  function tocarNaSala(alvo: AlvoDoPalco) {
    if (bloqueado || !atualSala) return;
    if (alvo.tipo === 'porta') {
      if (!salaResolvido) {
        if (!aguardaDecisao && (atualSala.tipo === 'evento' || atualSala.tipo === 'entrada')) resolver();
      } else if (portasTrancadas.includes(alvo.id)) {
        // Selecionar mostra o que falta para abrir; a porta continua fechada.
        selecionarRota(alvo.id);
      } else {
        if (rotaSelecionada === alvo.id || (!ramoEscolha && !emChefePortao)) void tratarCaminho(alvo.id, false);
        else selecionarRota(alvo.id);
      }
    } else if (!salaResolvido) {
      if (alvo.tipo === 'busca') resolver({ pontoVasculhado: alvo.ponto });
      else if (atualSala.idDaDefinicaoDoInimigo) lutar();
      else if (evento || aguardaDecisao) escolhasDoEvento.current?.scrollIntoView({ block: 'center' });
      else resolver();
    }
  }
  // A comporta já decidiu entre caminho seco e alagado; só conta como bifurcação o que a água deixa alcançar.
  const ramoEscolha = salaResolvido && atualSala.idsDasProximasSalas
    .filter(id => aguaPermiteEntrar(execucao, mapaDaExpedicao.salas.find(sala => sala.id === id) ?? {})).length > 1;
  const rotas = atualSala.idsDasProximasSalas.flatMap((id) => {
    const sala = mapaDaExpedicao.salas.find(candidata => candidata.id === id);
    if (!sala) return [];
    const requisito = sala.requisitoDeItemParaEntrar;
    const bloqueio = !aguaPermiteEntrar(execucao, sala)
      ? sala.agua === 'baixa' ? 'Está embaixo da água.' : 'Sem água, não dá para alcançar.'
      : requisito && portasTrancadas.includes(id) ? `Requer ${nomearItem(requisito)}.` : null;
    const titulo = atualSala.pistasDasSaidas?.[id] ?? (
      id === 'sala.alojamentos' ? 'Marcas recentes atravessam a poeira rumo ao quartel.'
        : id === 'sala.administracao' ? 'Uma porta antiga traz o selo corroído da guarnição.'
          : 'Um corredor de pedra molhada segue para o interior.'
    );
    return [{
      id, titulo, confirmar: 'Seguir por esta rota',
      detalhe: ramoEscolha ? 'O outro caminho se fecha nesta expedição.' : 'Seguir adiante.',
      ...(bloqueio ? { bloqueio } : {}),
    }];
  });

  const orientacao = orientar?.({ idDaSala: atualSala.id, resolvida: salaResolvido, lutando: luta.ativa, rotaSelecionada, forma: formaEmUso });
  const indicacao = !orientacao || comBotoes || luta.ativa || ocupado ? null
    : obterPontoDeToque(disporSala(atualSala), orientacao.alvo === 'vasculhar' ? 'busca' : orientacao.alvo === 'lutar' ? 'foco' : 'porta', rotaSelecionada);
  const portaTocada = rotas.find(rota => rota.id === rotaSelecionada) ?? (rotas.length === 1 ? rotas[0] : undefined);

  return (
    <section
      className="funcionalidade-telaDoJogo"
      {...(orientacao ? { 'aria-label': 'Treino da masmorra', 'data-treino-alvo': orientacao.alvo } : { 'aria-labelledby': 'masmorra-execucao-titulo' })}
      aria-busy={ocupado}
    >
      {orientacao ? orientacao.faixa : <div className={estilos.execucaoCabecalho}>
        <div>
          <p className="secao-chamada">{lugar.nome} · {nomesDasDificuldades[execucao.dificuldade]}</p>
          <h2 ref={tituloDaSala} tabIndex={-1} id="masmorra-execucao-titulo" className="destaque-titulo">
            {atualSala.nome}
          </h2>
        </div>
        <div className="risco-selo" data-tom={execucao.bolsaDaExpedicao.length + execucao.equipamentosDaExpedicao.length > 0 ? 'perigo' : undefined}>
          Bolsa ·{" "}
          {execucao.bolsaDaExpedicao.reduce(
            (total, pilha) => total + pilha.quantidade,
            0,
          ) + execucao.equipamentosDaExpedicao.length}{" "}
          em risco
        </div>
      </div>}

      {mensagem && (!orientacao || mensagemDeErro) ? (
        <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>
          {mensagem}
        </p>
      ) : null}

      <div className={estilos.execucaoGrade} data-treino={Boolean(orientacao) || undefined}>
        <div>
          <div ref={cenaRef}>
            <CenaDaMasmorra mapa={mapaDaExpedicao} expedicao={execucao} comMira={comMira} sala={atualSala} classe={partida.personagem.idDaClasse}
              portasTrancadas={portasTrancadas} portaSelecionada={rotaSelecionada} ultimaResposta={ultimaResposta} controle={palco} aoTocar={tocarNaSala}
              tocavel={!comBotoes} indicacao={indicacao} aoFalhar={definirSemCena} semMapa={Boolean(orientacao)}
              barras={momento && inimigo ? <BarrasDaLuta nome={partida.personagem.nome} recursos={execucao.recursos} momento={momento} inimigo={inimigo}
                parceira={comMira ? { nome: 'Mira', vida: vidaDeMira * (execucao.vidaDaParceira ?? 1), vidaMaxima: vidaDeMira } : null} /> : null}
              comandos={momento ? <ComandosDaLuta luta={luta} momento={momento} pocoes={pocoes} /> : null} />
          </div>
          {orientacao ? null : (
            <div className={estilos.formaDeJogar}>
              <span>Jogando: <strong>{NOMES_DAS_FORMAS[formaEmUso].toLowerCase()}</strong></span>
              <Button variant="ghost" size="sm" disabled={bloqueado} onClick={aoTrocarForma} aria-label="Trocar a forma de jogar">Trocar</Button>
              <Button variant="ghost" size="sm" disabled={bloqueado} onClick={aoReverTreino}>Rever treino</Button>
            </div>
          )}
          {!comBotoes && salaResolvido && rotas.length > 0 && !emChefePortao ? <PistaDaPorta porta={portaTocada} ramo={ramoEscolha} /> : null}
          {orientacao && (!comBotoes || salaResolvido || luta.ativa) ? null : <Card className={estilos.salaPainel}>
            {orientacao ? null : <><p className="atenuado">{atualSala.descricao ?? evento?.descricao ?? TEXTOS_DAS_SALAS[atualSala.id] ?? 'A fortificação muda, mas as marcas da guerra e da ocupação permanecem.'}</p>

            <div className={estilos.recursoGrade}>
              <div>
                <span>Vida</span>
                <strong>
                  {Math.round(execucao.recursos.vida)}/{execucao.recursos.vidaMaxima}
                </strong>
              </div>
              <div>
                <span>Mana</span>
                <strong>
                  {Math.round(execucao.recursos.mana)}/{execucao.recursos.manaMaxima}
                </strong>
              </div>
              <div>
                <span>Fôlego</span>
                <strong>
                  {Math.round(execucao.recursos.folego)}/{execucao.recursos.folegoMaximo}
                </strong>
              </div>
            </div>
            {comMira ? <p className="informacao-linhaDeDados"><span>Vida de Mira</span><strong>{Math.round((execucao.vidaDaParceira ?? 1) * 100)}%</strong></p> : null}</>}

            {atualSala.id === "sala.protetor" && !execucao.decisaoSobreOProtetor ? (
              <div ref={escolhasDoEvento} className={estilos.escolhaNarrativa}>
                <p>
                  Uma criatura ferida protege outra menor.
                </p>
                <EscolhasDaMasmorra
                  titulo="O destino do Protetor"
                  escolhas={[
                    { id: 'morto', titulo: 'Matar', confirmar: 'Atacar o Protetor', detalhe: 'Atacar a criatura ferida.' },
                    { id: 'poupado', titulo: 'Poupar', confirmar: 'Poupar o Protetor', detalhe: 'Deixar a criatura viver.' },
                  ]}
                  ocupado={ocupado}
                  selecionada={rotaSelecionada}
                  aoSelecionar={selecionarRota}
                  aoConfirmar={id => tratarProtetor(id === 'morto' ? 'morto' : 'poupado')}
                />
              </div>
            ) : null}

            {evento && !salaResolvido ? (
              <div ref={escolhasDoEvento} className={estilos.escolhaNarrativa}>
                <EscolhasDaMasmorra
                  titulo="O que você faz?"
                  escolhas={[...evento.escolhas, ...(escolhaDaPedra ? [escolhaDaPedra] : [])].map(({ id, titulo, detalhe }) => ({ id, titulo, detalhe, confirmar: titulo }))}
                  ocupado={ocupado}
                  selecionada={rotaSelecionada}
                  aoSelecionar={selecionarRota}
                  aoConfirmar={idDaEscolha => tratarResolver({ idDaEscolha }, true)}
                />
              </div>
            ) : null}

            {!orientacao && !salaResolvido && !luta.ativa && inimigo && inimigoDoCartaz ? (
              <div className={estilosDaLuta.encontro}>
                <div className={estilosDaLuta.cartaz}><CenaEmPixel cena={`encontro-${inimigoDoCartaz}`} /></div>
                <div>
                  <h4>{inimigo.nome}</h4>
                  <p className="atenuado">
                    {inimigo.habilidades.some((habilidade) => habilidade.segundosDeAvisoDeAtaque)
                      ? 'Anuncia seus golpes mais fortes. A guarda erguida na hora certa quase anula o dano e o deixa exposto.'
                      : 'Ataca rápido e sem aviso. Acompanhe a barra do próximo golpe para erguer a guarda.'}
                  </p>
                </div>
              </div>
            ) : null}
            {!salaResolvido && atualSala.tipo === "armadilha" ? (
              <TravessiaDaArmadilha
                destreza={partida.personagem.atributos.destreza}
                semente={execucao.semente + execucao.idsDasSalasVisitadas.length}
                ocupado={bloqueado}
                aoAtravessar={(travessia) => resolver({ travessia })}
              />
            ) : comBotoes && !salaResolvido && !luta.ativa && !evento ? (
              <div className={estilosDaLuta.acoes} data-alvo={temBusca ? 'vasculhar' : 'lutar'}>
                {temBusca ? PONTOS_DE_BUSCA.map(({ nome }, ponto) => (
                  <Button key={nome} variant="secondary" size="sm" disabled={bloqueado}
                    onClick={() => resolver({ pontoVasculhado: ponto as 0 | 1 | 2 })}>
                    Vasculhar {nome.toLowerCase()}
                  </Button>
                )) : null}
                <Button
                  variant="primary"
                  size="sm"
                  disabled={bloqueado || aguardaDecisao}
                  onClick={() => atualSala.idDaDefinicaoDoInimigo ? lutar() : resolver()}
                >
                  {atualSala.idDaDefinicaoDoInimigo
                    ? "Entrar em combate"
                    : atualSala.tipo === "recuperacao"
                      ? "Usar recuperação"
                      : atualSala.tipo === "tesouro" || atualSala.tipo === "secreta"
                        ? "Abrir o baú"
                        : temBusca ? "Seguir sem vasculhar" : "Seguir em frente"}
                </Button>
              </div>
            ) : null}
            {!salaResolvido && temBusca ? <p className="atenuado pequeno-texto">Só há tempo para vasculhar um lugar antes de seguir.{comBotoes ? '' : ' Para seguir sem vasculhar, toque na porta.'}</p> : null}
          </Card>}

          {resultadoDeCombate && !orientacao ? (
            <Card className={`${estilos.resultadoEncontro} ${resultadoDeCombate.desfecho === "derrota" ? estilos.derrota : ""}`}>
              <h3 data-tom={obterTomDoDesfecho(resultadoDeCombate.desfecho)}>
                {resultadoDeCombate.desfecho === "vitoria"
                  ? "Vitória"
                  : resultadoDeCombate.desfecho === "derrota"
                    ? "Derrota"
                    : "Encerrado"}
              </h3>
              <p className="atenuado">
                {resultadoDeCombate.duracaoEmSegundos.toFixed(1)}s ·{" "}
                <span data-tom={resultadoDeCombate.xpConcedido > 0 ? 'ganho' : undefined}>{resultadoDeCombate.xpConcedido} XP</span> 
              </p>
            </Card>
          ) : null}

          {comBotoes && salaResolvido && rotas.length > 0 && !emChefePortao && (
            <EscolhasDaMasmorra
              key={atualSala.id}
              titulo={ramoEscolha ? "Escolha a próxima rota" : "Próxima rota"}
              escolhas={rotas}
              ocupado={ocupado}
              selecionada={rotaSelecionada}
              aoSelecionar={selecionarRota}
              aoConfirmar={tratarCaminho}
            />
          )}

          {salaResolvido && !orientacao && atualSala.tipo === 'recuperacao' ? <PreparoNaCapela partida={partida} aoAlterarPartida={props.aoAlterarPartida} /> : null}

          {salaResolvido && emChefePortao && (
            <EscolhasDaMasmorra
              key={atualSala.id}
              titulo={atualSala.nome}
              escolhas={[
                ...(execucao.extracaoSeguraDisponivel ? [{
                  id: 'extrair', titulo: 'Voltar com o que achou', confirmar: 'Retornar com o saque',
                  detalhe: 'Encerra a expedição e guarda tudo.',
                }] : []),
                ...rotas.map(rota => ({
                  ...rota, titulo: emDunLiath ? 'Abrir o portão' : 'Subir ao campanário', confirmar: emDunLiath ? 'Abrir o portão' : 'Subir ao campanário',
                  detalhe: `Enfrentar ${lugar.chefe.nome.replace(/^O /, 'o ')}. A bolsa continua em risco.`,
                })),
              ]}
              ocupado={ocupado}
              selecionada={rotaSelecionada}
              aoSelecionar={selecionarRota}
              aoConfirmar={id => id === 'extrair' ? tratarExtrair(true) : tratarCaminho(id)}
            />
          )}

          {execucao.concluido ? (
            <Card className={estilos.painelConclusao}>
              <h3>{lugar.chefe.nome} caiu.</h3>
              <p className="atenuado">
                Volte à cidade para guardar tudo o que você achou.
              </p>
              <Button
                variant="primary"
                size="sm"
                disabled={ocupado}
                onClick={() => void tratarExtrair()}
              >
                Retornar à Cidade Livre
              </Button>
            </Card>
          ) : null}
        </div>

        {/* A bolsa mostra saque provisório; o caminho percorrido fica no mapa sob a cena. */}
        {orientacao ? null : <aside className={estilos.lateral}>
          <BolsaDaExpedicao execucao={execucao} />

          {execucao.extracaoSeguraDisponivel && !execucao.concluido && !emChefePortao && !noChefe ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={bloqueado}
              onClick={() => void tratarExtrair()}
            >
              Retirar em segurança
            </Button>
          ) : null}
        </aside>}
      </div>
      {cenaDeMira && !luta.ativa ? <ConversaComMira key={cenaDeMira} conversa={CENAS_COM_MIRA[cenaDeMira]} aoTerminar={tratarConversaComMira} /> : null}
    </section>
  );
}
