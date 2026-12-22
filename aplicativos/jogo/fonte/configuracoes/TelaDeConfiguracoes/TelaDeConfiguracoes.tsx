/**
 * @file Página de configurações aberta pelo trilho lateral (ou pelo cabeçalho no celular).
 * Aparência e largura são preferências do navegador; as ações de partida e acesso apenas
 * encaminham os callbacks da estrutura, sem tocar o save diretamente.
 */
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { IconeDoJogo } from "@/components/jogo";
import { Button, Card } from "@/components/ui";
import { MODOS_DE_LARGURA, rotuloDoModoDeLargura, type ModoDeLargura } from "@/features/navegacao/modosDeLargura";
import type { TemaDaInterface } from "@/hooks/useTemaDaInterface";
import type { NomeDoIconeDoJogo } from "@/iconesDosRecursos";
import estilos from "./TelaDeConfiguracoes.module.css";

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
  debugPendente: boolean;
  aoEscolherPersonagem: () => void;
  aoAbrirDebug: () => void;
  /** Ausente quando não há sessão de acesso local; o grupo Acesso some junto. */
  aoSairDoAcesso?: (() => void) | undefined;
};

const ROTULOS_DO_TEMA: Record<TemaDaInterface, string> = { escuro: "Escuro", claro: "Claro" };
const CHAVE_DA_PREFERENCIA_DE_MOVIMENTO = "paralaxe-preferencia-movimento-reduzido";

function lerPreferenciaDeMovimento(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_DA_PREFERENCIA_DE_MOVIMENTO) === "sim";
  } catch {
    return false;
  }
}

/** Uma linha de ajuste: ícone emoldurado, nome, explicação e o controle à direita. */
function LinhaDeAjuste({ id, icone, titulo, descricao, children }: {
  id: string;
  icone: NomeDoIconeDoJogo;
  titulo: string;
  descricao: string;
  children: ReactNode;
}) {
  return (
    <div className={estilos.linha}>
      <span className={estilos.icone} aria-hidden="true">
        <IconeDoJogo icone={icone} tamanho={32} />
      </span>
      <div className={estilos.texto}>
        <h3 id={`${id}-titulo`}>{titulo}</h3>
        <p id={`${id}-descricao`}>{descricao}</p>
      </div>
      <div className={estilos.controle}>{children}</div>
    </div>
  );
}

/** Agrupa as preferências em Aparência, Partida, Acesso e Testes, mostrando sempre a escolha atual. */
export default function TelaDeConfiguracoes({
  tema,
  aoEscolherTema,
  largura,
  aoEscolherLargura,
  nomeDoPersonagem,
  resumoDoPersonagem,
  partidaDeTeste,
  bloqueado,
  debugPendente,
  aoEscolherPersonagem,
  aoAbrirDebug,
  aoSairDoAcesso,
}: PropriedadesDaTelaDeConfiguracoes) {
  const acoesIndisponiveis = bloqueado || debugPendente;
  const [movimentoReduzido, definirMovimentoReduzido] = useState(lerPreferenciaDeMovimento);

  useEffect(() => {
    document.documentElement.dataset.preferenciaMovimento = movimentoReduzido ? "reduzido" : "normal";
    window.dispatchEvent(new CustomEvent("paralaxe-preferencia-movimento", { detail: movimentoReduzido }));
    try {
      window.localStorage.setItem(CHAVE_DA_PREFERENCIA_DE_MOVIMENTO, movimentoReduzido ? "sim" : "nao");
    } catch {
      // A preferência continua aplicada nesta sessão quando o armazenamento está indisponível.
    }
  }, [movimentoReduzido]);

  return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="configuracoes-titulo">
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <p className="secao-chamada">Sistema</p>
          <h1 className="destaque-titulo" id="configuracoes-titulo">Configurações</h1>
          <p className="atenuado">Aparência deste navegador e acesso às suas partidas. Nada aqui altera o progresso do personagem.</p>
        </div>
      </div>

      <div className={estilos.grupos}>
        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-aparencia">
          <h2 id="configuracoes-aparencia">Aparência</h2>
          <LinhaDeAjuste id="configuracoes-tema" icone="aparencia" titulo="Tema" descricao="Preferência salva neste navegador.">
            <div className={estilos.escolhas} role="group" aria-labelledby="configuracoes-tema-titulo">
              {(["escuro", "claro"] as const).map((opcao) => (
                <Button key={opcao} variant="tab" aria-pressed={tema === opcao} onClick={() => aoEscolherTema(opcao)}>
                  {ROTULOS_DO_TEMA[opcao]}
                </Button>
              ))}
            </div>
          </LinhaDeAjuste>
          <LinhaDeAjuste id="configuracoes-largura" icone="largura" titulo="Largura de leitura" descricao="Define a largura do conteúdo em telas maiores. Não modifica o personagem.">
            <div className={estilos.escolhas} role="group" aria-labelledby="configuracoes-largura-titulo">
              {MODOS_DE_LARGURA.map((modo) => (
                <Button key={modo} variant="tab" aria-pressed={largura === modo} onClick={() => aoEscolherLargura(modo)}>
                  {rotuloDoModoDeLargura[modo]}
                </Button>
              ))}
            </div>
          </LinhaDeAjuste>
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-acessibilidade">
          <h2 id="configuracoes-acessibilidade">Acessibilidade</h2>
          <LinhaDeAjuste
            id="configuracoes-movimento"
            icone="aparencia"
            titulo="Reduzir movimento"
            descricao="Diminui animações e transições decorativas. Não altera a partida."
          >
            <Button
              variant="secondary"
              aria-pressed={movimentoReduzido}
              aria-describedby="configuracoes-movimento-descricao"
              onClick={() => definirMovimentoReduzido(valor => !valor)}
            >
              Movimento reduzido: {movimentoReduzido ? "ativo" : "inativo"}
            </Button>
          </LinhaDeAjuste>
        </Card>

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-partida">
          <h2 id="configuracoes-partida">Partida</h2>
          <LinhaDeAjuste
            id="configuracoes-personagem"
            icone="elmo-barbuta"
            titulo={nomeDoPersonagem}
            descricao={bloqueado ? "Indisponível durante combate ou expedição." : `${resumoDoPersonagem}. Voltar aos personagens salvos sem apagar o progresso.`}
          >
            <Button variant="secondary" disabled={acoesIndisponiveis} aria-describedby="configuracoes-personagem-descricao" onClick={aoEscolherPersonagem}>
              Escolher personagem
            </Button>
          </LinhaDeAjuste>
        </Card>

        {aoSairDoAcesso ? (
          <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-acesso">
            <h2 id="configuracoes-acesso">Acesso</h2>
            <LinhaDeAjuste id="configuracoes-sair" icone="chave" titulo="Acesso local" descricao="Voltar à entrada. Seus personagens permanecem salvos.">
              <Button variant="secondary" disabled={acoesIndisponiveis} aria-describedby="configuracoes-sair-descricao" onClick={aoSairDoAcesso}>
                Sair do acesso local
              </Button>
            </LinhaDeAjuste>
          </Card>
        ) : null}

        <Card as="section" appearance="soft" className={estilos.grupo} aria-labelledby="configuracoes-testes">
          <h2 id="configuracoes-testes">Testes</h2>
          <LinhaDeAjuste
            id="configuracoes-debug"
            icone="opcoes"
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
        </Card>
      </div>
    </section>
  );
}
