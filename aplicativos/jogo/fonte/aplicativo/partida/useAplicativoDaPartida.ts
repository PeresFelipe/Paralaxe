/** @file Coração do aplicativo: abre, cria e troca partidas, processa o trabalho a cada cinco segundos, passa todo comando pela fila que salva e avisa o que mudou. */
import { formatarAusencia } from "@/compartilhado/apresentacao/formatarAusencia";
import type { TipoDoAviso } from "@/funcionalidades/avisos/historicoDeAvisos";
import { criarPartidaDeDebug } from './partidaDeDebug';
import { criarAcoesDaCidade } from './acoesDaCidade';
import { criarAcoesDeOficios } from './acoesDeOficios';
import { criarAcoesDoBanco } from "./acoesDoBanco";
import { criarAcoesDoPersonagem } from './acoesDoPersonagem';
import {
  CARTAS,
  CLASSES_DE_PERSONAGEM,
  obterAvisoDeFabricacaoDaJornada,
  obterResumoDeRetornoDaJornada,
  PRESENTES_INICIAIS,
  VERSAO_DO_CONTEUDO
} from "@paralaxe/conteudo";
import {
  criarPartidaLocal,
  obterLugarDaExpedicao,
  abrirPacoteDeCartas,
  type EspacoDaCarta,
  trocarPacotesExcedentesPorMoedas,
  equiparCarta,
  concederPacotesPorMarcos,
  pausarTrabalhoAtualDuranteRisco,
  renomearPersonagem,
  type IdDaClasseDoPersonagem,
  type IdDoPresente,
  type PartidaLocal
} from "@paralaxe/dominio";
import type { RepositorioDePartidasLocais } from "@paralaxe/interface";
import { useCallback, useEffect, useRef, useState } from "react";
import { atualizarProgressoDerivado,criarFilaDeAlteracoesDaPartida,type AlteracaoDaPartida,type MensagemDaAlteracao } from "@/compartilhado/partida/alteracoesDaPartida";
import {
  atualizarPartidaNaLista,
  criarIdDaPartida,
  processarTrabalhoAtual,
} from "./partida";
import { obterDetalhesDoRetorno } from "@/funcionalidades/retorno/resumoDoRetorno";
import { obterAvisoDePacote, obterOficioEmCurso } from "@/funcionalidades/cartas/pacotes";
import { obterAvisoDasAmizades } from "@/funcionalidades/cidade/amizades/amizades";
import { obterAvisoDasMissoes } from "@/funcionalidades/cidade/missoes/missoes";
import { obterAvisoDoQuadro } from "@/funcionalidades/cidade/pedidos/pedidos";
import { descreverLiberadas, obterConquistasLiberadas } from "@/funcionalidades/conquistas/conquistasLiberadas";
import { useConquistas } from "@/funcionalidades/conquistas/useConquistas";
import { guardarAvisoRecente, type AvisoRecente } from "@/funcionalidades/avisos/historicoDeAvisos";
import { obterDuracaoDoAviso } from "@/compartilhado/preferencias/preferenciasDeLeitura";
import type { ResumoDoPeriodoAusente } from "@/funcionalidades/retorno/TelaDeRetorno";

type Tela = "carregando" | "partida-listar" | "criar" | "jogo" | "erro";

interface Aviso {
  textoExibido: string;
  tipo: TipoDoAviso;
  /** Confirmações de rotina somem sozinhas; erros e orientações esperam a pessoa fechar. */
  passageiro?: boolean;
}


export function useAplicativoDaPartida(repositorioDePartidas: RepositorioDePartidasLocais) {
  const [tela, definirTela] = useState<Tela>("carregando");
  const [partidas, definirPartidas] = useState<PartidaLocal[]>([]);
  const [partidaAtiva, definirAtivoPartida] = useState<PartidaLocal | null>(null);
  const [nomeDoPersonagem, definirPersonagemNome] = useState("");
  const [idDaClasseSelecionada, definirIdDaClasseSelecionada] =
    useState<IdDaClasseDoPersonagem | null>(null);
  const [selecionadoPresenteId, definirSelecionadoPresenteId] = useState<IdDoPresente | null>(null);
  const [criacaoPasso, definirCriacaoPasso] = useState(0);
  const [aviso, definirAvisoNaTela] = useState<Aviso | null>(null);
  const [avisosRecentes, definirAvisosRecentes] = useState<AvisoRecente[]>([]);
  function definirAviso(novo: Aviso | null) {
    definirAvisoNaTela(novo);
    if (novo) definirAvisosRecentes(lista => guardarAvisoRecente(lista, novo.textoExibido, novo.tipo, Date.now()));
  }
  useEffect(() => {
    if (!aviso?.passageiro) return;
    const duracao = obterDuracaoDoAviso();
    if (duracao === null) return;
    const espera = window.setTimeout(() => definirAvisoNaTela(atual => atual === aviso ? null : atual), duracao);
    return () => window.clearTimeout(espera);
  }, [aviso]);
  const { conquistas, registrar: registrarConquistas, recomecar: recomecarConquistas } = useConquistas();
  /** Chamado depois de gravar: o aviso nunca promete moedas que o save não tem. */
  function anunciarConquistas(antes: PartidaLocal, depois: PartidaLocal) {
    const ids = obterConquistasLiberadas(antes, depois);
    const texto = descreverLiberadas(ids);
    if (!texto) return;
    registrarConquistas(ids);
    definirAvisosRecentes(lista => guardarAvisoRecente(lista, texto, "conquista", Date.now()));
  }
  const mensagem = aviso?.textoExibido ?? null;
  const [ultimoResultadoDoTrabalho, definirUltimoTrabalhoResultado] = useState<string | null>(null);
  const [ausenteResumo, definirAusenteResumo] = useState<ResumoDoPeriodoAusente | null>(
    null,
  );
  const [ehSalvando, definirEhSalvando] = useState(false);
  const [ehPreparandoDebug, definirEhPreparandoDebug] = useState(false);
  const debugPendente = useRef(false);
  const [riscoAtivo, atualizarRiscoAtivo] = useState(false);
  const referenciaDeRisco = useRef(false);
  const definirRiscoAtivo = useCallback((ativo: boolean) => {
    referenciaDeRisco.current = ativo;
    atualizarRiscoAtivo(ativo);
  }, []);
  // A referência permite consultar a versão corrente dentro de Promises e intervalos, sem capturar uma renderização antiga.
  const referenciaDaPartidaAtiva = useRef<PartidaLocal | null>(null);
  const filaRef = useRef<ReturnType<typeof criarFilaDeAlteracoesDaPartida> | null>(null);
  if (!filaRef.current) filaRef.current = criarFilaDeAlteracoesDaPartida({
    obterAtual: () => referenciaDaPartidaAtiva.current,
    salvar: partida => repositorioDePartidas.salvar(partida),
    confirmar: partida => {
      referenciaDaPartidaAtiva.current = partida;
      definirAtivoPartida(partida);
      definirPartidas(anterior => atualizarPartidaNaLista(anterior, partida));
    },
  });
  const filaDeAlteracoes = filaRef.current;

  function definirErro(erro: unknown, padrao: string) {
    definirAviso({ textoExibido: erro instanceof Error ? erro.message : padrao, tipo: "erro" });
  }

  function definirMensagem(textoExibido: string | null) {
    definirAviso(textoExibido ? { textoExibido, tipo: "informacao" } : null);
  }

  /** Atualiza a referência síncrona e o estado de renderização juntos para ações assíncronas enxergarem a mesma partida. */
  function selecionarPartidaAtiva(partida: PartidaLocal | null) {
    // Os avisos são de quem está jogando: outro personagem começa com a lista vazia.
    if (partida?.idDaPartida !== referenciaDaPartidaAtiva.current?.idDaPartida) { definirAvisosRecentes([]); recomecarConquistas(); }
    referenciaDaPartidaAtiva.current = partida;
    definirAtivoPartida(partida);
  }

  // O processamento e as ações partem da última partida salva, em ordem.
  // Selecionar uma meta durante um ciclo não pode sobrescrever ingredientes ou conquistas.
  /**
   * Enfileira uma transformação sobre a versão mais recente da partida e só atualiza a tela após salvar.
   * Confere o ID capturado para uma ação antiga não atingir outro personagem selecionado depois.
   */
  function aplicarAlteracaoNaPartidaAtiva(
    atualizar: (atual: PartidaLocal) => PartidaLocal,
    textoExibido?: string | (() => string | undefined),
  ): Promise<PartidaLocal> {
    return filaDeAlteracoes.aplicar(
      atual => concederPacotesPorMarcos(atualizarProgressoDerivado(atualizar(atual))),
      (antes, proxima) => {
        anunciarConquistas(antes, proxima);
        const marco = [obterAvisoDeFabricacaoDaJornada(antes, proxima) ?? obterAvisoDePacote(antes, proxima), obterAvisoDoQuadro(antes, proxima), obterAvisoDasMissoes(antes, proxima), obterAvisoDasAmizades(antes, proxima)].filter(Boolean).join(" ") || null;
        const informacao = typeof textoExibido === "function" ? textoExibido() : textoExibido;
        if (marco) definirAviso({ textoExibido: marco, tipo: "conquista", passageiro: true });
        else if (informacao) definirAviso({ textoExibido: informacao, tipo: "informacao", passageiro: true });
      },
    );
  }

  // A carga inicial escolhe a lista de partidas ou o assistente. A limpeza impede atualizar uma montagem já cancelada.
  useEffect(() => {
    let cancelado = false;

    repositorioDePartidas
      .listar()
      .then((armazenadoPartidas) => {
        if (cancelado) return;
        definirPartidas(armazenadoPartidas);
        const ilegiveis = repositorioDePartidas.quantidadeIlegivel?.() ?? 0;
        if (ilegiveis > 0) definirMensagem(`${ilegiveis} personagem(ns) com dados danificados não apareceram na lista. Os outros estão normais.`);
        definirTela(armazenadoPartidas.length > 0 ? "partida-listar" : "criar");
      })
      .catch((erro: unknown) => {
        if (cancelado) return;
        definirErro(erro, "Não foi possível carregar seus personagens.");
        definirTela("erro");
      });

    return () => {
      cancelado = true;
    };
  }, []);

  // O intervalo apenas solicita atualização a cada cinco segundos; as regras usam horários, não a quantidade de disparos.
  useEffect(() => {
    if (tela !== "jogo" || !partidaAtiva) return;
    if (riscoAtivo || partidaAtiva.masmorra.expedicaoAtiva || partidaAtiva.masmorra.incursaoAutomaticaAtiva) return;
    if (!partidaAtiva.ocioso.atividadeAtiva && !partidaAtiva.fabricacao.receitaAtiva)
      return;

    const temporizador = window.setInterval(() => {
      let resultado: ReturnType<typeof processarTrabalhoAtual> | null = null;
      void aplicarAlteracaoNaPartidaAtiva(
        (atual) => {
          // Um disparo já enfileirado pode sobreviver à limpeza do intervalo pelo React.
          if (referenciaDeRisco.current || atual.masmorra.expedicaoAtiva || atual.masmorra.incursaoAutomaticaAtiva) return atual;
          resultado = processarTrabalhoAtual(atual, new Date().toISOString());
          return resultado.partida;
        },
        () =>
          resultado &&
          !resultado.partida.ocioso.atividadeAtiva &&
          !resultado.partida.fabricacao.receitaAtiva
            ? (resultado.textoExibido ?? undefined)
            : undefined,
      )
        .then(() => {
          if (resultado?.textoExibido) definirUltimoTrabalhoResultado(resultado.textoExibido);
        })
        .catch((erro: unknown) => {
          definirErro(erro, "Não foi possível salvar o progresso do trabalho.");
        });
    }, 5000);

    return () => window.clearInterval(temporizador);
  }, [tela, partidaAtiva, riscoAtivo]);

  /** Comandos de telas recebem a versão corrente da fila, preservando alterações independentes. */
  async function persistirPartidaAtiva(alterar: AlteracaoDaPartida, textoExibido?: MensagemDaAlteracao) {
    try { return await aplicarAlteracaoNaPartidaAtiva(alterar, textoExibido); }
    catch (erro) {
      definirErro(erro, "Não foi possível salvar a alteração.");
      throw erro;
    }
  }

  /**
   * Bloqueia o processamento periódico, credita o trabalho pendente e congela seu relógio antes do encontro.
   * Se a gravação falhar, remove o bloqueio e propaga o erro ao componente que iniciou a ação.
   */
  async function prepararRisco() {
    if (debugPendente.current) throw new Error("Aguarde a preparação do debug antes de iniciar um encontro.");
    if (!partidaAtiva) throw new Error("Nenhum personagem ativo.");
    definirRiscoAtivo(true);
    try {
      return await aplicarAlteracaoNaPartidaAtiva((atual) => {
        const agora = new Date().toISOString();
        return pausarTrabalhoAtualDuranteRisco(
          processarTrabalhoAtual(atual, agora).partida,
          agora,
        );
      });
    } catch (erro) {
      definirRiscoAtivo(false);
      throw erro;
    }
  }

  /** Resolve classe e presente pelo catálogo, constrói a partida no domínio e só entra no jogo após salvá-la. */
  async function tratarCriarPartida() {
    const classeDoPersonagem = CLASSES_DE_PERSONAGEM.find(
      (definicao) => definicao.id === idDaClasseSelecionada,
    );
    const presente = PRESENTES_INICIAIS.find(
      (definicao) => definicao.id === selecionadoPresenteId,
    );
    if (!classeDoPersonagem || !presente || !nomeDoPersonagem.trim()) return;

    definirEhSalvando(true);
    definirMensagem(null);

    try {
      const agora = new Date().toISOString();
      const partida = atualizarProgressoDerivado(criarPartidaLocal({
        idDaPartida: criarIdDaPartida(),
        criadoEm: agora,
        versaoDoConteudo: VERSAO_DO_CONTEUDO,
        nomeDoPersonagem,
        classeDoPersonagem,
        presente,
      }));
      await repositorioDePartidas.salvar(partida);
      definirPartidas((atual) => [partida, ...atual]);
      selecionarPartidaAtiva(partida);
      definirRiscoAtivo(false);
      definirAusenteResumo(null);
      definirTela("jogo");
    } catch (erro) {
      definirErro(erro, "Não foi possível criar o personagem.");
    } finally {
      definirEhSalvando(false);
    }
  }

  /**
   * Espera gravações anteriores, relê a partida e processa a ausência antes de mostrar o resumo.
   * Expedições em andamento retomam seu estado persistido sem gerar trabalho seguro durante a ausência.
   */
  async function tratarCarregarPartida(idDaPartida: string) {
    definirMensagem(null);
    definirAusenteResumo(null);
    definirUltimoTrabalhoResultado(null);
    try {
      await filaDeAlteracoes.aguardar();
      const partidaLida = await repositorioDePartidas.obter(idDaPartida);
      if (!partidaLida) {
        definirMensagem("Este personagem não está mais neste navegador.");
        return;
      }

      const armazenado = atualizarProgressoDerivado(partidaLida)

      if (armazenado.masmorra.expedicaoAtiva || armazenado.masmorra.incursaoAutomaticaAtiva) {
        if (armazenado !== partidaLida) await repositorioDePartidas.salvar(armazenado)
        selecionarPartidaAtiva(armazenado);
        anunciarConquistas(partidaLida, armazenado);
        definirPartidas((atual) => atualizarPartidaNaLista(atual, armazenado));
        definirRiscoAtivo(true);
        definirMensagem(
          armazenado.masmorra.incursaoAutomaticaAtiva
            ? "Incursão Automática em andamento. Seu progresso foi preservado."
            : `Expedição em ${obterLugarDaExpedicao(armazenado.masmorra).nome} em andamento. Retome do ponto em que parou.`,
        );
        definirTela("jogo");
        return;
      }

      const agora = new Date().toISOString();
      const ausencia = Date.parse(agora) - Date.parse(armazenado.atualizadoEm);
      const resultado = processarTrabalhoAtual(armazenado, agora);
      const partidaProcessada = concederPacotesPorMarcos(atualizarProgressoDerivado(resultado.partida))
      await repositorioDePartidas.salvar(partidaProcessada);
      definirPartidas((atual) => atualizarPartidaNaLista(atual, partidaProcessada));
      selecionarPartidaAtiva(partidaProcessada);
      anunciarConquistas(partidaLida, partidaProcessada);
      definirRiscoAtivo(false);
      definirTela("jogo");

      // Os ganhos já foram gravados acima. O botão Continuar do resumo apenas fecha a apresentação, sem concedê-los novamente.
      if (resultado.textoExibido && ausencia >= 60_000) {
        definirAusenteResumo({
          duracao: formatarAusencia(ausencia),
          resultado: resultado.textoExibido,
          meta: obterResumoDeRetornoDaJornada(armazenado, partidaProcessada),
          marco: [obterAvisoDeFabricacaoDaJornada(armazenado, partidaProcessada), obterAvisoDePacote(armazenado, partidaProcessada), obterAvisoDoQuadro(armazenado, partidaProcessada), obterAvisoDasMissoes(armazenado, partidaProcessada), obterAvisoDasAmizades(armazenado, partidaProcessada)].filter(Boolean).join(' ') || null,
          detalhes: obterDetalhesDoRetorno(armazenado, partidaProcessada, ausencia, resultado.textoExibido),
        });
      } else if (resultado.textoExibido) {
        const marco = obterAvisoDeFabricacaoDaJornada(armazenado, partidaProcessada) ?? obterAvisoDePacote(armazenado, partidaProcessada);
        definirAviso({
          textoExibido: marco ?? resultado.textoExibido,
          tipo: marco ? "conquista" : "informacao",
        });
      }
    } catch (erro) {
      definirErro(erro, "Não foi possível abrir o personagem.");
    }
  }

  /** Na lista nenhum personagem está aberto; mesmo assim, espera gravações que tenham ficado na fila. */
  async function tratarRenomear(idDaPartida: string, nome: string) {
    await filaDeAlteracoes.aguardar();
    const lida = await repositorioDePartidas.obter(idDaPartida);
    if (!lida) throw new Error("Este personagem não está mais neste navegador.");
    const renomeada = renomearPersonagem(lida, nome);
    await repositorioDePartidas.salvar(renomeada);
    definirPartidas((atuais) => atuais.map((item) => item.idDaPartida === idDaPartida ? renomeada : item));
  }

  async function tratarExcluir(idDaPartida: string) {
    await filaDeAlteracoes.aguardar();
    await repositorioDePartidas.excluir(idDaPartida);
    definirPartidas((atuais) => atuais.filter((item) => item.idDaPartida !== idDaPartida));
  }

  /** Salva uma cópia de testes antes de selecioná-la; o personagem de origem permanece intacto. */
  async function tratarAbrirDebug() {
    if (debugPendente.current) return;
    debugPendente.current = true;
    definirEhPreparandoDebug(true);
    const idEsperado = referenciaDaPartidaAtiva.current?.idDaPartida;
    try {
      await filaDeAlteracoes.aguardar();
      const origem = referenciaDaPartidaAtiva.current;
      if (!origem || origem.idDaPartida !== idEsperado) throw new Error("O personagem ativo mudou. Tente novamente.");
      if (referenciaDeRisco.current || origem.masmorra.expedicaoAtiva || origem.masmorra.incursaoAutomaticaAtiva) {
        throw new Error("Abra o debug após retornar a um lugar seguro.");
      }
      const id = origem.depuracao ? origem.idDaPartida : `debug-${criarIdDaPartida()}`;
      const debug = origem.depuracao
        ? await aplicarAlteracaoNaPartidaAtiva(atual => {
            if (referenciaDeRisco.current || atual.masmorra.expedicaoAtiva || atual.masmorra.incursaoAutomaticaAtiva) {
              throw new Error("Reponha o debug após retornar a um lugar seguro.");
            }
            return criarPartidaDeDebug(atual, id, new Date().toISOString());
          })
        : criarPartidaDeDebug(origem, id, new Date().toISOString());
      if (!origem.depuracao) await repositorioDePartidas.salvar(debug);
      definirPartidas(atuais => [debug, ...atuais.filter(p => p.idDaPartida !== debug.idDaPartida)]);
      // Não rouba o foco se o jogador trocou de personagem enquanto a gravação estava em curso.
      if (referenciaDaPartidaAtiva.current?.idDaPartida !== idEsperado) return;
      selecionarPartidaAtiva(debug);
      definirRiscoAtivo(false);
      definirAusenteResumo(null);
      definirUltimoTrabalhoResultado(null);
      definirMensagem("Debug pronto: nível 99, Prestígio III, recursos e conteúdo liberados. Para voltar ao personagem original, use Escolher personagem.");
      definirTela("jogo");
    } catch (erro) {
      definirErro(erro, "Não foi possível preparar a partida de debug.");
    } finally {
      debugPendente.current = false;
      definirEhPreparandoDebug(false);
    }
  }

  /** Abre um pacote no save, em uma gravação atômica. Não avisa o resultado: a tela revela as cartas uma a uma. */
  async function tratarAbrirPacoteDeCartas() {
    const [semente] = globalThis.crypto.getRandomValues(new Uint32Array(1))
    const abertura: { resultado: ReturnType<typeof abrirPacoteDeCartas> | null } = { resultado: null }
    await persistirPartidaAtiva(atual => {
      abertura.resultado = abrirPacoteDeCartas(atual, CARTAS, semente!, new Date().toISOString(), obterOficioEmCurso(atual))
      return abertura.resultado.partida
    })
    if (!abertura.resultado) throw new Error('A abertura não retornou um resultado confirmado.')
    return abertura.resultado
  }

  async function tratarTrocarPacotesPorMoedas() {
    await persistirPartidaAtiva(atual => trocarPacotesExcedentesPorMoedas(atual, CARTAS, new Date().toISOString()), 'Pacotes trocados por moedas.')
  }

  /** Sem aviso: a própria carta mostra a troca. */
  async function tratarEquiparCarta(espaco: EspacoDaCarta, idDaCarta: string | null) {
    await persistirPartidaAtiva(atual => equiparCarta(atual, espaco, idDaCarta, CARTAS, new Date().toISOString()))
  }

  const portasDasAcoes = {
    persistir: persistirPartidaAtiva,
    agora: () => new Date().toISOString(),
    estaEmRisco: () => referenciaDeRisco.current,
  };
  const {
    tratarIniciarAtividade, tratarIniciarAtividadeSecundaria, tratarIniciarAtividadeTerciaria,
    tratarPararAtividadeTerciaria, tratarPararAtividadeSecundaria,
    tratarIniciarReceitaSecundaria, tratarIniciarReceitaTerciaria,
    tratarPararReceitaTerciaria, tratarPararReceitaSecundaria,
    tratarResponderMinigame, tratarAlterarPrioridadeDeOficio,
    tratarIniciarReceita, tratarPararTrabalho, tratarPrestigiarProfissao,
  } = criarAcoesDeOficios(portasDasAcoes);
  const { tratarConcluirProjeto, tratarComprarOfertaDoMercado, tratarAmpliar, tratarAlternarTrava, tratarVenderPilha, tratarVenderEquipamento } = criarAcoesDaCidade(portasDasAcoes);
  const {
    tratarEscolherJornadaMeta, tratarEquipar, tratarDistribuirAtributos, tratarRefazerAtributos,
    tratarDesbloquearPrestigioNo, tratarRealizarPersonagemPrestigio,
  } = criarAcoesDoPersonagem(portasDasAcoes);

  const { tratarDepositarBancoPilha, tratarRetirarBancoPilha,
    tratarDepositarBancoEquipamento, tratarRetirarBancoEquipamento } =
    criarAcoesDoBanco(persistirPartidaAtiva, definirMensagem);

  /** Limpa somente as escolhas transitórias do assistente; criar outro personagem não remove partidas existentes. */
  function iniciarNovoPartida() {
    definirPersonagemNome("");
    definirIdDaClasseSelecionada(null);
    definirSelecionadoPresenteId(null);
    definirCriacaoPasso(0);
    definirMensagem(null);
    definirAusenteResumo(null);
    definirRiscoAtivo(false);
    definirTela("criar");
  }

  /** Sai da seleção atual e retorna à lista, limpando mensagens e contexto transitório de risco. */
  function alternarPartida() {
    selecionarPartidaAtiva(null);
    definirUltimoTrabalhoResultado(null);
    definirAusenteResumo(null);
    definirRiscoAtivo(false);
    definirMensagem(null);
    definirTela("partida-listar");
  }

  async function encerrarAcessoLocal(aoSair: () => void) {
    try {
      if (referenciaDeRisco.current || debugPendente.current || ehSalvando) throw new Error("Conclua a ação atual antes de sair.");
      await filaDeAlteracoes.aguardar();
      if (referenciaDeRisco.current || referenciaDaPartidaAtiva.current?.masmorra.expedicaoAtiva || referenciaDaPartidaAtiva.current?.masmorra.incursaoAutomaticaAtiva) throw new Error("Retorne a um lugar seguro antes de sair.");
      alternarPartida();
      aoSair();
    } catch (erro) { definirErro(erro, "Não foi possível sair agora."); }
  }


  return {
    tela,
    definirTela,
    partidas,
    definirPartidas,
    partidaAtiva,
    definirAtivoPartida,
    nomeDoPersonagem,
    definirPersonagemNome,
    idDaClasseSelecionada,
    definirIdDaClasseSelecionada,
    selecionadoPresenteId,
    definirSelecionadoPresenteId,
    criacaoPasso,
    definirCriacaoPasso,
    aviso,
    mensagem,
    definirMensagem,
    ultimoResultadoDoTrabalho,
    definirUltimoTrabalhoResultado,
    ausenteResumo,
    definirAusenteResumo,
    ehSalvando,
    ehPreparandoDebug,
    tratarAbrirDebug,
    tratarAbrirPacoteDeCartas,
    tratarTrocarPacotesPorMoedas,
    tratarEquiparCarta,
    riscoAtivo,
    definirRiscoAtivo,
    tratarCriarPartida,
    tratarCarregarPartida,
    tratarRenomear,
    tratarExcluir,
    tratarIniciarAtividade,
    tratarIniciarAtividadeSecundaria,
    tratarPararAtividadeSecundaria,
    tratarIniciarAtividadeTerciaria,
    tratarPararAtividadeTerciaria,
    tratarIniciarReceita,
    tratarIniciarReceitaSecundaria,
    tratarPararReceitaSecundaria,
    tratarIniciarReceitaTerciaria,
    tratarPararReceitaTerciaria,
    tratarAlterarPrioridadeDeOficio,
    tratarResponderMinigame,
    tratarPararTrabalho,
    tratarPrestigiarProfissao,
    tratarConcluirProjeto,
    tratarComprarOfertaDoMercado, tratarAmpliar, tratarAlternarTrava, tratarVenderPilha, tratarVenderEquipamento,
    tratarEscolherJornadaMeta,
    tratarEquipar,
    tratarDistribuirAtributos,
    tratarRefazerAtributos,
    avisosRecentes,
    conquistas,
    tratarDesbloquearPrestigioNo,
    tratarRealizarPersonagemPrestigio,
    tratarDepositarBancoPilha,
    tratarRetirarBancoPilha,
    tratarDepositarBancoEquipamento,
    tratarRetirarBancoEquipamento,
    persistirPartidaAtiva,
    prepararRisco,
    iniciarNovoPartida,
    alternarPartida,
    encerrarAcessoLocal,
  };
}
