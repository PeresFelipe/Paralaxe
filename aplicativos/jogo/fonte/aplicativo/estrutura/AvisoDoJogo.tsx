/** @file Aviso flutuante da partida: rotina, conquista ou erro. */
import type { Ref } from "react";
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import { Button } from "@/compartilhado/componentes/interface";
import type { TipoDoAviso } from "@/funcionalidades/avisos/historicoDeAvisos";

/** O desenho acompanha o assunto do aviso; a forja fica para o que foi fabricado. */
const obterIconeDaNovidade = (mensagem: string) =>
  /^Conquista|conquistas liberadas/.test(mensagem) ? "coroa-moeda" : /pacote/i.test(mensagem) && !/amizade/i.test(mensagem) ? "livro-abrir" : /amizade|pedido|quadro|história/i.test(mensagem) ? "quadro" : "ferreiro";

export default function AvisoDoJogo({ ref, mensagem, tipo, aoDispensar }: {
  ref: Ref<HTMLDivElement>;
  mensagem: string;
  tipo: TipoDoAviso;
  aoDispensar: () => void;
}) {
  return (
    <div
      ref={ref}
      className={`jogo-aviso ${tipo === "informacao" ? "" : `jogo-aviso--${tipo}`}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="jogo-aviso-icone" aria-hidden="true">
        <IconeDoJogo
          icone={tipo === "conquista" ? obterIconeDaNovidade(mensagem) : /trabalho|^[A-Z][a-z]+ndo /i.test(mensagem) ? "picareta" : "elmo-barbuta"}
          tamanho={24}
        />
      </span>
      <div className="jogo-aviso-conteudo">
        <span className="jogo-aviso-rotulo">
          {tipo === "erro" ? "Não deu certo" : tipo === "conquista" ? "Novidade" : /trabalho|^[A-Z][a-z]+ndo /i.test(mensagem) ? "Trabalho" : "Registro da jornada"}
        </span>
        <p className="jogo-aviso-mensagem">{mensagem}</p>
      </div>
      <Button
        className="jogo-aviso-fechar"
        variant="icon"
        onClick={aoDispensar}
        aria-label="Dispensar mensagem"
      >
        ×
      </Button>
    </div>
  );
}
