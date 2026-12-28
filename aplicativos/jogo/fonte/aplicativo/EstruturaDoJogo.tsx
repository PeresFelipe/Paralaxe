import AvisoDeConquista from "@/funcionalidades/conquistas/AvisoDeConquista";
import type { ConquistasDaVisita } from "@/funcionalidades/conquistas/useConquistas";
import type { AcessoDoJogador } from "@/funcionalidades/conta/CartaoDaConta";
import LimiteDeErroDaTela from '@/compartilhado/componentes/jogo/LimiteDeErroDaTela/LimiteDeErroDaTela'
import type { PersistirAlteracaoDaPartida } from "@/compartilhado/partida/alteracoesDaPartida";
/**
 * @file Estrutura visual da partida e navegação entre Personagem, Atividades, Aventura e Cidade.
 * Recebe a partida persistida e callbacks de Aplicativo; suas abas e painéis são estado
 * transitório de apresentação. Consultar outra tela não inicia nem cancela um trabalho.
 */
import {
  CLASSES_DE_PERSONAGEM,
  obterLicaoDeTecnica,
} from "@paralaxe/conteudo";
import {
  aprenderTecnica, obterLugarDaExpedicao, configurarCondicaoDefensiva, configurarEstiloDeCombate, configurarHabilidadesAtivas, refazerArvoreDePrestigio,
  type DistribuicaoDeAtributos,
  type EspacoDaCarta,
  type IdDaProfissao,
  type LugarAmpliavel,
  type PartidaLocal,
  type ResultadoDaAberturaDePacote,
  type PrioridadeDeOficio
} from "@paralaxe/dominio";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useSonsDaPartida } from "./som/useSonsDaPartida";
import { celebrar } from "@/compartilhado/animacao/eventosDeVida";
import { MODOS_DE_LARGURA, type ModoDeLargura } from "@/compartilhado/navegacao/modosDeLargura";
import { lembrarPreferenciaDeTela, usePreferenciaDeTela } from "@/compartilhado/ganchos/usePreferenciaDeTela";

import { Button } from "@/compartilhado/componentes/interface";
import AvisoDoJogo from "./estrutura/AvisoDoJogo";
import BarraLateral from "./estrutura/BarraLateral";
import BarraSuperior from "./estrutura/BarraSuperior";
import PaineisRapidos from "./estrutura/PaineisRapidos";
import { listarTrabalhosEmCurso, obterTrabalhoPrincipal } from "./estrutura/trabalhosEmCurso";
import {
  type AcoesDoLegado
} from '@/funcionalidades/cidade/obras/LegadoDaCidade';
import GradeDoInventario from "@/funcionalidades/inventario/GradeDoInventario";
import { contarPendenciasDoQuadro } from "@/funcionalidades/cidade/pedidos/pedidos";
import BoasVindas from "@/funcionalidades/guia/BoasVindas";
import GuiaDoJogador, { mostrarAlvo } from "@/funcionalidades/guia/GuiaDoJogador";
import { medidor } from "@/funcionalidades/medicao/medidor";
import { contarPassosConcluidos, obterAbasDoIniciante, obterDestinoPrincipalDoPasso, obterProximoPasso, type DestinoDoPasso } from "@/funcionalidades/guia/proximoPasso";
import { ResumoDaMetaDaJornada } from "@/funcionalidades/jornada/MetaDaJornada";
import type { AvisoRecente } from "@/funcionalidades/avisos/historicoDeAvisos";
import type { TemaDaInterface } from "@/compartilhado/ganchos/useTemaDaInterface";

import type { AbaDoPersonagem, DestinoPrincipal, PainelRapidoAtivo, TelaDaCidade, TelaDeAventura } from "@/compartilhado/navegacao/tiposDeNavegacao";
const TelaDoPersonagem = lazy(() => import("@/funcionalidades/personagem/TelaDoPersonagem"));
const ComponenteDaTelaDeAventura = lazy(() => import("@/funcionalidades/aventura/TelaDeAventura"));
const ComponenteDaTelaDaCidade = lazy(() => import("@/funcionalidades/cidade/TelaDaCidade"));
const TelaDeAtividades = lazy(() => import("@/funcionalidades/atividades/TelaDeAtividades"));
const TelaDeCartas = lazy(() => import("@/funcionalidades/cartas/TelaDeCartas"));
const TelaDeConfiguracoes = lazy(() => import("@/funcionalidades/configuracoes/TelaDeConfiguracoes"));

/** Contrato entre a coordenação da partida e suas telas. Alterações são enviadas pelos callbacks, não ao IndexedDB. */
type PropriedadesDeEstruturaDoJogo = {
  partida: PartidaLocal;
  mensagem: string | null;
  tipoDaMensagem: "informacao" | "conquista" | "erro";
  ultimoResultadoDoTrabalho: string | null;
  aoDispensarMensagem: () => void;
  riscoAtivo: boolean;
  aoAlterarEstadoDeRisco: (ativo: boolean) => void;
  aoAlternarPartida: () => void;
  aoSairDoAcesso?: () => Promise<void>;
  acesso: AcessoDoJogador;
  aoAbrirDebug: () => Promise<void>;
  aoAbrirPacoteDeCartas: () => Promise<ResultadoDaAberturaDePacote>;
  aoTrocarPacotesPorMoedas: () => Promise<void>;
  aoEquiparCarta: (espaco: EspacoDaCarta, idDaCarta: string | null) => Promise<void>;
  debugPendente: boolean;
  temaDaInterface: TemaDaInterface;
  aoAlternarTema: () => void;
  aoPersistir: PersistirAlteracaoDaPartida;
  aoConcluirProjeto: AcoesDoLegado['aoConcluirProjeto'];
  aoComprarOfertaDoMercado: (idDaOferta: string) => Promise<void>;
  aoVenderPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoAmpliar: (lugar: LugarAmpliavel) => Promise<void>;
  aoAlternarTrava: (id: string) => Promise<void>;
  aoVenderEquipamento: (idDaInstancia: string) => Promise<void>;
  prepararRisco: () => Promise<PartidaLocal>;
  aoIniciarAtividade: (idDaDefinicaoDaAtividade: string) => Promise<void>;
  aoIniciarAtividadeSecundaria: (id: string) => Promise<void>;
  aoPararAtividadeSecundaria: () => Promise<void>;
  aoIniciarAtividadeTerciaria: (id: string) => Promise<void>;
  aoPararAtividadeTerciaria: () => Promise<void>;
  aoAlterarPrioridade: (prioridade: PrioridadeDeOficio) => Promise<void>;
  aoResponderMinigame: (oficio: IdDaProfissao, resposta: number) => Promise<void>;
  aoIniciarReceitaSecundaria: (id: string) => Promise<void>;
  aoPararReceitaSecundaria: () => Promise<void>;
  aoIniciarReceitaTerciaria: (id: string) => Promise<void>;
  aoPararReceitaTerciaria: () => Promise<void>;
  aoIniciarReceita: (
    idDaDefinicaoDaReceita: string,
    idDaInstanciaDoEquipamentoAlvo?: string | null,
  ) => Promise<void>;
  aoEscolherMetaDaJornada: (idDaReceita: string | null) => Promise<void>;
  aoPararTrabalho: () => Promise<void>;
  aoPrestigiarProfissao: (idDaProfissao: IdDaProfissao) => Promise<void>;
  aoEquipar: (idDaInstancia: string) => Promise<void>;
  aoDistribuirAtributos: (distribuicao: DistribuicaoDeAtributos) => Promise<void>;
  aoRefazerAtributos: () => Promise<void>;
  avisosRecentes: readonly AvisoRecente[];
  conquistas: ConquistasDaVisita;
  aoRealizarPrestigioDoPersonagem: () => Promise<void>;
  aoDesbloquearNoDePrestigio: (noId: string) => Promise<void>;
  aoDepositarPilhaNoBanco: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoRetirarPilhaDoBanco: (
    idDaDefinicao: string,
    quantidade: number,
  ) => Promise<void>;
  aoDepositarEquipamentoNoBanco: (idDaInstancia: string) => Promise<void>;
  aoRetirarEquipamentoDoBanco: (idDaInstancia: string) => Promise<void>;
};

/** Compõe cabeçalho, navegação, conteúdo, resumo lateral e acesso ao progresso do trabalho. */
export default function EstruturaDoJogo({
  partida,
  mensagem,
  tipoDaMensagem,
  ultimoResultadoDoTrabalho,
  aoDispensarMensagem,
  riscoAtivo,
  aoAlterarEstadoDeRisco,
  aoAlternarPartida,
  aoSairDoAcesso,
  acesso,
  aoAbrirDebug,
  aoAbrirPacoteDeCartas,
  aoTrocarPacotesPorMoedas,
  aoEquiparCarta,
  debugPendente,
  temaDaInterface,
  aoAlternarTema,
  aoPersistir,
  aoConcluirProjeto,
  aoComprarOfertaDoMercado,
  aoVenderPilha,
  aoAmpliar,
  aoAlternarTrava,
  aoVenderEquipamento,
  prepararRisco,
  aoIniciarAtividade,
  aoIniciarAtividadeSecundaria,
  aoPararAtividadeSecundaria,
  aoIniciarAtividadeTerciaria,
  aoPararAtividadeTerciaria,
  aoIniciarReceita,
  aoIniciarReceitaSecundaria,
  aoPararReceitaSecundaria,
  aoIniciarReceitaTerciaria,
  aoPararReceitaTerciaria,
  aoAlterarPrioridade,
  aoResponderMinigame,
  aoEscolherMetaDaJornada,
  aoPararTrabalho,
  aoPrestigiarProfissao,
  aoEquipar,
  aoDistribuirAtributos,
  aoRefazerAtributos,
  avisosRecentes,
  conquistas,
  aoRealizarPrestigioDoPersonagem,
  aoDesbloquearNoDePrestigio,
  aoDepositarPilhaNoBanco,
  aoRetirarPilhaDoBanco,
  aoDepositarEquipamentoNoBanco,
  aoRetirarEquipamentoDoBanco,
}: PropriedadesDeEstruturaDoJogo) {
  // Preferências de interface não modificam o save; risco persistido sempre prevalece.
  const restaurarTela = !partida.masmorra.expedicaoAtiva && !partida.masmorra.incursaoAutomaticaAtiva;
  const chaveDaTela = partida.idDaPartida;
  // Configurações fica fora da lista restaurável: ao reabrir a partida (ou voltar de "Escolher personagem"), o jogo abre numa tela de jogo.
  // Uma partida que nunca trabalhou abre já na Mineração, onde está o primeiro passo.
  const [comecando] = useState(() => obterProximoPasso(partida)?.id === "coletar");
  const [destino, definirDestino] = usePreferenciaDeTela<DestinoPrincipal>(
    `${chaveDaTela}.destino`, restaurarTela ? comecando ? "atividades" : "personagem" : "aventura", ["personagem", "atividades", "cartas", "aventura", "cidade"], restaurarTela,
  );
  const [personagemAba, definirPersonagemAba] = usePreferenciaDeTela<AbaDoPersonagem>(
    `${chaveDaTela}.personagem`, "visaoGeral", ["visaoGeral", "atributos", "tecnicas", "inventario", "prestigio", "conquistas"],
  );
  const [profissaoSelecionada, definirSelecionadoProfissao] = usePreferenciaDeTela<IdDaProfissao>(
    `${chaveDaTela}.oficio`, obterTrabalhoPrincipal(partida)?.idDaProfissao ?? "mineracao", ["mineracao", "lenhador", "pesca", "herbologia", "metalurgia", "forja", "culinaria"],
  );
  // A tela de Atividades abre só com os quadrados; atalhos para um ofício já o trazem expandido.
  const [oficioAberto, definirOficioAberto] = useState(comecando);
  const [aventuraTelaDoJogo, definirAventuraTelaDoJogo] = usePreferenciaDeTela<TelaDeAventura>(
    `${chaveDaTela}.aventura`, restaurarTela ? "visaoGeral" : "masmorra", ["visaoGeral", "servico", "masmorra", "grupo"], restaurarTela,
  );
  const [cidadeTelaDoJogo, definirCidadeTelaDoJogo] = usePreferenciaDeTela<TelaDaCidade>(
    `${chaveDaTela}.cidade`, "visaoGeral", ["visaoGeral", "taverna", "mercado", "banco", "codice", "reconstrucao", "pedidos"],
  );
  const [larguraDeLeitura, definirLarguraDeLeitura] = usePreferenciaDeTela<ModoDeLargura>(
    "largura-de-leitura", "normal", MODOS_DE_LARGURA,
  );
  const [guia, definirGuia] = usePreferenciaDeTela<"visivel" | "oculto">(`${chaveDaTela}.guia`, "visivel", ["visivel", "oculto"]);
  const [abertura, definirAbertura] = usePreferenciaDeTela<"nova" | "vista">(`${chaveDaTela}.abertura`, "nova", ["nova", "vista"]);
  // Só partidas começadas assim recebem as abas aos poucos; as que já existiam mantêm o menu inteiro.
  const [menu] = usePreferenciaDeTela<"aos-poucos" | "completo">(`${chaveDaTela}.menu`, comecando ? "aos-poucos" : "completo", ["aos-poucos", "completo"]);
  const [rapidoPainel, definirRapidoPainel] = useState<PainelRapidoAtivo>(null);
  const [preparacaoAtivo, definirPreparacaoAtivo] = useState(false);
  const [espacoDasCartas, definirEspacoDasCartas] = useState<EspacoDaCarta | null>(null);
  const pacotes = partida.cartas.pacotesDisponiveis;
  const pedidosProntos = contarPendenciasDoQuadro(partida);

  const nomeDaClasse = CLASSES_DE_PERSONAGEM.find(
    (item) => item.id === partida.personagem.idDaClasse,
  )?.nome;
  const trabalho = obterTrabalhoPrincipal(partida);
  const trabalhosEmExecucao = listarTrabalhosEmCurso(partida);
  const numeroDeTrabalhosAtivos = trabalhosEmExecucao.length;
  const masmorraAtivo = Boolean(partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva);
  // O risco temporário do combate e a expedição persistida bloqueiam a navegação e pausam o indicador de trabalho.
  const focadoRisco = riscoAtivo || masmorraAtivo;
  // Uma orientação por vez: em Atividades a meta de fabricação só aparece depois do tutorial.
  const proximoPasso = guia === "visivel" && !focadoRisco && destino !== "configuracoes" ? obterProximoPasso(partida, destino === "aventura") : null;
  const telaAtual = destino === "cidade" ? `cidade/${cidadeTelaDoJogo}` : destino === "aventura" ? `aventura/${aventuraTelaDoJogo}` : destino;
  const telaMedida = destino === "personagem" ? `personagem/${personagemAba}` as const : destino === "cidade" ? `cidade/${cidadeTelaDoJogo}` as const
    : destino === "aventura" ? `aventura/${aventuraTelaDoJogo}` as const : destino;
  useEffect(() => { medidor.verTela(telaMedida); }, [telaMedida]);
  useEffect(() => { medidor.verTutorial(partida.idDaPartida, contarPassosConcluidos(partida)); }, [partida]);
  const mostrarPasso = proximoPasso && (proximoPasso.longa ? telaAtual === "aventura/visaoGeral" || telaAtual === "cidade/visaoGeral"
    : proximoPasso.numero !== null || destino !== "atividades");
  const passoVisivel = mostrarPasso ? proximoPasso : null;
  const noLugarDoPasso = passoVisivel !== null && estaNoLugar(passoVisivel.destino);
  const destinoSugerido = passoVisivel && !noLugarDoPasso ? obterDestinoPrincipalDoPasso(passoVisivel) : null;
  const abasDoIniciante = menu === "aos-poucos" && guia === "visivel" && !focadoRisco ? obterAbasDoIniciante(partida) : null;
  const iniciante = passoVisivel?.numero != null;
  const conteudoRef = useRef<HTMLElement>(null);
  const ultimaTela = useRef(telaAtual);

  useEffect(() => {
    const mudou = ultimaTela.current !== telaAtual;
    ultimaTela.current = telaAtual;
    // Voltar ou abrir uma bancada pode desmontar o controle que tinha o foco.
    if (mudou && document.activeElement === document.body) conteudoRef.current?.focus();
  }, [telaAtual]);

  /** Muda o destino principal em contexto seguro e fecha consultas rápidas para evitar painéis fora de contexto. */
  function ir(proximo: DestinoPrincipal) {
    if (focadoRisco) return;
    definirEspacoDasCartas(null);
    definirDestino(proximo);
    definirRapidoPainel(null);

  }

  /** Direciona para uma bancada específica de Aventura e fecha a consulta rápida que originou a navegação. */
  function abrirAventura(telaDoJogo: TelaDeAventura) {
    definirDestino("aventura");
    definirAventuraTelaDoJogo(telaDoJogo);
    definirRapidoPainel(null);
  }

  /** Sai do resumo da bolsa para a aba completa de inventário, mantendo a mesma partida. */
  function abrirCompletoInventario() {
    definirDestino("personagem");
    definirPersonagemAba("inventario");
    definirRapidoPainel(null);
  }

  /** Abre uma profissão para consulta; a troca de trabalho depende de um comando separado de início. */
  function abrirProfissao(profissao: IdDaProfissao) {
    if (focadoRisco) return;
    definirSelecionadoProfissao(profissao);
    definirOficioAberto(true);
    ir("atividades");
  }

  /** Leva direto às cartas de um ofício ou da luta. */
  function abrirCartas(espaco: EspacoDaCarta) {
    if (focadoRisco) return;
    ir("cartas");
    definirEspacoDasCartas(espaco);
  }

  /** Atalho seguro da jornada para inspecionar ou equipar o resultado de uma fabricação. */
  function abrirEquipamento() {
    if (focadoRisco) return;
    definirPersonagemAba("visaoGeral");
    ir("personagem");
  }

  function abrirConquistas() {
    conquistas.dispensar();
    if (focadoRisco) return;
    definirPersonagemAba("conquistas");
    ir("personagem");
  }

  /** Abre o contexto de Brann na Cidade após fechar a consulta rápida da jornada. */
  function abrirTaverna() {
    if (focadoRisco) return;
    ir("cidade");
    definirCidadeTelaDoJogo("taverna");
  }

  function estaNoLugar(lugar: DestinoDoPasso) {
    if (lugar.tipo === "oficio") return destino === "atividades" && oficioAberto && profissaoSelecionada === lugar.profissao;
    if (lugar.tipo === "taverna") return destino === "cidade" && cidadeTelaDoJogo === "taverna";
    if (lugar.tipo === "mercado" || lugar.tipo === "reconstrucao" || lugar.tipo === "pedidos") return destino === "cidade" && cidadeTelaDoJogo === lugar.tipo;
    if (lugar.tipo === "equipamento") return destino === "personagem" && personagemAba === "visaoGeral";
    if (lugar.tipo === "cartas") return destino === "cartas";
    return destino === "aventura" && aventuraTelaDoJogo === lugar.tipo;
  }

  function irParaOPasso(lugar: DestinoDoPasso) {
    if (lugar.tipo === "oficio") abrirProfissao(lugar.profissao);
    else if (lugar.tipo === "taverna") abrirTaverna();
    else if (lugar.tipo === "mercado" || lugar.tipo === "reconstrucao" || lugar.tipo === "pedidos") { ir("cidade"); definirCidadeTelaDoJogo(lugar.tipo); }
    else if (lugar.tipo === "equipamento") abrirEquipamento();
    else if (lugar.tipo === "cartas") ir("cartas");
    else {
      if (lugar.tipo === "servico" && lugar.caminho) lembrarPreferenciaDeTela(`${partida.idDaPartida}.caminho`, lugar.caminho);
      if (lugar.tipo === "masmorra") lembrarPreferenciaDeTela(`${partida.idDaPartida}.lugar`, lugar.lugar ?? "dun-liath");
      abrirAventura(lugar.tipo);
    }
  }

  // A expedição mostra a própria mensagem; o aviso flutuante repetiria o texto por cima da cena que se toca.
  const naExpedicao = Boolean(partida.masmorra.expedicaoAtiva) && telaAtual === "aventura/masmorra";
  const avisoVisivel = !naExpedicao || tipoDaMensagem !== "informacao";

  useSonsDaPartida(partida, focadoRisco, { mensagem, tipo: tipoDaMensagem });

  // Conquistas ganham um estouro sobre o próprio aviso, sem alterar a mensagem anunciada.
  const avisoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mensagem && tipoDaMensagem === "conquista") celebrar(avisoRef.current, "conquista");
  }, [mensagem, tipoDaMensagem]);

  const principalClasse = `game-shell ${focadoRisco ? "jogo-estrutura--risco" : ""} ${preparacaoAtivo && !focadoRisco ? "jogo-estrutura--preparacao" : ""}`;

  return (
    <div className={principalClasse} data-destination={destino} data-largura={larguraDeLeitura} data-guia-alvo={noLugarDoPasso ? passoVisivel?.alvo : undefined}>
      <a className="pular-ligacao" href="#jogo-conteudo">
        Ir para o jogo
      </a>
      <BarraSuperior partida={partida} nomeDaClasse={nomeDaClasse} trabalhos={trabalhosEmExecucao} destino={destino} bloqueada={focadoRisco}
        aoVerTrabalhos={() => definirRapidoPainel("trabalhos")} aoIr={ir} />

      <BarraLateral abas={abasDoIniciante} destino={destino} sugerido={destinoSugerido} bloqueada={focadoRisco} trabalhos={numeroDeTrabalhosAtivos} pacotes={pacotes} pedidos={pedidosProntos} aoIr={ir} />

      {preparacaoAtivo && !focadoRisco ? (
        <div className="preparacao-estado-faixa">
          <span>Preparação</span>
          <strong>Seu trabalho continua</strong>
        </div>
      ) : null}
      {focadoRisco ? (
        <div className="risco-estado-faixa">
          <span>Em risco</span>
          <strong>
            {masmorraAtivo
              ? (partida.masmorra.incursaoAutomaticaAtiva ? "Incursão automática" : obterLugarDaExpedicao(partida.masmorra).nome)
              : "Luta"} · trabalho pausado
          </strong>
          <p>O menu volta quando você terminar ou sair em segurança.</p>
        </div>
      ) : null}

      <div className="jogo-disposicao">
        <main ref={conteudoRef} className="jogo-conteudo" id="jogo-conteudo" tabIndex={-1}>
          {destino === "cidade" && cidadeTelaDoJogo !== "visaoGeral" ? (
            <nav className="trilha-navegacao" aria-label="Voltar">
              <Button variant="ghost" size="sm" onClick={() => definirCidadeTelaDoJogo("visaoGeral")}>
                <span aria-hidden="true">←</span> Cidade
              </Button>
            </nav>
          ) : destino === "aventura" && aventuraTelaDoJogo !== "visaoGeral" ? (
            <nav className="trilha-navegacao" aria-label="Voltar">
              <Button variant="ghost" size="sm" onClick={() => definirAventuraTelaDoJogo("visaoGeral")}>
                <span aria-hidden="true">←</span> Aventura
              </Button>
            </nav>
          ) : null}
          <LimiteDeErroDaTela key={destino}>
          <Suspense fallback={<p role="status">Carregando tela…</p>}>
          {passoVisivel ? (
            <GuiaDoJogador
              passo={passoVisivel}
              noLugar={noLugarDoPasso}
              destacado={passoVisivel.numero !== null && (destino === "atividades" || destino === "personagem")}
              aoIr={irParaOPasso}
              aoOcultar={() => definirGuia("oculto")}
            />
          ) : null}
          {passoVisivel?.id === "coletar" && abertura === "nova" ? (
            <BoasVindas aoComecar={() => {
              definirAbertura("vista");
              irParaOPasso(passoVisivel.destino);
              // Espera a janela fechar e devolver o foco antes de levar ao botão.
              window.setTimeout(() => mostrarAlvo("cloch"), 80);
            }} />
          ) : null}
          {destino === "atividades" && !passoVisivel ? (
            <ResumoDaMetaDaJornada
              partida={partida}
              aoAbrir={() => definirRapidoPainel("jornada")}
            />
          ) : null}

          {/* As telas recebem intenções de alteração; a coordenação superior mantém a ordem das gravações. */}
          {destino === "personagem" ? (
            <TelaDoPersonagem
              partida={partida}
              aba={personagemAba}
              aoAba={definirPersonagemAba}
              conquistas={conquistas}
              aoEquipar={aoEquipar}
              aoAlternarTrava={aoAlternarTrava}
              profissaoDoTrabalho={trabalho?.idDaProfissao}
              aoAbrirProfissao={abrirProfissao}
              aoIniciarReceita={aoIniciarReceita}
              aoDistribuirAtributos={aoDistribuirAtributos}
              aoRefazerAtributos={aoRefazerAtributos}
              aoConfigurarTecnicas={async (espacos) => {
                await aoPersistir((atual) => configurarHabilidadesAtivas(atual, espacos, new Date().toISOString()));
              }}
              aoConfigurarCondicao={async (id, condicao) => {
                await aoPersistir((atual) => configurarCondicaoDefensiva(atual, id, condicao, new Date().toISOString()));
              }}
              aoAprenderTecnica={async (id) => {
                await aoPersistir((atual) => {
                  const licao = obterLicaoDeTecnica(id);
                  if (!licao) throw new Error("Essa técnica não tem lição.");
                  return aprenderTecnica(atual, licao, new Date().toISOString());
                }, "Técnica aprendida.");
              }}
              aoConfigurarEstilo={async (estilo, limite) => {
                await aoPersistir((atual) => configurarEstiloDeCombate(atual, estilo, limite, new Date().toISOString()));
              }}
              aoRealizarPrestigioDoPersonagem={aoRealizarPrestigioDoPersonagem}
              aoDesbloquearNoDePrestigio={aoDesbloquearNoDePrestigio}
              aoRefazerArvore={async () => {
                await aoPersistir((atual) => refazerArvoreDePrestigio(atual, new Date().toISOString()));
              }}
            />
          ) : null}

          {destino === "atividades" ? (
            <TelaDeAtividades
              partida={partida}
              iniciante={iniciante}
              ultimoResultadoDoTrabalho={ultimoResultadoDoTrabalho}
              profissaoSelecionada={profissaoSelecionada}
              aberto={oficioAberto}
              aoSelecionarProfissao={(profissao) => {
                if (profissao) definirSelecionadoProfissao(profissao);
                definirOficioAberto(profissao !== null);
              }}
              aoIniciarAtividade={aoIniciarAtividade}
              aoIniciarAtividadeSecundaria={aoIniciarAtividadeSecundaria}
              aoPararAtividadeSecundaria={aoPararAtividadeSecundaria}
              aoIniciarAtividadeTerciaria={aoIniciarAtividadeTerciaria}
              aoPararAtividadeTerciaria={aoPararAtividadeTerciaria}
              aoIniciarReceita={aoIniciarReceita}
              aoIniciarReceitaSecundaria={aoIniciarReceitaSecundaria}
              aoPararReceitaSecundaria={aoPararReceitaSecundaria}
              aoIniciarReceitaTerciaria={aoIniciarReceitaTerciaria}
              aoPararReceitaTerciaria={aoPararReceitaTerciaria}
              aoAlterarPrioridade={aoAlterarPrioridade}
              aoResponderMinigame={aoResponderMinigame}
              aoPararTrabalho={aoPararTrabalho}
              aoPersistir={aoPersistir}
              aoPrestigiarProfissao={aoPrestigiarProfissao}
              aoVerCartas={abrirCartas}
              aoTrilhaReceita={async (idDaReceita) => {
                if (partida.jornada.meta?.idDaDefinicaoDaReceita !== idDaReceita)
                  await aoEscolherMetaDaJornada(idDaReceita);
                definirRapidoPainel("jornada");
              }}
            />
          ) : null}

          {destino === "cartas" ? (
            <TelaDeCartas
              partida={partida}
              aoAbrirPacoteDeCartas={aoAbrirPacoteDeCartas}
              espaco={espacoDasCartas}
              aoFiltrar={definirEspacoDasCartas}
              aoTrocarPacotesPorMoedas={aoTrocarPacotesPorMoedas}
              aoEquiparCarta={aoEquiparCarta}
            />
          ) : null}

          {destino === "aventura" ? (
            <ComponenteDaTelaDeAventura
              partida={partida}
              telaDoJogo={aventuraTelaDoJogo}
              aoTelaDoJogo={definirAventuraTelaDoJogo}
              prepararRisco={prepararRisco}
              aoVerCartas={abrirCartas}
              aoIrParaTaverna={() => irParaOPasso({ tipo: 'taverna' })}
              aoPersistir={aoPersistir}
              aoAlterarEstadoDeRisco={aoAlterarEstadoDeRisco}
              aoAlterarEstadoDePreparacao={definirPreparacaoAtivo}
            />
          ) : null}

          {destino === "cidade" ? (
            <ComponenteDaTelaDaCidade
              partida={partida}
              telaDoJogo={cidadeTelaDoJogo}
              aoTelaDoJogo={definirCidadeTelaDoJogo}
              aoAbrirAventura={() => abrirAventura("masmorra")}
              aoAbrirProfissao={abrirProfissao}
              aoConcluirProjeto={aoConcluirProjeto}
              aoPersistir={aoPersistir}
              aoIr={irParaOPasso}
              aoComprarOfertaDoMercado={aoComprarOfertaDoMercado}
              aoVenderPilha={aoVenderPilha}
              aoAmpliar={aoAmpliar}
              aoAlternarTrava={aoAlternarTrava}
              aoVenderEquipamento={aoVenderEquipamento}
              aoDepositarPilhaNoBanco={aoDepositarPilhaNoBanco}
              aoRetirarPilhaDoBanco={aoRetirarPilhaDoBanco}
              aoDepositarEquipamentoNoBanco={aoDepositarEquipamentoNoBanco}
              aoRetirarEquipamentoDoBanco={aoRetirarEquipamentoDoBanco}
            />
          ) : null}

          {destino === "configuracoes" ? (
            <TelaDeConfiguracoes
              tema={temaDaInterface}
              aoEscolherTema={(tema) => { if (tema !== temaDaInterface) aoAlternarTema(); }}
              largura={larguraDeLeitura}
              aoEscolherLargura={definirLarguraDeLeitura}
              nomeDoPersonagem={partida.personagem.nome}
              resumoDoPersonagem={`${nomeDaClasse ?? "Aventureiro"} · Nível ${partida.personagem.nivel}`}
              partidaDeTeste={Boolean(partida.depuracao)}
              bloqueado={focadoRisco}
              avisosRecentes={avisosRecentes}
              guiaVisivel={guia === "visivel"}
              aoAlternarGuia={() => definirGuia(guia === "visivel" ? "oculto" : "visivel")}
              debugPendente={debugPendente}
              aoEscolherPersonagem={aoAlternarPartida}
              aoAbrirDebug={() => { void aoAbrirDebug(); }}
              acesso={acesso}
              aoSairDoAcesso={aoSairDoAcesso ? () => { void aoSairDoAcesso(); } : undefined}
            />
          ) : null}
          </Suspense>
          </LimiteDeErroDaTela>
        </main>
        {/* A bolsa acompanha só a tela em que ela muda enquanto se olha. */}
        {destino === "atividades" ? (
          <aside className="jogo-companheiro" aria-label="Sua bolsa">
            <section className="companheiro-secao">
              <GradeDoInventario partida={partida} compacto />
              <Button variant="secondary" fullWidth onClick={abrirCompletoInventario}>Abrir bolsa</Button>
            </section>
          </aside>
        ) : null}
      </div>

      {mensagem && avisoVisivel ? <AvisoDoJogo key={mensagem} ref={avisoRef} mensagem={mensagem} tipo={tipoDaMensagem} aoDispensar={aoDispensarMensagem} /> : null}

      {/* Durante uma luta, uma expedição ou o tutorial o aviso espera, para não cobrir a cena nem a instrução. */}
      {conquistas.noAviso.length && !focadoRisco && !iniciante ? <AvisoDeConquista ids={conquistas.noAviso} aoVer={abrirConquistas} aoDispensar={conquistas.dispensar} /> : null}

      {/* Consultas rápidas são diálogos de contexto seguro e não criam outra cópia da partida. */}
      {rapidoPainel && !focadoRisco ? (
        <PaineisRapidos
          painel={rapidoPainel}
          partida={partida}
          trabalhos={trabalhosEmExecucao}
          tituloDoTrabalho={trabalho?.titulo}
          aoFechar={() => definirRapidoPainel(null)}
          aoVerOficio={(profissao) => {
            if (profissao) definirSelecionadoProfissao(profissao);
            definirDestino("atividades");
            definirRapidoPainel(null);
          }}
          aoEquipar={aoEquipar}
          aoAbrirBolsa={abrirCompletoInventario}
          aoEscolherMeta={aoEscolherMetaDaJornada}
          aoAbrirProfissao={abrirProfissao}
          aoAbrirEquipamento={abrirEquipamento}
          aoAbrirTaverna={abrirTaverna}
          aoAbrirAventura={() => abrirAventura(masmorraAtivo ? "masmorra" : "visaoGeral")}
        />
      ) : null}
    </div>
  );
}

