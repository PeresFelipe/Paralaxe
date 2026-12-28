/**
 * @file Página de configurações aberta pelo trilho lateral (ou pelo cabeçalho no celular).
 * Aparência e largura são preferências do navegador; as ações de partida e acesso apenas
 * encaminham os callbacks da estrutura, sem tocar o save diretamente.
 */
import { lazy, Suspense, useState, type ReactNode } from "react";
import { usePreferenciaDeMovimentoReduzido } from '@/compartilhado/preferencias/preferenciaMovimentoReduzido';
import CreditosDosRecursos from "@/funcionalidades/creditos/CreditosDosRecursos";
import { Button, Card } from "@/compartilhado/componentes/interface";
import { MODOS_DE_LARGURA, rotuloDoModoDeLargura, type ModoDeLargura } from "@/compartilhado/navegacao/modosDeLargura";
import type { TemaDaInterface } from "@/compartilhado/ganchos/useTemaDaInterface";
import { VERSAO_DO_JOGO } from "@/funcionalidades/notas/versaoDoJogo";
import CartaoDaConta, { type AcessoDoJogador } from "@/funcionalidades/conta/CartaoDaConta";
import AvisosRecentes from "@/funcionalidades/avisos/AvisosRecentes";
import type { AvisoRecente } from "@/funcionalidades/avisos/historicoDeAvisos";
import Glossario from "@/funcionalidades/glossario/Glossario";
import { aplicarTamanhoDoTexto, guardarTempoDoAviso, lerTamanhoDoTexto, lerTempoDoAviso, TAMANHOS_DO_TEXTO, TEMPOS_DO_AVISO, type TamanhoDoTexto, type TempoDoAviso } from "@/compartilhado/preferencias/preferenciasDeLeitura";
import EscolhaDeVolume from "./EscolhaDeVolume";
import { definirVibracao, podeVibrar, vibracaoLigada, vibrar } from "@/compartilhado/vibracao/vibrador";
import ComoJogar from "@/funcionalidades/guia/ComoJogar";
import NotasDeAtualizacao from "@/funcionalidades/notas/NotasDeAtualizacao";
import { medidor } from "@/funcionalidades/medicao/medidor";
import estilos from "./TelaDeConfiguracoes.module.css";

/** Só é baixado por quem pode abrir. */
const PainelDeObservacao = lazy(() => import("@/funcionalidades/medicao/PainelDeObservacao"));

export type PropriedadesDaTelaDeConfiguracoes = {
  tema: TemaDaInterface;
  aoEscolherTema: (tema: TemaDaInterface) => void;
  largura: ModoDeLargura;
  aoEscolherLargura: (modo: ModoDeLargura) => void;
  nomeDoPersonagem: string;
  resumoDoPersonagem: string;
  partidaDeTeste: boolean;
  /** Combate ou expedição em andamento: as ações de partida e acesso ficam indisponíveis. */
  bloqueado: boolean;
  avisosRecentes: readonly AvisoRecente[];
  /** Faixa de próximo passo desta partida. */
  guiaVisivel: boolean;
  aoAlternarGuia: () => void;
  debugPendente: boolean;
  aoEscolherPersonagem: () => void;
  aoAbrirDebug: () => void;
  /** Quem está jogando. Sem estes dois, o grupo Conta não aparece. */
  acesso?: AcessoDoJogador | undefined;
  aoSairDoAcesso?: (() => void) | undefined;
};

const ROTULOS_DO_TEMA: Record<TemaDaInterface, string> = { escuro: "Escuro", claro: "Claro" };
const ROTULOS_DO_TEXTO: Record<TamanhoDoTexto, string> = { normal: "Normal", grande: "Grande", "muito-grande": "Muito grande" };
const ROTULOS_DO_TEMPO: Record<TempoDoAviso, string> = { curto: "6 s", longo: "15 s", "ate-fechar": "Até fechar" };
/** Uma linha de ajuste: nome, explicação e o controle à direita. */
function LinhaDeAjuste({ id, titulo, descricao, children }: {
  id: string;
  titulo: string;
  descricao: string;
  children: ReactNode;
}) {
  return (
    <div className={estilos.linha}>
      <div className={estilos.texto}>
        <h3 data-rotulo id={`${id}-titulo`}>{titulo}</h3>
        <p id={`${id}-descricao`}>{descricao}</p>
      </div>
      <div className={estilos.controle}>{children}</div>
    </div>
  );
}

/** Agrupa Conta, Ajuda, Sobre, Aparência, Som, Acessibilidade, Partida, Privacidade e Testes, mostrando sempre a escolha atual. */
export default function TelaDeConfiguracoes({
  tema,
  aoEscolherTema,
  largura,
  aoEscolherLargura,
  nomeDoPersonagem,
  resumoDoPersonagem,
  partidaDeTeste,
  bloqueado,
  avisosRecentes,
  guiaVisivel,
  aoAlternarGuia,
  debugPendente,
  aoEscolherPersonagem,
  aoAbrirDebug,
  acesso,
  aoSairDoAcesso,
}: PropriedadesDaTelaDeConfiguracoes) {
  const [ajudaAberta, definirAjudaAberta] = useState(false);
  const [glossarioAberto, definirGlossarioAberto] = useState(false);
  const [avisosAbertos, definirAvisosAbertos] = useState(false);
  const [texto, definirTexto] = useState(lerTamanhoDoTexto);
  const [tempo, definirTempo] = useState(lerTempoDoAviso);
  const [vibracao, mudarVibracao] = useState(vibracaoLigada);
  const [medicao, mudarMedicao] = useState(medidor.estaLigado);
  const [painelAberto, definirPainelAberto] = useState(false);
  const [notasAbertas, definirNotasAbertas] = useState(false);
  const acoesIndisponiveis = bloqueado || debugPendente;
  const { movimentoReduzido, definirMovimentoReduzido } = usePreferenciaDeMovimentoReduzido();

  if (painelAberto && acesso?.testes) return <Suspense fallback={<p role="status">Abrindo o painel…</p>}><PainelDeObservacao aoVoltar={() => definirPainelAberto(false)} /></Suspense>;

  return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="configuracoes-titulo">
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <h1 className="destaque-titulo" id="configuracoes-titulo">Configurações</h1>
        </div>
      </div>

      <div className={estilos.grupos}>
        {acesso && aoSairDoAcesso ? <CartaoDaConta acesso={acesso} indisponivel={acoesIndisponiveis} aoSair={aoSairDoAcesso} /> : null}
        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-ajuda">
          <h2 id="configuracoes-ajuda">Ajuda</h2>
          <LinhaDeAjuste id="configuracoes-como-jogar" titulo="Como jogar" descricao="O jogo explicado em cinco frases.">
            <Button variant="secondary" aria-haspopup="dialog" onClick={() => definirAjudaAberta(true)}>Ver como jogar</Button>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-glossario" titulo="Glossário" descricao="O que significa cada palavra do jogo.">
            <Button variant="secondary" aria-haspopup="dialog" onClick={() => definirGlossarioAberto(true)}>Abrir glossário</Button>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-avisos" titulo="Avisos recentes" descricao="Reveja o que o jogo avisou desde que você entrou.">
            <Button variant="secondary" aria-haspopup="dialog" onClick={() => definirAvisosAbertos(true)}>Ver avisos</Button>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-guia" titulo="Dicas de próximo passo" descricao="Um cartão no topo com o que fazer a seguir.">
            <Button variant="secondary" aria-pressed={guiaVisivel} aria-label={`Dicas de próximo passo: ${guiaVisivel ? "Ligadas" : "Desligadas"}`} aria-describedby="configuracoes-guia-descricao" onClick={aoAlternarGuia}>
              {guiaVisivel ? "Ligadas" : "Desligadas"}
            </Button>
          </LinhaDeAjuste>
        </Card>

        {/* Único acesso aos créditos dentro do jogo; fora dele, ficam na tela de acesso. */}
        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-sobre">
          <h2 id="configuracoes-sobre">Sobre</h2>
          <LinhaDeAjuste id="configuracoes-versao" titulo="Paralaxe" descricao="RPG ocioso de fantasia sombria.">
            <strong className={estilos.versao}>Versão {VERSAO_DO_JOGO}</strong>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-notas" titulo="Notas de atualização" descricao="As novidades e os bugs corrigidos em cada versão.">
            <Button variant="secondary" aria-haspopup="dialog" onClick={() => definirNotasAbertas(true)}>Ver o que mudou</Button>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-creditos" titulo="Arte e código" descricao="Quem fez e com qual licença.">
            <CreditosDosRecursos />
          </LinhaDeAjuste>
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-aparencia">
          <h2 id="configuracoes-aparencia">Aparência</h2>
          <LinhaDeAjuste id="configuracoes-tema" titulo="Tema" descricao="Cores do jogo.">
            <div className={estilos.escolhas} role="group" aria-labelledby="configuracoes-tema-titulo">
              {(["escuro", "claro"] as const).map((opcao) => (
                <Button key={opcao} variant="tab" aria-pressed={tema === opcao} onClick={() => aoEscolherTema(opcao)}>
                  {ROTULOS_DO_TEMA[opcao]}
                </Button>
              ))}
            </div>
          </LinhaDeAjuste>
          <div className={estilos.somenteTelaGrande}><LinhaDeAjuste id="configuracoes-largura" titulo="Largura do jogo" descricao="Quanto da tela o jogo ocupa.">
            <div className={estilos.escolhas} role="group" aria-labelledby="configuracoes-largura-titulo">
              {MODOS_DE_LARGURA.map((modo) => (
                <Button key={modo} variant="tab" aria-pressed={largura === modo} onClick={() => aoEscolherLargura(modo)}>
                  {rotuloDoModoDeLargura[modo]}
                </Button>
              ))}
            </div>
          </LinhaDeAjuste></div>
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-som">
          <h2 id="configuracoes-som">Som</h2>
          <LinhaDeAjuste id="configuracoes-efeitos" titulo="Efeitos" descricao="Golpes, trabalho, moedas, cartas e botões.">
            <EscolhaDeVolume canal="efeitos" rotuladoPor="configuracoes-efeitos-titulo" className={estilos.escolhas} />
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-musica" titulo="Música" descricao="Muda na taverna, na masmorra e contra chefes. Silencia quando você sai do jogo.">
            <EscolhaDeVolume canal="musica" rotuladoPor="configuracoes-musica-titulo" className={estilos.escolhas} />
          </LinhaDeAjuste>
          {podeVibrar() ? <LinhaDeAjuste id="configuracoes-vibracao" titulo="Vibração" descricao="O celular vibra em golpes fortes, vitórias e conquistas.">
            <Button variant="secondary" aria-pressed={vibracao} aria-label={`Vibração: ${vibracao ? "Ligada" : "Desligada"}`} aria-describedby="configuracoes-vibracao-descricao"
              onClick={() => {
                definirVibracao(!vibracao);
                mudarVibracao(!vibracao);
                // Amostra para quem acabou de ligar.
                vibrar("critico");
              }}>
              {vibracao ? "Ligada" : "Desligada"}
            </Button>
          </LinhaDeAjuste> : null}
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-acessibilidade">
          <h2 id="configuracoes-acessibilidade">Acessibilidade</h2>
          <LinhaDeAjuste id="configuracoes-texto" titulo="Tamanho do texto" descricao="Muda as letras do jogo todo.">
            <div className={estilos.escolhas} role="group" aria-labelledby="configuracoes-texto-titulo">
              {TAMANHOS_DO_TEXTO.map((opcao) => (
                <Button key={opcao} variant="tab" aria-pressed={texto === opcao} onClick={() => { definirTexto(opcao); aplicarTamanhoDoTexto(opcao); }}>
                  {ROTULOS_DO_TEXTO[opcao]}
                </Button>
              ))}
            </div>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-tempo" titulo="Tempo dos avisos" descricao="Quanto a confirmação fica na tela. Erros sempre esperam você fechar.">
            <div className={estilos.escolhas} role="group" aria-labelledby="configuracoes-tempo-titulo">
              {TEMPOS_DO_AVISO.map((opcao) => (
                <Button key={opcao} variant="tab" aria-pressed={tempo === opcao} onClick={() => { definirTempo(opcao); guardarTempoDoAviso(opcao); }}>
                  {ROTULOS_DO_TEMPO[opcao]}
                </Button>
              ))}
            </div>
          </LinhaDeAjuste>
          <LinhaDeAjuste
            id="configuracoes-movimento"
            titulo="Reduzir movimento"
            descricao="Para as animações da tela."
          >
            <Button
              variant="secondary"
              aria-pressed={movimentoReduzido}
              aria-label={`Reduzir movimento: ${movimentoReduzido ? "Ligado" : "Desligado"}`}
              aria-describedby="configuracoes-movimento-descricao"
              onClick={() => definirMovimentoReduzido(!movimentoReduzido)}
            >
              {movimentoReduzido ? "Ligado" : "Desligado"}
            </Button>
          </LinhaDeAjuste>
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-partida">
          <h2 id="configuracoes-partida">Partida</h2>
          <LinhaDeAjuste
            id="configuracoes-personagem"
            titulo={nomeDoPersonagem}
            descricao={bloqueado ? "Indisponível durante combate ou expedição." : `${resumoDoPersonagem}`}
          >
            <Button variant="secondary" disabled={acoesIndisponiveis} aria-describedby="configuracoes-personagem-descricao" onClick={aoEscolherPersonagem}>
              Escolher personagem
            </Button>
          </LinhaDeAjuste>
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-privacidade">
          <h2 id="configuracoes-privacidade">Privacidade</h2>
          <LinhaDeAjuste id="configuracoes-medicao" titulo="Contagem de uso" descricao="Conta visitas e o tempo em cada tela para melhorar o jogo, sem dizer quem você é.">
            <Button variant="secondary" aria-pressed={medicao} aria-label={`Contagem de uso: ${medicao ? "Ligada" : "Desligada"}`} aria-describedby="configuracoes-medicao-descricao"
              onClick={() => { medidor.escolher(!medicao); mudarMedicao(medidor.estaLigado()); }}>
              {medicao ? "Ligada" : "Desligada"}
            </Button>
          </LinhaDeAjuste>
        </Card>

        {acesso?.testes ? <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-testes">
          <h2 id="configuracoes-testes">Testes</h2>
          <LinhaDeAjuste id="configuracoes-painel" titulo="Observação" descricao="Quem está online, tempo por tela, tutorial e retorno. Só a sua conta vê.">
            <Button variant="secondary" onClick={() => definirPainelAberto(true)}>Abrir painel</Button>
          </LinhaDeAjuste>
          <LinhaDeAjuste
            id="configuracoes-debug"
            titulo="Partida de teste"
            descricao={bloqueado
              ? "Disponível ao retornar a um lugar seguro."
              : partidaDeTeste
                ? "Restaura progressão e estoques desta partida de teste."
                : "Abre uma cópia de teste com tudo liberado. Seu personagem atual é preservado."}
          >
            <Button variant="secondary" disabled={acoesIndisponiveis} aria-describedby="configuracoes-debug-descricao" onClick={aoAbrirDebug}>
              {debugPendente ? "Preparando debug…" : partidaDeTeste ? "Repor tudo no máximo" : "Debug: tudo no máximo"}
            </Button>
          </LinhaDeAjuste>
        </Card> : null}
      </div>
      {notasAbertas ? <NotasDeAtualizacao aoFechar={() => definirNotasAbertas(false)} /> : null}
      {glossarioAberto ? <Glossario aoFechar={() => definirGlossarioAberto(false)} /> : null}
      {avisosAbertos ? <AvisosRecentes avisos={avisosRecentes} aoFechar={() => definirAvisosAbertos(false)} /> : null}
      {ajudaAberta ? <ComoJogar aoFechar={() => definirAjudaAberta(false)} /> : null}
    </section>
  );
}
