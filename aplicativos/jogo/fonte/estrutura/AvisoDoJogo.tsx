/** @file Aviso flutuante da partida: rotina, conquista ou erro. */
import type { Ref } from "react";
import { IconeDoJogo } from "@/components/jogo";
import { Button } from "@/components/ui";
import type { TipoDoAviso } from "@/hooks/useAplicativoDaPartida";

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
          icone={tipo === "conquista" ? "ferreiro" : /trabalho|^[A-Z][a-z]+ndo /i.test(mensagem) ? "picareta" : "elmo-barbuta"}
          tamanho={24}
        />
      </span>
      <div className="jogo-aviso-conteudo">
        <span className="jogo-aviso-rotulo">
          {tipo === "erro" ? "Não deu certo" : tipo === "conquista" ? "Conquista" : /trabalho|^[A-Z][a-z]+ndo /i.test(mensagem) ? "Trabalho" : "Registro da jornada"}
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
