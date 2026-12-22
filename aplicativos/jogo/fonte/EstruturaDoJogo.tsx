import LimiteDeErroDaTela from './components/jogo/LimiteDeErroDaTela/LimiteDeErroDaTela'
import type { PersistirAlteracaoDaPartida } from "./services/alteracoesDaPartida";
import { catalogoDeCombate } from './services/combateDaEstrada';
/**
 * @file Estrutura visual da partida e navegação entre Personagem, Atividades, Aventura e Cidade.
 * Recebe a partida persistida e callbacks de Aplicativo; suas abas e painéis são estado
 * transitório de apresentação. Consultar outra tela não inicia nem cancela um trabalho.
 */
import {
  ATIVIDADES_OCIOSAS_INICIAIS,
  CLASSES_DE_PERSONAGEM,
  obterHistoriaDaJornada,
  RECEITAS_INICIAIS_DE_FABRICACAO
} from "@paralaxe/conteudo";
import {
  derivarEstatisticasDeCombateDoJogador,
  type DistribuicaoDeAtributos,
  type IdDaProfissao,
  type PartidaLocal,
  type ResultadoDaAberturaDePacote,
  type PrioridadeDeOficio
} from "@paralaxe/dominio";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import BrasaoDoParalaxe from "@/vida/BrasaoDoParalaxe";
import ValorVivo from "@/vida/ValorVivo";
import { celebrar } from "@/vida/eventosDeVida";
import IndicadorDeProgressoOcioso from "./features/atividades/IndicadorDeProgressoOcioso";
import { obterProgressoDoTrabalho, type EspacoDoTrabalho, type TipoDoTrabalho } from "./services/visualizacaoDoTrabalho";
import { MODOS_DE_LARGURA, type ModoDeLargura } from "./features/navegacao/modosDeLargura";
import { usePreferenciaDeTela } from "./hooks/usePreferenciaDeTela";

import { IconeDoJogo } from "./components/jogo";
import CreditosDosRecursos from "./components/jogo/CreditosDosRecursos";
import { Button, Card } from "./components/ui";
import { SeloDeNavegacao } from "./components/ui/SeloDeNavegacao/SeloDeNavegacao";
import {
  type AcoesDoLegado
} from './features/cidade/LegadoDaCidade';
import GradeDoInventario from "./features/inventario/GradeDoInventario";
import MetaDaJornada, { ResumoDaMetaDaJornada } from "./features/jornada/MetaDaJornada";
import PainelRapido from "./features/navegacao/PainelRapido";
import type { TemaDaInterface } from "./hooks/useTemaDaInterface";
import { iconeDeAtalhoPorId, iconeDeProfissaoPorId, iconeDoPainelPorId } from "./iconesDosRecursos";
import { rotulosDasProfissoes } from "./rotulosDoJogo";

import type { AbaDoPersonagem, DestinoPrincipal, PainelRapidoAtivo, TelaDaCidade, TelaDeAventura } from "./features/navegacao/tiposDeNavegacao";
const TelaDoPersonagem = lazy(() => import("./features/personagem/TelaDoPersonagem"));
const ComponenteDaTelaDeAventura = lazy(() => import("./features/aventura/TelaDeAventura"));
const ComponenteDaTelaDaCidade = lazy(() => import("./features/cidade/TelaDaCidade"));
const TelaDeAtividades = lazy(() => import("./features/atividades/TelaDeAtividades"));
const TelaDeCartas = lazy(() => import("./cartas"));
const TelaDeConfiguracoes = lazy(() => import("./configuracoes/TelaDeConfiguracoes"));

/** Contrato entre a coordenação da partida e suas telas. Alterações são enviadas pelos callbacks, não ao IndexedDB. */
type PropriedadesDeEstruturaDoJogo = {
  partida: PartidaLocal;
  mensagem: string | null;
  tipoDaMensagem: "informacao" | "conquista";
  ultimoResultadoDoTrabalho: string | null;
  aoDispensarMensagem: () => void;
  riscoAtivo: boolean;
  aoAlterarEstadoDeRisco: (ativo: boolean) => void;
  aoAlternarPartida: () => void;
  aoSairDoAcesso?: () => Promise<void>;
  aoAbrirDebug: () => Promise<void>;
  aoAbrirPacoteDeCartas: (idDoPacote: string) => Promise<ResultadoDaAberturaDePacote>;
  aoConverterFragmentosEmPacote: () => Promise<void>;
  aoEquiparCarta: (profissao: IdDaProfissao, idDaCarta: string | null) => Promise<void>;
  debugPendente: boolean;
  temaDaInterface: TemaDaInterface;
  aoAlternarTema: () => void;
  aoPersistir: PersistirAlteracaoDaPartida;
  aoConcluirProjeto: AcoesDoLegado['aoConcluirProjeto'];
  aoComprarOfertaDoMercado: (idDaOferta: string) => Promise<void>;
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

/** Resume a coleta ou receita efetivamente selecionada na partida, independentemente da tela em consulta. */
function ativoTrabalho(partida: PartidaLocal) {
  if (partida.ocioso.atividadeAtiva) {
    const atividade = ATIVIDADES_OCIOSAS_INICIAIS.find(
      (candidato) =>
        candidato.id === partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade,
    );
    return atividade
      ? {
          titulo: `${rotulosDasProfissoes[atividade.idDaProfissao]} · ${atividade.nomeDoResultado}`,
          detalhe: `${atividade.segundosPorAcao}s por ciclo`,
          idDaProfissao: atividade.idDaProfissao,
        }
      : null;
  }
  if (partida.fabricacao.receitaAtiva) {
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(
      (candidato) =>
        candidato.id === partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita,
    );
    return receita
      ? {
          titulo: `${rotulosDasProfissoes[receita.idDaProfissao]} · ${receita.nome}`,
          detalhe: `${receita.segundosPorAcao}s por ciclo`,
          idDaProfissao: receita.idDaProfissao,
        }
      : null;
  }
  return null;
}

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
  aoAbrirDebug,
  aoAbrirPacoteDeCartas,
  aoConverterFragmentosEmPacote,
  aoEquiparCarta,
  debugPendente,
  temaDaInterface,
  aoAlternarTema,
  aoPersistir,
  aoConcluirProjeto,
  aoComprarOfertaDoMercado,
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
  const [destino, definirDestino] = usePreferenciaDeTela<DestinoPrincipal>(
    `${chaveDaTela}.destino`, restaurarTela ? "personagem" : "aventura", ["personagem", "atividades", "cartas", "aventura", "cidade"], restaurarTela,
  );
  const [personagemAba, definirPersonagemAba] = usePreferenciaDeTela<AbaDoPersonagem>(
    `${chaveDaTela}.personagem`, "visaoGeral", ["visaoGeral", "atributos", "equipamento", "tecnicas", "inventario", "prestigio"],
  );
  const [profissaoSelecionada, definirSelecionadoProfissao] = usePreferenciaDeTela<IdDaProfissao>(
    `${chaveDaTela}.oficio`, ativoTrabalho(partida)?.idDaProfissao ?? "mineracao", ["mineracao", "lenhador", "pesca", "herbologia", "metalurgia", "forja", "culinaria"],
  );
  // A tela de Atividades abre só com os quadrados; atalhos para um ofício já o trazem expandido.
  const [oficioAberto, definirOficioAberto] = useState(false);
  const [aventuraTelaDoJogo, definirAventuraTelaDoJogo] = usePreferenciaDeTela<TelaDeAventura>(
    `${chaveDaTela}.aventura`, restaurarTela ? "visaoGeral" : "masmorra", ["visaoGeral", "servico", "masmorra", "desafios", "grupo"], restaurarTela,
  );
  const [cidadeTelaDoJogo, definirCidadeTelaDoJogo] = usePreferenciaDeTela<TelaDaCidade>(
    `${chaveDaTela}.cidade`, "visaoGeral", ["visaoGeral", "taverna", "mercado", "ferreiro", "banco", "relicario", "codice", "reconstrucao"],
  );
  const [larguraDeLeitura, definirLarguraDeLeitura] = usePreferenciaDeTela<ModoDeLargura>(
    "largura-de-leitura", "normal", MODOS_DE_LARGURA,
  );
  const [rapidoPainel, definirRapidoPainel] = useState<PainelRapidoAtivo>(null);
  const [preparacaoAtivo, definirPreparacaoAtivo] = useState(false);

  const estatisticas = useMemo(
    () => derivarEstatisticasDeCombateDoJogador(partida, catalogoDeCombate),
    [partida],
  );
  const nomeDaClasse = CLASSES_DE_PERSONAGEM.find(
    (item) => item.id === partida.personagem.idDaClasse,
  )?.nome;
  const trabalho = ativoTrabalho(partida);
  const espacosDeTrabalho: {
    espaco: EspacoDoTrabalho;
    tipo: TipoDoTrabalho;
    rotulo: string;
    ativo: boolean;
  }[] = [
    { espaco: "principal", tipo: "atividade", rotulo: "Coleta principal", ativo: Boolean(partida.ocioso.atividadeAtiva) },
    { espaco: "principal", tipo: "fabricacao", rotulo: "Produção principal", ativo: Boolean(partida.fabricacao.receitaAtiva) },
    { espaco: "secundaria", tipo: "atividade", rotulo: "Coleta secundária", ativo: Boolean(partida.ocioso.atividadeSecundaria) },
    { espaco: "secundaria", tipo: "fabricacao", rotulo: "Produção secundária", ativo: Boolean(partida.fabricacao.receitaSecundaria) },
    { espaco: "terciaria", tipo: "atividade", rotulo: "Coleta terciária", ativo: Boolean(partida.ocioso.atividadeTerciaria) },
    { espaco: "terciaria", tipo: "fabricacao", rotulo: "Produção terciária", ativo: Boolean(partida.fabricacao.receitaTerciaria) },
  ];
  const trabalhosEmExecucao = espacosDeTrabalho.filter((item) => item.ativo);
  const numeroDeTrabalhosAtivos = trabalhosEmExecucao.length;
  const trabalhoDestacado = trabalhosEmExecucao[0];
  const progressoDestacado = trabalhoDestacado
    ? obterProgressoDoTrabalho(partida, trabalhoDestacado.espaco, trabalhoDestacado.tipo)
    : null;
  const jornada = obterHistoriaDaJornada(partida);
  const masmorraAtivo = Boolean(partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva);
  // O risco temporário do combate e a expedição persistida bloqueiam a navegação e pausam o indicador de trabalho.
  const focadoRisco = riscoAtivo || masmorraAtivo;
  const conteudoRef = useRef<HTMLElement>(null);
  const telaAtual = destino === "cidade" ? `cidade/${cidadeTelaDoJogo}` : destino === "aventura" ? `aventura/${aventuraTelaDoJogo}` : destino;
  const rotulosDasTelasDeAventura: Record<TelaDeAventura, string> = {
    visaoGeral: "Visão geral",
    servico: "Serviço",
    masmorra: "Masmorra",
    desafios: "Desafios",
    grupo: "Grupo",
  };
  const rotulosDasTelasDaCidade: Record<TelaDaCidade, string> = {
    visaoGeral: "Visão geral",
    taverna: "Taverna",
    mercado: "Mercado",
    ferreiro: "Ferreiro",
    banco: "Banco",
    relicario: "Relicário",
    codice: "Códice",
    reconstrucao: "Projetos da cidade",
  };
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

  /** Atalho seguro da jornada para inspecionar ou equipar o resultado de uma fabricação. */
  function abrirEquipamento() {
    if (focadoRisco) return;
    definirPersonagemAba("equipamento");
    ir("personagem");
  }

  /** Abre o contexto de Brann na Cidade após fechar a consulta rápida da jornada. */
  function abrirTaverna() {
    if (focadoRisco) return;
    ir("cidade");
    definirCidadeTelaDoJogo("taverna");
  }

  // Conquistas ganham um estouro sobre o próprio aviso, sem alterar a mensagem anunciada.
  const avisoRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mensagem && tipoDaMensagem === "conquista") celebrar(avisoRef.current, "conquista");
  }, [mensagem, tipoDaMensagem]);

  const principalClasse = `game-shell ${focadoRisco ? "jogo-estrutura--risco" : ""} ${preparacaoAtivo && !focadoRisco ? "jogo-estrutura--preparacao" : ""}`;

  return (
    <div className={principalClasse} data-destination={destino} data-largura={larguraDeLeitura}>
      <a className="pular-ligacao" href="#jogo-conteudo">
        Ir para o jogo
      </a>
      <header className="jogo-barraSuperior">
        <div className="jogador-identidade">
          <div className="avatar-marcador" aria-hidden="true">
            <IconeDoJogo icone="elmo-barbuta" tamanho={32} />
          </div>
          <div>
            <strong className="jogador-nome">{partida.personagem.nome}</strong>
            <span>
              {nomeDaClasse} · Nível {partida.personagem.nivel}
            </span>
          </div>
        </div>
        <div className="global-recursos-grupo">
          <dl
            className="global-recursos"
            aria-label="Estado global do personagem"
          >
            <div>
              <dt className="recurso-simbolo vida-simbolo" aria-hidden="true">
                <IconeDoJogo icone={iconeDoPainelPorId.vidaMaxima} tamanho={19} />
              </dt>
              <dt>Vida <span className="recurso-qualificador">máx.</span></dt>
              <dd><ValorVivo valor={estatisticas.vidaMaxima} /></dd>
            </div>
            <div>
              <dt className="recurso-simbolo mana-simbolo" aria-hidden="true">
                <IconeDoJogo icone={iconeDoPainelPorId.manaMaxima} tamanho={19} />
              </dt>
              <dt>Mana <span className="recurso-qualificador">máx.</span></dt>
              <dd><ValorVivo valor={estatisticas.manaMaxima} /></dd>
            </div>
            <div>
              <dt className="recurso-simbolo folego-simbolo" aria-hidden="true">
                <IconeDoJogo icone={iconeDoPainelPorId.folegoMaximo} tamanho={19} />
              </dt>
              <dt>Fôlego <span className="recurso-qualificador">máx.</span></dt>
              <dd><ValorVivo valor={estatisticas.folegoMaximo} /></dd>
            </div>
            <div>
              <dt className="recurso-simbolo moeda-simbolo" aria-hidden="true">
                <IconeDoJogo icone={iconeDoPainelPorId.ouro} tamanho={19} />
              </dt>
              <dt>Moeda</dt>
              <dd><ValorVivo valor={partida.personagem.ouro} /></dd>
            </div>
          </dl>
          {numeroDeTrabalhosAtivos > 0 && !focadoRisco ? (
            <Button
              className="jogo-trabalho-acesso"
              variant="activity"
              size="sm"
              icon={<IconeDoJogo icone={progressoDestacado ? iconeDeProfissaoPorId[progressoDestacado.idDaProfissao] : "picareta"} tamanho={20} />}
              aria-haspopup="dialog"
              aria-label={`Consultar ${numeroDeTrabalhosAtivos} ${numeroDeTrabalhosAtivos === 1 ? "trabalho em andamento" : "trabalhos em andamento"}`}
              title="Ver trabalhos em andamento"
              onClick={() => definirRapidoPainel("trabalhos")}
            >
              {numeroDeTrabalhosAtivos}
            </Button>
          ) : null}
          {/* No celular o trilho vira o dock de quatro abas; este botão é a entrada das Configurações ali. No desktop ele fica oculto. */}
          <Button
            className="jogo-configuracoes-acesso"
            variant="icon"
            disabled={focadoRisco}
            aria-label="Configurações"
            title="Configurações"
            aria-current={destino === "configuracoes" ? "page" : undefined}
            onClick={() => ir("configuracoes")}
          >
            <IconeDoJogo icone="opcoes" tamanho={32} />
          </Button>
        </div>
      </header>

      <aside className="jogo-barraLateral" aria-label="Menu do jogo">
        <div className="jogo-marca">
          <span className="marca-simbolo" aria-hidden="true">
            <BrasaoDoParalaxe tamanho={48} />
          </span>
          <strong>PARALAXE</strong>
          <small>CRÔNICAS DA CIDADE LIVRE</small>
          <span className="marca-ornamento" aria-hidden="true" />
        </div>
        <nav className="principal-navegacao" aria-label="Navegação principal">
          {(
            [
              ["personagem", "Personagem", "elmo-barbuta", "Seu legado"],
              ["atividades", "Atividades", "picareta", "Ofícios e recursos"],
              ["cartas", "Cartas", "livro-abrir", "Pacotes e coleção"],
              ["aventura", "Aventura", "espada-longa", "Além dos portões"],
              ["cidade", "Cidade", "torre", "Abrigo e comércio"],
            ] as const
          ).map(([id, rotulo, icone, detalhe]) => (
            <Button
              variant="navigation"
              icon={<IconeDoJogo icone={icone} tamanho={32} />}
              key={id}
              disabled={focadoRisco}
              title={rotulo}
              aria-current={destino === id ? "page" : undefined}
              aria-label={id === "atividades" && numeroDeTrabalhosAtivos > 0
                ? `Atividades, ${numeroDeTrabalhosAtivos} trabalho(s) em andamento`
                : rotulo}
              onClick={() => ir(id)}
            >
              <span>
                {rotulo}
                {id === "atividades" ? <SeloDeNavegacao quantidade={numeroDeTrabalhosAtivos} /> : null}
                <small>{detalhe}</small>
              </span>
            </Button>
          ))}
        </nav>
        {/* Fora da navegação principal: o dock móvel continua com quatro destinos. */}
        <nav className="principal-navegacao barraLateral-sistema" aria-label="Sistema">
          <Button
            variant="navigation"
            icon={<IconeDoJogo icone="opcoes" tamanho={32} />}
            disabled={focadoRisco}
            title="Configurações"
            aria-label="Configurações"
            aria-current={destino === "configuracoes" ? "page" : undefined}
            onClick={() => ir("configuracoes")}
          >
            <span>
              Configurações
              <small>Aparência e partida</small>
            </span>
          </Button>
        </nav>
        <div
          className={`reino-situacao ${focadoRisco ? "reino-situacao--risco" : ""}`}
        >
          <span className="reino-leve" aria-hidden="true" />
          <strong>{focadoRisco ? "Em expedição" : "Cidade Livre"}</strong>
          <small>
            {focadoRisco ? "Atividade externa pausada" : "Território seguro"}
          </small>
        </div>
        <div className="barraLateral-notaDeRodape">
          O mundo espera.
          <br />
          Seu legado permanece.
        </div>
      </aside>

      {preparacaoAtivo && !focadoRisco ? (
        <div className="preparacao-estado-faixa">
          <span>PREPARAÇÃO</span>
          <strong>Dún Liath · Ocioso continua</strong>
        </div>
      ) : null}
      {focadoRisco ? (
        <div className="risco-estado-faixa">
          <span>ESTADO DE RISCO</span>
          <strong>
            {masmorraAtivo
              ? (partida.masmorra.incursaoAutomaticaAtiva ? "Incursão Automática · Ocioso pausado" : "Dún Liath · Ocioso pausado")
              : "Combate · Ocioso pausado"}
          </strong>
          <p>A navegação está bloqueada durante o risco. Use as ações deste encontro para concluir ou retornar quando permitido.</p>
        </div>
      ) : null}

      <div className="jogo-disposicao">
        <main ref={conteudoRef} className="jogo-conteudo" id="jogo-conteudo" tabIndex={-1}>
          {destino === "cidade" && cidadeTelaDoJogo !== "visaoGeral" ? (
            <nav className="trilha-navegacao" aria-label="Localização atual">
              <ol>
                <li>
                  <Button variant="ghost" size="sm" onClick={() => definirCidadeTelaDoJogo("visaoGeral")}>
                    Cidade
                  </Button>
                </li>
                <li aria-current="page">{rotulosDasTelasDaCidade[cidadeTelaDoJogo]}</li>
              </ol>
            </nav>
          ) : destino === "aventura" && aventuraTelaDoJogo !== "visaoGeral" ? (
            <nav className="trilha-navegacao" aria-label="Localização atual">
              <ol>
                <li>
                  <Button variant="ghost" size="sm" onClick={() => definirAventuraTelaDoJogo("visaoGeral")}>
                    Aventura
                  </Button>
                </li>
                <li aria-current="page">{rotulosDasTelasDeAventura[aventuraTelaDoJogo]}</li>
              </ol>
            </nav>
          ) : null}
          <LimiteDeErroDaTela key={destino}>
          <Suspense fallback={<p role="status">Carregando tela…</p>}>
          {!focadoRisco && destino !== "configuracoes" ? (
            <ResumoDaMetaDaJornada
              partida={partida}
              aoAbrir={() => definirRapidoPainel("jornada")}
            />
          ) : null}

          {/* As telas recebem intenções de alteração; a coordenação superior mantém a ordem das gravações. */}
          {destino === "personagem" && personagemAba === "visaoGeral" && !focadoRisco ? (
            <section className="sessao-resumo" aria-label="Resumo da sessão">
              <div className="mundo-vivo-cena" aria-hidden="true">
                <img className="mundo-vivo-ilustracao" src="/arte/ui/vale-paralaxe-viva.svg" alt="" />
                <span className="mundo-vivo-bruma" />
                <span className="mundo-vivo-luz mundo-vivo-luz--um" />
                <span className="mundo-vivo-luz mundo-vivo-luz--dois" />
                <span className="mundo-vivo-luz mundo-vivo-luz--tres" />
                <span className="mundo-vivo-luz mundo-vivo-luz--quatro" />
              </div>
              <Card appearance="framed">
                <p className="secao-chamada">Agora</p>
                <h2>{trabalho ? "Seu trabalho continua" : "Escolha seu próximo trabalho"}</h2>
                <IndicadorDeProgressoOcioso partida={partida} compacto />
                <p className="atenuado">{trabalho ? "Consultar outras telas seguras mantém a atividade em execução." : "Mineração, Lenhador, Pesca e Herbologia são caminhos iniciais. Você escolhe por onde começar."}</p>
                <Button variant="primary" onClick={() => abrirProfissao(trabalho?.idDaProfissao ?? profissaoSelecionada)}>
                  {trabalho ? "Acompanhar trabalho" : "Escolher um ofício"}
                </Button>
              </Card>
              <Card appearance="soft">
                <p className="secao-chamada">Minha Jornada</p>
                <h2>{jornada.titulo}</h2>
                <p className="atenuado resumo-jornada-descricao">{jornada.corpo}</p>
                <div className="botao-linhaDeDados resumo-jornada-acoes">
                  <Button variant="secondary" onClick={partida.combate.loboDerrotado && !partida.masmorra.contratoAceito ? abrirTaverna : () => abrirAventura(partida.masmorra.contratoAceito ? "masmorra" : "servico")}>
                    {partida.combate.loboDerrotado && !partida.masmorra.contratoAceito ? "Conversar na Taverna" : "Consultar preparação"}
                  </Button>
                  <Button variant="ghost" aria-haspopup="dialog" onClick={() => definirRapidoPainel("jornada")}>Ver meta de fabricação</Button>
                </div>
              </Card>
            </section>
          ) : null}
          {destino === "personagem" ? (
            <TelaDoPersonagem
              partida={partida}
              aba={personagemAba}
              aoAba={definirPersonagemAba}
              aoEquipar={aoEquipar}
              aoIniciarReceita={aoIniciarReceita}
              aoDistribuirAtributos={aoDistribuirAtributos}
              aoRealizarPrestigioDoPersonagem={aoRealizarPrestigioDoPersonagem}
              aoDesbloquearNoDePrestigio={aoDesbloquearNoDePrestigio}
            />
          ) : null}

          {destino === "atividades" ? (
            <TelaDeAtividades
              partida={partida}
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
              aoPrestigiarProfissao={aoPrestigiarProfissao}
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
              aoConverterFragmentosEmPacote={aoConverterFragmentosEmPacote}
              aoEquiparCarta={aoEquiparCarta}
            />
          ) : null}

          {destino === "aventura" ? (
            <ComponenteDaTelaDeAventura
              partida={partida}
              telaDoJogo={aventuraTelaDoJogo}
              aoTelaDoJogo={definirAventuraTelaDoJogo}
              prepararRisco={prepararRisco}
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
              aoComprarOfertaDoMercado={aoComprarOfertaDoMercado}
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
              debugPendente={debugPendente}
              aoEscolherPersonagem={aoAlternarPartida}
              aoAbrirDebug={() => { void aoAbrirDebug(); }}
              aoSairDoAcesso={aoSairDoAcesso ? () => { void aoSairDoAcesso(); } : undefined}
            />
          ) : null}
          <div className="movel-creditos">
            <CreditosDosRecursos />
          </div>
          </Suspense>
          </LimiteDeErroDaTela>
        </main>
        {/* Resumo para telas amplas; a disposição compacta oferece os mesmos acessos em outros pontos da estrutura. */}
        <aside className="jogo-companheiro" aria-label="Resumo da jornada">
          <section className="companheiro-secao">
            <div className="companheiro-tituloDaSecao">
              <IconeDoJogo icone="livro-abrir" tamanho={24} />
              <h2>Jornada</h2>
            </div>
            <p className="secao-chamada">{jornada.rotulo}</p>
            <h3>{jornada.titulo}</h3>
            <p className="companheiro-texto">{jornada.corpo}</p>
            <Button
              variant="secondary"
              fullWidth
              disabled={focadoRisco}
              onClick={() => definirRapidoPainel("jornada")}
            >
              Consultar jornada
            </Button>
          </section>
          <section className="companheiro-secao">
            <GradeDoInventario partida={partida} compacto />
            <Button
              variant="secondary"
              fullWidth
              disabled={focadoRisco}
              onClick={abrirCompletoInventario}
            >
              Abrir bolsa
            </Button>
          </section>
          <CreditosDosRecursos />
        </aside>
      </div>

      {mensagem ? (
        <div
          ref={avisoRef}
          key={mensagem}
          className={`jogo-aviso ${tipoDaMensagem === "conquista" ? "jogo-aviso--conquista" : ""}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="jogo-aviso-icone" aria-hidden="true">
            <IconeDoJogo
              icone={tipoDaMensagem === "conquista" ? "ferreiro" : /atividad|automátic/i.test(mensagem) ? "picareta" : "livro-abrir"}
              tamanho={24}
            />
          </span>
          <div className="jogo-aviso-conteudo">
            <span className="jogo-aviso-rotulo">
              {tipoDaMensagem === "conquista" ? "Conquista" : /atividad|automátic/i.test(mensagem) ? "Atividade" : "Registro da jornada"}
            </span>
            <p className="jogo-aviso-mensagem">{mensagem}</p>
          </div>
          <Button
            className="jogo-aviso-fechar"
            variant="icon"
            onClick={aoDispensarMensagem}
            aria-label="Dispensar mensagem"
          >
            ×
          </Button>
        </div>
      ) : null}

      {/* Consultas rápidas são diálogos de contexto seguro e não criam outra cópia da partida. */}
      {rapidoPainel === "trabalhos" && !focadoRisco ? (
        <PainelRapido
          rotulo="Trabalhos em andamento"
          icone={<IconeDoJogo icone="picareta" tamanho={26} />}
          aoFechar={() => definirRapidoPainel(null)}
        >
          <p className="atenuado">
            Cada trabalho mantém seu próprio ciclo. Consultar outra profissão não interrompe a produção em andamento.
          </p>
          {trabalhosEmExecucao.length ? (
            <div className="trabalhos-ativos-lista">
              {trabalhosEmExecucao.map((item) => {
                const progressoAtual = obterProgressoDoTrabalho(partida, item.espaco, item.tipo);
                if (!progressoAtual) return null;
                return (
                  <section className="trabalho-ativo-cartao" key={`${item.tipo}-${item.espaco}`}>
                    <div className="trabalho-ativo-cabecalho">
                      <span>{item.rotulo}</span>
                      <strong>{progressoAtual.titulo}</strong>
                    </div>
                    <IndicadorDeProgressoOcioso
                      partida={partida}
                      espaco={item.espaco}
                      tipo={item.tipo}
                      compacto
                      pausado={focadoRisco}
                    />
                    <p className="trabalho-ativo-resultado">{progressoAtual.proximoResultado}</p>
                    <Button
                      variant="secondary"
                      fullWidth
                      onClick={() => {
                        definirSelecionadoProfissao(progressoAtual.idDaProfissao);
                        definirDestino("atividades");
                        definirRapidoPainel(null);
                      }}
                    >
                      Consultar profissão
                    </Button>
                  </section>
                );
              })}
            </div>
          ) : (
            <Card appearance="soft">
              <h3>Nenhum trabalho automático em andamento</h3>
              <p className="atenuado">Escolha uma profissão para iniciar uma coleta ou produção.</p>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  definirDestino("atividades");
                  definirRapidoPainel(null);
                }}
              >
                Explorar Atividades
              </Button>
            </Card>
          )}
        </PainelRapido>
      ) : null}

      {rapidoPainel === "inventario" && !focadoRisco ? (
        <PainelRapido
          rotulo="Inventário"
          icone={<IconeDoJogo icone={iconeDeAtalhoPorId.inventario} tamanho={32} />}
          aoFechar={() => definirRapidoPainel(null)}
        >
          <GradeDoInventario partida={partida} compacto aoEquipar={aoEquipar} />
          <Button
            variant="secondary"
            fullWidth
            onClick={abrirCompletoInventario}
          >
            Abrir Inventário completo
          </Button>
        </PainelRapido>
      ) : null}

      {rapidoPainel === "jornada" && !focadoRisco ? (
        <PainelRapido
          rotulo="Jornada"
          icone={<IconeDoJogo icone="livro-abrir" tamanho={26} />}
          aoFechar={() => definirRapidoPainel(null)}
        >
          <MetaDaJornada
            partida={partida}
            aoEscolherMeta={aoEscolherMetaDaJornada}
            aoAbrirProfissao={abrirProfissao}
            aoAbrirEquipamento={abrirEquipamento}
          />
          <div className="jornada-secao">
            <span>AGORA</span>
            <strong>{trabalho?.titulo ?? "Sem atividade automática"}</strong>
          </div>
          {partida.combate.loboDerrotado || partida.masmorra.contratoConcluido ? (
            <Button
              variant="secondary"
              fullWidth
              onClick={abrirTaverna}
            >
              Conversar com Brann
            </Button>
          ) : null}
          <Button
            variant="secondary"
            fullWidth
            onClick={() =>
              abrirAventura((partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva) ? "masmorra" : "visaoGeral")
            }
          >
            Ver em Aventura
          </Button>
        </PainelRapido>
      ) : null}
    </div>
  );
}

