import { obterTomDaChance, obterTomDaRaridade, obterTomDoDesfecho } from '@/tons/tons'
import { rotulosDasRaridades, rotulosDosEstilos } from "@/rotulosDoJogo";
import PremiosDaDificuldade from '@/masmorra/PremiosDaDificuldade';
import PreparoDeSuprimentos from '@/suprimentos/PreparoDeSuprimentos'
import { contarCurasProntas, CURAS_RECOMENDADAS } from '@/suprimentos/suprimentos'
import CenaEmPixel from '@/vida/CenaEmPixel'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { NOMES_DAS_FORMAS, type FormaDeJogar } from '@/masmorra/formaDeJogar';
import type { AlvoDoTreino, MomentoDoTreino } from '@/masmorra/treino';
import PistaDaPorta from '@/masmorra/PistaDaPorta';
import EscolhasDaMasmorra from './EscolhasDaMasmorra';
import CenaDaMasmorra from "../CenaDaMasmorra/CenaDaMasmorra";
import { nomesDasDificuldades, useMasmorra, type PropriedadesDaMasmorra } from "@/hooks/useMasmorra";
import { ativoTrabalhoRotulo, catalogoDaMasmorra, resolverSala } from "@/services/acoesDaMasmorra";
import { nomearItem } from '@/vida/masmorra/achados';
import { disporSala, obterPontoDeToque, PONTOS_DE_BUSCA } from '@/vida/masmorra/disposicaoDaSala';
import { BarrasDaLuta, ComandosDaLuta, type PocaoDaLuta } from '@/vida/masmorra/PainelDaLuta';
import type { AlvoDoPalco, ControleDoPalco } from '@/vida/masmorra/palcoVivo';
import { lerMomentoDaLuta } from '@/vida/masmorra/reproducaoDaLuta';
import TravessiaDaArmadilha from '@/vida/masmorra/TravessiaDaArmadilha';
import { useLuta } from '@/vida/masmorra/useLuta';
import estilosDaLuta from '@/vida/masmorra/masmorra.module.css';
/**
 * @file Fluxo de Dún Liath: contrato, preparação segura, expedição por salas e retorno.
 * A viagem ativa vive na partida persistida; mensagem, preparação e último resultado
 * são estados de apresentação. Toda decisão relevante solicita gravação por callback.
 */
import IconeDoJogo from "@/components/jogo/IconeDoJogo";
import { Button, Card, ProgressBar } from "@/components/ui";
import { obterIconeDoEquipamento, obterIconeDoItem } from "@/iconesDosRecursos";
import { rotulosDaInterface } from "@/rotulosDaInterface";
import {
  obterDefinicaoDeEquipamento
} from "@paralaxe/conteudo";
import { CHANCE_DE_RARO_POR_ANIMO, obterAnimoDaExpedicao,
  adaptarInimigoParaDificuldade, obterEventoDaMasmorra, podeEntrarNaSala, salaPermiteBusca,
  type AcoesDoJogadorNaSala
} from "@paralaxe/dominio";
import estilos from "./BancadaDaMasmorra.module.css";

/** Texto de ambientação por ID; rotas, inimigos e efeitos das salas vêm dos catálogos e do domínio. */
const salaTexto: Record<string, string> = {
  "sala.entrada":
    "A fortaleza está silenciosa. O caminho para dentro ainda está aberto.",
  "sala.patio":
    "Duas rotas se separam entre alojamentos militares e a ala administrativa.",
  "sala.alojamentos":
    "Marcas recentes cruzam os antigos alojamentos da guarnição.",
  "sala.administracao":
    "Papéis apodrecidos e selos humanos permanecem entre armários quebrados.",
  "sala.tratado":
    "Um fragmento antigo registra que humanos e monstros já negociaram formalmente.",
  "sala.depositos":
    "O depósito foi esvaziado às pressas. Há sinais de ocupação recente.",
  "sala.crubach": "Um Crúbach bloqueia a galeria estreita.",
  "sala.protetor":
    "Uma criatura ferida protege outra menor. Ela fala, entende você e teme o que fará em seguida.",
  "sala.tromghiallach":
    "A massa de Tromghiallach ocupa o salão como uma muralha viva.",
  "sala.arsenal":
    "O arsenal abandonado ainda guarda uma peça utilizável da antiga guarnição.",
  "sala.registroDeDados":
    "O Registro de Suprimentos da Guarnição sobreviveu entre caixas partidas.",
  "sala.inferior-salao":
    "O salão inferior carrega sinais de evacuação e improviso defensivo.",
  "sala.muralha":
    "Da muralha interna, a passagem para o coração do bastião fica evidente.",
  "sala.passagem":
    "A arquitetura se estreita antes da passagem interna do bastião.",
  "sala.cosantoir": "Cosantóir guarda o acesso às câmaras finais.",
  "sala.recuperacao":
    "Uma capela silenciosa oferece a última oportunidade de se recompor ou retirar.",
  "sala.chefe-portao":
    "Além da porta está o ser que manteve este lugar protegido.",
  "sala.fairtheoir":
    "Fairtheoir espera sem falar. O combate revelará duas fases do Último Vigia.",
};

/** Escolhe a apresentação conforme preparação, viagem ativa e sala atual; não mantém uma segunda cópia da expedição. */
export default function BancadaDaMasmorra(props: PropriedadesDaMasmorra & {
  forma: FormaDeJogar
  aoTrocarForma?: () => void
  aoReverTreino?: () => void
  /** Só no treino: a instrução do momento e o alvo que ela aponta. */
  orientar?: (momento: MomentoDoTreino) => { faixa: ReactNode; alvo: AlvoDoTreino }
}) {
  const { partida, forma, aoTrocarForma, aoReverTreino, orientar } = props;
  const { ultimaResposta, mensagem, mensagemDeErro, resultadoDeCombate, ocupado, falhaAoRetomar, retomarTrabalho, dificuldadeSelecionada, definirDificuldadeSelecionada,
    preparando, definirPreparando, presetDeIncursao, definirPresetDeIncursao, execucao, incursaoAtiva, resultadoDaIncursao,
    progressoDaIncursao, relogioIncursao, nomesDosPresets, dificuldadesDisponiveis, mapaDaExpedicao, atualSala, salaResolvido,
    tratarAceitarContrato, tratarIniciar, tratarResolver, tratarCaminho, tratarProtetor, tratarExtrair,
    tratarIniciarIncursao, tratarFinalizarIncursao, tratarCancelarIncursao } = useMasmorra(props);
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
    const vazioTecnicas = partida.personagem.espacosDeHabilidadesAtivas.filter(
      (espaco) => !espaco,
    ).length;
    const haTrabalho = Boolean(partida.ocioso.atividadeAtiva || partida.fabricacao.receitaAtiva);
    const curasProntas = contarCurasProntas(partida);
    const animoLevado = obterAnimoDaExpedicao(partida);

    return (
      <section
        className="funcionalidade-telaDoJogo preparacao-telaDoJogo"
        aria-labelledby="preparacao-titulo"
      >
        <div className="telaDoJogo-tituloDaSecao">
          <div>
            <h2 id="preparacao-titulo" className="destaque-titulo">
              Antes da expedição
            </h2>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => definirPreparando(false)}
          >
            {rotulosDaInterface.voltar}
          </Button>
        </div>

        <div className="preparacao-disposicao">
          <div className="contexto-arte contexto-arte--risco" aria-hidden="true">
            <CenaEmPixel cena="dun-liath" />
          </div>
          <Card as="aside" className="preparacao-resumo">
            <h3>
              {partida.personagem.nome} · Nv. {partida.personagem.nivel}
            </h3>
            <div className="informacao-linhaDeDados">
              <span>Estilo</span>
              <strong>{rotulosDosEstilos[partida.combate.preferencias.estilo]}</strong>
            </div>
            <div className="informacao-linhaDeDados">
              <span>Dificuldade</span>
              <strong>{nomesDasDificuldades[dificuldadeSelecionada]}</strong>
            </div>
            <div className="informacao-linhaDeDados">
              <span>Técnicas em uso</span>
              <strong>{4 - vazioTecnicas} de 4</strong>
            </div>
            <div className="informacao-linhaDeDados">
              <span>Curas prontas</span>
              <strong data-tom={curasProntas < CURAS_RECOMENDADAS ? 'atencao' : undefined}>{curasProntas || 'Nenhuma'}</strong>
            </div>
            <div className="informacao-linhaDeDados">
              <span>Ânimo</span>
              <strong data-tom={animoLevado > 0 ? 'ganho' : undefined}>{animoLevado > 0 ? `Leva ${animoLevado}: +${Math.round(animoLevado * CHANCE_DE_RARO_POR_ANIMO * 100)}% em peças raras` : 'Nenhum'}</strong>
            </div>
          </Card>
        </div>

        <PreparoDeSuprimentos partida={partida} bloqueado={ocupado} aoAlterarPartida={props.aoAlterarPartida} />

        <Card className="confirmar-painel secao-espacamento">
          <div>
            <h3>Pronto para entrar?</h3>
            <p>O que você achar fica <span data-tom="perigo">em risco</span> até sair em segurança.{haTrabalho ? <> <span data-tom="atencao">{ativoTrabalhoRotulo(partida)}</span> para até você voltar.</> : null}</p>
          </div>
          <Button
            variant="primary"
            size="sm"
            disabled={ocupado}
            onClick={() => void tratarIniciar()}
          >
            Entrar em Dún Liath
          </Button>
        </Card>
        {mensagem ? (
          <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>
            {mensagem}
          </p>
        ) : null}
      </section>
    );
  }

  if (incursaoAtiva) {
    const segundosRestantes = Math.max(0, Math.ceil((Date.parse(incursaoAtiva.terminaEm) - relogioIncursao) / 1000));
    return (
      <section className="funcionalidade-telaDoJogo" aria-labelledby="incursao-em-curso">
        <div className="telaDoJogo-tituloDaSecao">
          <div>
            <h2 id="incursao-em-curso" className="destaque-titulo">Incursão em andamento</h2>
            <p className="atenuado">Seu trabalho fica parado até o fim.</p>
          </div>
        </div>
        <Card className={estilos.incursaoPainel}>
          <h3>{nomesDosPresets[incursaoAtiva.preset]}</h3>
          <div className="informacao-linhaDeDados">
            <span>Chance de sucesso</span>
            <strong data-tom={obterTomDaChance(incursaoAtiva.chanceDeSucesso)}>{Math.round(incursaoAtiva.chanceDeSucesso * 100)}%</strong>
          </div>
          <div className="informacao-linhaDeDados">
            <span>{resultadoDaIncursao?.concluida ? 'Resultado' : 'Falta'}</span>
            <strong data-tom={resultadoDaIncursao?.concluida ? 'ganho' : undefined}>{resultadoDaIncursao?.concluida ? 'Pronto para resgatar' :
              Math.floor(segundosRestantes / 60) + 'm ' + String(segundosRestantes % 60).padStart(2, '0') + 's'}</strong>
          </div>
          <ProgressBar className={estilos.incursaoBarra ?? ''} value={progressoDaIncursao} max={100}
            label="Progresso da Incursão Automática" />
          <p className="atenuado">
            Se der certo: {incursaoAtiva.recompensaPossivel.map(item =>
              item.quantidade + '× ' + nomearItem(item.idDaDefinicao)).join(', ')}.
          </p>
          <div className="botao-linhaDeDados">
            {resultadoDaIncursao?.concluida ? (
              <Button variant="primary" size="sm" disabled={ocupado}
                onClick={() => void tratarFinalizarIncursao()}>Resgatar resultado</Button>
            ) : null}
            <Button variant="secondary" size="sm" disabled={ocupado}
              onClick={() => void tratarCancelarIncursao()}>Cancelar sem recompensas</Button>
          </div>
        </Card>
        {mensagem ? <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>{mensagem}</p> : null}
      </section>
    );
  }

  if (!execucao) {
    const temContrato = partida.masmorra.contratoAceito || partida.masmorra.contratoConcluido;
    return (
      <section
        className="funcionalidade-telaDoJogo"
        aria-labelledby="masmorra-titulo"
      >
        <div className="telaDoJogo-tituloDaSecao">
          <h2 id="masmorra-titulo" className="destaque-titulo">Dún Liath</h2>
        </div>

        <div className="contexto-arte contexto-arte--masmorra" aria-hidden="true">
          <CenaEmPixel cena="dun-liath" />
        </div>
        {mensagem ? (
          <p className="emLinha-mensagem" role={mensagemDeErro ? "alert" : "status"}>
            {mensagem}
          </p>
        ) : null}

        <div className={`${estilos.entradaGrade} secao-espacamento`}>
          <Card className="risco-painel">
            <h3>Expedição</h3>
            <p className="atenuado">Atravesse a fortaleza e recupere o Registro de Suprimentos. O que você achar só é seu depois de sair em segurança.</p>
            {temContrato ? (
              <>
                <div className={estilos.opcoesEmLinha} role="group" aria-label="Escolher dificuldade">
                  {(['facil','normal','dificil','impossivel'] as const).map(d => (
                    <Button key={d} variant="filter"
                      size="sm" aria-pressed={dificuldadeSelecionada === d} disabled={ocupado || !dificuldadesDisponiveis.includes(d)}
                      onClick={() => definirDificuldadeSelecionada(d)}>{nomesDasDificuldades[d]}</Button>
                  ))}
                </div>
                <PremiosDaDificuldade partida={partida} dificuldade={dificuldadeSelecionada} />
                {dificuldadesDisponiveis.length < 4 ? <p className="atenuado pequeno-texto">Vencer uma dificuldade abre a próxima.</p> : null}
                <div data-alvo="suprimentos">
                  <Button variant="primary" fullWidth disabled={ocupado} onClick={() => definirPreparando(true)}>
                    Preparar expedição
                  </Button>
                </div>
              </>
            ) : (
              <>
                {partida.combate.loboDerrotado ? (
                  <Button variant="primary" fullWidth disabled={ocupado} onClick={() => void tratarAceitarContrato()}>
                    Aceitar contrato
                  </Button>
                ) : <p data-tom="atencao">Vença antes a luta da Estrada Baixa.</p>}
              </>
            )}
          </Card>
          <Card className={estilos.incursaoPainel}>
            <h3>Incursão automática</h3>
            {partida.masmorra.dunLiathFacilConquistado ? (
              <>
                <p className="atenuado">O herói vai sozinho e seu trabalho para. Rende menos que explorar.</p>
                <div className={estilos.opcoesEmLinha} role="group" aria-label="Tipo de incursão">
                  {(['cautelosa', 'equilibrada', 'ousada'] as const).map(preset => (
                    <Button key={preset} size="sm"
                      variant="filter"
                      aria-pressed={presetDeIncursao === preset}
                      disabled={ocupado}
                      onClick={() => definirPresetDeIncursao(preset)}>
                      {nomesDosPresets[preset]}
                    </Button>
                  ))}
                </div>
                <p>
                  {presetDeIncursao === 'cautelosa' ? <>15 min · <span data-tom={obterTomDaChance(.82)}>82% de chance</span> · 1 Viga</> :
                    presetDeIncursao === 'equilibrada' ? <>30 min · <span data-tom={obterTomDaChance(.67)}>67% de chance</span> · 3 Vigas</> :
                      <>60 min · <span data-tom={obterTomDaChance(.52)}>52% de chance</span> · 8 Vigas</>}
                </p>
                <p className="atenuado">A chance aumenta com seu nível. O Mercado compra as Vigas.</p>
                <Button variant="secondary" fullWidth disabled={ocupado} onClick={() => void tratarIniciarIncursao()}>
                  Iniciar Incursão Automática
                </Button>
                {partida.masmorra.ultimaIncursaoAutomatica ? (
                  <p className="atenuado">
                    Última: <span data-tom={partida.masmorra.ultimaIncursaoAutomatica.sucesso ? 'ganho' : 'perigo'}>{partida.masmorra.ultimaIncursaoAutomatica.sucesso ? 'sucesso' : 'falha'}</span>
                    {' · '}{nomesDosPresets[partida.masmorra.ultimaIncursaoAutomatica.preset]}
                  </p>
                ) : null}
              </>
            ) : <p className="atenuado">Mande o herói sozinho para a masmorra. Abre quando você vencer Dún Liath no Fácil.</p>}
          </Card>
        </div>
      </section>
    );
  }

  if (!atualSala) {
    return (
      <p className="emLinha-mensagem">
        Não foi possível abrir esta sala.
      </p>
    );
  }

  const emChefePortao = atualSala.id === "sala.chefe-portao";
  const noChefe = atualSala.id === "sala.fairtheoir";
  const bloqueado = ocupado || luta.ativa;
  const evento = obterEventoDaMasmorra(atualSala.idDoEvento);
  const aguardaDecisao = Boolean(evento && !salaResolvido) || atualSala.id === "sala.protetor" && !execucao.decisaoSobreOProtetor;
  const temBusca = salaPermiteBusca(atualSala);
  const obterInimigo = (id: string) => {
    const base = catalogoDaMasmorra.obterDefinicaoDeInimigo(id);
    return base ? adaptarInimigoParaDificuldade(base, execucao.dificuldade) : null;
  };
  const inimigo = atualSala.idDaDefinicaoDoInimigo
    ? obterInimigo(momento?.segundaFase ? 'inimigo.fairtheoir-fase2' : atualSala.idDaDefinicaoDoInimigo) : null;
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
  const ramoEscolha = salaResolvido && atualSala.idsDasProximasSalas.length > 1;
  const rotas = atualSala.idsDasProximasSalas.flatMap((id) => {
    const sala = mapaDaExpedicao.salas.find(candidata => candidata.id === id);
    if (!sala) return [];
    const requisito = sala.requisitoDeItemParaEntrar;
    const bloqueada = requisito && portasTrancadas.includes(id);
    const titulo = atualSala.pistasDasSaidas?.[id] ?? (
      id === 'sala.alojamentos' ? 'Marcas recentes atravessam a poeira rumo ao quartel.'
        : id === 'sala.administracao' ? 'Uma porta antiga traz o selo corroído da guarnição.'
          : 'Um corredor de pedra molhada segue para o interior.'
    );
    return [{
      id, titulo, confirmar: 'Seguir por esta rota',
      detalhe: ramoEscolha ? 'O outro caminho se fecha nesta expedição.' : 'Seguir adiante.',
      ...(bloqueada ? { bloqueio: `Requer ${nomearItem(requisito)}.` } : {}),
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
          <p className="secao-chamada">Dún Liath · {nomesDasDificuldades[execucao.dificuldade]}</p>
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
            <CenaDaMasmorra mapa={mapaDaExpedicao} expedicao={execucao} sala={atualSala} classe={partida.personagem.idDaClasse}
              portasTrancadas={portasTrancadas} portaSelecionada={rotaSelecionada} ultimaResposta={ultimaResposta} controle={palco} aoTocar={tocarNaSala}
              tocavel={!comBotoes} indicacao={indicacao} aoFalhar={definirSemCena} semMapa={Boolean(orientacao)}
              barras={momento && inimigo ? <BarrasDaLuta nome={partida.personagem.nome} recursos={execucao.recursos} momento={momento} inimigo={inimigo} /> : null}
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
            {orientacao ? null : <><p className="atenuado">{atualSala.descricao ?? salaTexto[atualSala.id] ?? 'A fortificação muda, mas as marcas da guerra e da ocupação permanecem.'}</p>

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
            </div></>}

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
                  escolhas={evento.escolhas.map(({ id, titulo, detalhe }) => ({ id, titulo, detalhe, confirmar: titulo }))}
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
              <p className="secao-chamada">Último encontro</p>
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

          {salaResolvido && emChefePortao && (
            <EscolhasDaMasmorra
              key={atualSala.id}
              titulo="Portão do Bastião"
              escolhas={[
                ...(execucao.extracaoSeguraDisponivel ? [{
                  id: 'extrair', titulo: 'Voltar com o que achou', confirmar: 'Retornar com o saque',
                  detalhe: 'Encerra a expedição e guarda tudo.',
                }] : []),
                ...rotas.map(rota => ({
                  ...rota, titulo: 'Abrir o portão', confirmar: 'Abrir o portão',
                  detalhe: 'Enfrentar Fairtheoir. A bolsa continua em risco.',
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
              <h3>Fairtheoir caiu.</h3>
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
          <Card appearance="framed" className="expedicao-bolsa">
            <p className="secao-chamada">Bolsa da expedição</p>
            <h3 data-tom={execucao.bolsaDaExpedicao.length + execucao.equipamentosDaExpedicao.length > 0 ? 'perigo' : undefined}>Em risco</h3>
            {execucao.bolsaDaExpedicao.length === 0 &&
            execucao.equipamentosDaExpedicao.length === 0 ? (
              <p className="atenuado">Nada encontrado nesta expedição ainda.</p>
            ) : null}
            {execucao.bolsaDaExpedicao.map((pilha) => (
              <div className={estilos.linhaSaque} key={pilha.idDaDefinicao}>
                <IconeDoJogo icone={obterIconeDoItem(pilha.idDaDefinicao)} tamanho={24} />
                <span>{nomearItem(pilha.idDaDefinicao)}</span>
                <strong>×{pilha.quantidade}</strong>
              </div>
            ))}
            {execucao.equipamentosDaExpedicao.map((item, indice) => (
              <div className={estilos.linhaSaque} key={`${item.idDaDefinicao}-${indice}`}>
                <IconeDoJogo icone={obterIconeDoEquipamento(item.idDaDefinicao)} tamanho={24} />
                <span>{obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome ?? item.idDaDefinicao}</span>
                <strong data-tom={obterTomDaRaridade(item.raridade)}>{rotulosDasRaridades[item.raridade]}</strong>
              </div>
            ))}
            <p className="risco-texto">
              <strong>Se perder a luta, você perde o que está aqui.</strong>
            </p>
          </Card>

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
    </section>
  );
}
