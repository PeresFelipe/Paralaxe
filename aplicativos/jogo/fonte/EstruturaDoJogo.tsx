import type { AcessoDoJogador } from "@/conta/CartaoDaConta";
import LimiteDeErroDaTela from './components/jogo/LimiteDeErroDaTela/LimiteDeErroDaTela'
import type { PersistirAlteracaoDaPartida } from "./services/alteracoesDaPartida";
/**
 * @file Estrutura visual da partida e navegação entre Personagem, Atividades, Aventura e Cidade.
 * Recebe a partida persistida e callbacks de Aplicativo; suas abas e painéis são estado
 * transitório de apresentação. Consultar outra tela não inicia nem cancela um trabalho.
 */
import {
  ATIVIDADES_OCIOSAS_INICIAIS,
  CLASSES_DE_PERSONAGEM,
  RECEITAS_INICIAIS_DE_FABRICACAO
} from "@paralaxe/conteudo";
import {
  configurarEstiloDeCombate, configurarHabilidadesAtivas,
  type DistribuicaoDeAtributos,
  type EspacoDaCarta,
  type IdDaProfissao,
  type LugarAmpliavel,
  type PartidaLocal,
  type ResultadoDaAberturaDePacote,
  type PrioridadeDeOficio
} from "@paralaxe/dominio";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import BrasaoDoParalaxe from "@/vida/BrasaoDoParalaxe";
import LogoDoParalaxe from "@/vida/LogoDoParalaxe";
import ValorVivo from "@/vida/ValorVivo";
import { useSonsDaPartida } from "@/som/useSonsDaPartida";
import { celebrar } from "@/vida/eventosDeVida";
import IndicadorDeProgressoOcioso from "./features/atividades/IndicadorDeProgressoOcioso";
import { obterProgressoDoTrabalho, type EspacoDoTrabalho, type TipoDoTrabalho } from "./services/visualizacaoDoTrabalho";
import { MODOS_DE_LARGURA, type ModoDeLargura } from "./features/navegacao/modosDeLargura";
import { lembrarPreferenciaDeTela, usePreferenciaDeTela } from "./hooks/usePreferenciaDeTela";

import { IconeDoJogo } from "./components/jogo";
import { Button, Card } from "./components/ui";
import { SeloDeNavegacao } from "./components/ui/SeloDeNavegacao/SeloDeNavegacao";
import {
  type AcoesDoLegado
} from './features/cidade/LegadoDaCidade';
import GradeDoInventario from "./features/inventario/GradeDoInventario";
import { contarPendenciasDoQuadro } from "./pedidos/pedidos";
import ComoJogar from "./guia/ComoJogar";
import GuiaDoJogador from "./guia/GuiaDoJogador";
import { obterDestinoPrincipalDoPasso, obterProximoPasso, type DestinoDoPasso } from "./guia/proximoPasso";
import MetaDaJornada, { ResumoDaMetaDaJornada } from "./features/jornada/MetaDaJornada";
import PainelRapido from "./features/navegacao/PainelRapido";
import type { AvisoRecente } from "./avisos/historicoDeAvisos";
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
    `${chaveDaTela}.personagem`, "visaoGeral", ["visaoGeral", "atributos", "tecnicas", "inventario", "prestigio"],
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
    `${chaveDaTela}.cidade`, "visaoGeral", ["visaoGeral", "taverna", "mercado", "banco", "codice", "reconstrucao", "pedidos"],
  );
  const [larguraDeLeitura, definirLarguraDeLeitura] = usePreferenciaDeTela<ModoDeLargura>(
    "largura-de-leitura", "normal", MODOS_DE_LARGURA,
  );
  const [guia, definirGuia] = usePreferenciaDeTela<"visivel" | "oculto">(`${chaveDaTela}.guia`, "visivel", ["visivel", "oculto"]);
  const [abertura, definirAbertura] = usePreferenciaDeTela<"nova" | "vista">(`${chaveDaTela}.abertura`, "nova", ["nova", "vista"]);
  const [rapidoPainel, definirRapidoPainel] = useState<PainelRapidoAtivo>(null);
  const [preparacaoAtivo, definirPreparacaoAtivo] = useState(false);
  const [espacoDasCartas, definirEspacoDasCartas] = useState<EspacoDaCarta | null>(null);
  const pacotes = partida.cartas.pacotesDisponiveis;
  const pedidosProntos = contarPendenciasDoQuadro(partida);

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
    { espaco: "principal", tipo: "atividade", rotulo: "Primeiro trabalho", ativo: Boolean(partida.ocioso.atividadeAtiva) },
    { espaco: "principal", tipo: "fabricacao", rotulo: "Primeiro trabalho", ativo: Boolean(partida.fabricacao.receitaAtiva) },
    { espaco: "secundaria", tipo: "atividade", rotulo: "Segundo trabalho", ativo: Boolean(partida.ocioso.atividadeSecundaria) },
    { espaco: "secundaria", tipo: "fabricacao", rotulo: "Segundo trabalho", ativo: Boolean(partida.fabricacao.receitaSecundaria) },
    { espaco: "terciaria", tipo: "atividade", rotulo: "Terceiro trabalho", ativo: Boolean(partida.ocioso.atividadeTerciaria) },
    { espaco: "terciaria", tipo: "fabricacao", rotulo: "Terceiro trabalho", ativo: Boolean(partida.fabricacao.receitaTerciaria) },
  ];
  const trabalhosEmExecucao = espacosDeTrabalho.filter((item) => item.ativo);
  const numeroDeTrabalhosAtivos = trabalhosEmExecucao.length;
  const trabalhoDestacado = trabalhosEmExecucao[0];
  const progressoDestacado = trabalhoDestacado
    ? obterProgressoDoTrabalho(partida, trabalhoDestacado.espaco, trabalhoDestacado.tipo)
    : null;
  const masmorraAtivo = Boolean(partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva);
  // O risco temporário do combate e a expedição persistida bloqueiam a navegação e pausam o indicador de trabalho.
  const focadoRisco = riscoAtivo || masmorraAtivo;
  // Uma orientação por vez: em Atividades a meta de fabricação só aparece depois do tutorial.
  const proximoPasso = guia === "visivel" && !focadoRisco && destino !== "configuracoes" ? obterProximoPasso(partida, destino === "aventura") : null;
  const telaAtual = destino === "cidade" ? `cidade/${cidadeTelaDoJogo}` : destino === "aventura" ? `aventura/${aventuraTelaDoJogo}` : destino;
  const mostrarPasso = proximoPasso && (proximoPasso.longa ? telaAtual === "aventura/visaoGeral" || telaAtual === "cidade/visaoGeral"
    : proximoPasso.numero !== null || destino !== "atividades");
  const passoVisivel = mostrarPasso ? proximoPasso : null;
  const noLugarDoPasso = passoVisivel !== null && estaNoLugar(passoVisivel.destino);
  const destinoSugerido = passoVisivel && !noLugarDoPasso ? obterDestinoPrincipalDoPasso(passoVisivel) : null;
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
            data-somente-moeda="sim"
            aria-label="Suas moedas"
          >
            <div>
              <dt className="recurso-simbolo moeda-simbolo" aria-hidden="true">
                <IconeDoJogo icone={iconeDoPainelPorId.ouro} tamanho={19} />
              </dt>
              <dt>Moedas</dt>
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
              {numeroDeTrabalhosAtivos}<span className="trabalho-acesso-texto"> em curso</span>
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
          <strong><LogoDoParalaxe /></strong>
          <small>Crônicas da Cidade Livre</small>
          <span className="marca-ornamento" aria-hidden="true" />
        </div>
        <nav className="principal-navegacao" aria-label="Navegação principal">
          {(
            [
              ["personagem", "Personagem", "elmo-barbuta"],
              ["atividades", "Atividades", "picareta"],
              ["cartas", "Cartas", "livro-abrir"],
              ["aventura", "Aventura", "espada-longa"],
              ["cidade", "Cidade", "torre"],
            ] as const
          ).map(([id, rotulo, icone]) => (
            <Button
              variant="navigation"
              icon={<IconeDoJogo icone={icone} tamanho={32} />}
              key={id}
              disabled={focadoRisco}
              title={rotulo}
              data-guia={destinoSugerido === id && destino !== id ? "sim" : undefined}
              aria-current={destino === id ? "page" : undefined}
              aria-label={id === "atividades" && numeroDeTrabalhosAtivos > 0
                ? `Atividades, ${numeroDeTrabalhosAtivos} ${numeroDeTrabalhosAtivos === 1 ? "trabalho" : "trabalhos"} em andamento`
                : id === "cartas" && pacotes > 0 ? `Cartas, ${pacotes} ${pacotes === 1 ? "pacote" : "pacotes"} para abrir`
                : id === "cidade" && pedidosProntos > 0 ? `Cidade, ${pedidosProntos} ${pedidosProntos === 1 ? "novidade" : "novidades"} no Quadro de Pedidos` : rotulo}
              onClick={() => ir(id)}
            >
              <span>
                {rotulo}
                {id === "atividades" ? <SeloDeNavegacao quantidade={numeroDeTrabalhosAtivos} /> : null}
                {id === "cartas" ? <SeloDeNavegacao quantidade={pacotes} /> : null}
                {id === "cidade" ? <SeloDeNavegacao quantidade={pedidosProntos} /> : null}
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
            <span>Configurações</span>
          </Button>
        </nav>
      </aside>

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
              ? (partida.masmorra.incursaoAutomaticaAtiva ? "Incursão automática" : "Dún Liath")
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
            <ComoJogar
              aoFechar={() => definirAbertura("vista")}
              aoComecar={() => { definirAbertura("vista"); irParaOPasso(passoVisivel.destino); }}
            />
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
              aoConfigurarEstilo={async (estilo, limite) => {
                await aoPersistir((atual) => configurarEstiloDeCombate(atual, estilo, limite, new Date().toISOString()));
              }}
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

      {mensagem && avisoVisivel ? (
        <div
          ref={avisoRef}
          key={mensagem}
          className={`jogo-aviso ${tipoDaMensagem === "informacao" ? "" : `jogo-aviso--${tipoDaMensagem}`}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="jogo-aviso-icone" aria-hidden="true">
            <IconeDoJogo
              icone={tipoDaMensagem === "conquista" ? "ferreiro" : /trabalho|^[A-Z][a-z]+ndo /i.test(mensagem) ? "picareta" : "elmo-barbuta"}
              tamanho={24}
            />
          </span>
          <div className="jogo-aviso-conteudo">
            <span className="jogo-aviso-rotulo">
              {tipoDaMensagem === "erro" ? "Não deu certo" : tipoDaMensagem === "conquista" ? "Conquista" : /trabalho|^[A-Z][a-z]+ndo /i.test(mensagem) ? "Trabalho" : "Registro da jornada"}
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
            Olhar outro ofício não para o trabalho.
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
                      Ver ofício
                    </Button>
                  </section>
                );
              })}
            </div>
          ) : (
            <Card appearance="soft">
              <h3>Nenhum trabalho em andamento</h3>
              <p className="atenuado">Escolha um ofício para começar a trabalhar.</p>
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  definirDestino("atividades");
                  definirRapidoPainel(null);
                }}
              >
                Ver ofícios
              </Button>
            </Card>
          )}
        </PainelRapido>
      ) : null}

      {rapidoPainel === "inventario" && !focadoRisco ? (
        <PainelRapido
          rotulo="Bolsa"
          icone={<IconeDoJogo icone={iconeDeAtalhoPorId.inventario} tamanho={32} />}
          aoFechar={() => definirRapidoPainel(null)}
        >
          <GradeDoInventario partida={partida} compacto aoEquipar={aoEquipar} />
          <Button
            variant="secondary"
            fullWidth
            onClick={abrirCompletoInventario}
          >
            Abrir bolsa completa
          </Button>
        </PainelRapido>
      ) : null}

      {rapidoPainel === "jornada" && !focadoRisco ? (
        <PainelRapido
          rotulo="Sua meta"
          icone={<IconeDoJogo icone="reconstrucao" tamanho={26} />}
          aoFechar={() => definirRapidoPainel(null)}
        >
          <MetaDaJornada
            partida={partida}
            aoEscolherMeta={aoEscolherMetaDaJornada}
            aoAbrirProfissao={abrirProfissao}
            aoAbrirEquipamento={abrirEquipamento}
          />
          <div className="jornada-secao">
            <span>Agora</span>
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

