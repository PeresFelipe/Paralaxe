/**
 * @file Imagem padronizada do catálogo de ícones: endereço, tamanho e acessibilidade.
 * O movimento próprio de cada símbolo vem de vida/efeitosDosIcones; não há lógica de jogo neste componente.
 */
import { useState, type CSSProperties } from "react";
import { obterCaminhoDoIconeDoJogo, type NomeDoIconeDoJogo } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { obterEfeitoDoIcone, obterAtrasoDoEfeito, temReflexo } from "@/compartilhado/apresentacao/efeitosDosIcones";
import estilos from "./IconeDoJogo.module.css";

/** O texto alternativo é opcional: ícones ao lado de um rótulo visível são decorativos. */
export type PropriedadesDeIconeDoJogo = {
  icone: NomeDoIconeDoJogo | null | undefined;
  tamanho?: number;
  nomeDaClasse?: string;
  alt?: string;
  alternativa?: string;
};

/** Omite ícones sem mapeamento e reserva largura e altura antes de carregar a imagem. */
export default function IconeDoJogo({
  icone,
  tamanho = 32,
  nomeDaClasse,
  alt,
  alternativa,
}: PropriedadesDeIconeDoJogo) {
  const [iconeIndisponivel, definirIconeIndisponivel] = useState<NomeDoIconeDoJogo>();
  if (!icone || icone === iconeIndisponivel) {
    if (!alt && !alternativa) return null;
    return <span aria-hidden={alt ? undefined : true}>{alt ?? alternativa}</span>;
  }

  const classes = [estilos.icone, "jogo-icone", nomeDaClasse].filter(Boolean).join(" ");

  const caminho = obterCaminhoDoIconeDoJogo(icone);
  const efeito = obterEfeitoDoIcone(icone);
  const recorte = `url("${caminho}")`;
  const variaveis = {
    "--icone-tamanho": `${tamanho}px`,
    "--icone-atraso": obterAtrasoDoEfeito(icone + tamanho),
  } as CSSProperties;

  return (
    <span className={classes} data-efeito={efeito} style={variaveis} aria-hidden={alt ? undefined : true}>
      <img
        className={estilos.imagem}
        src={caminho}
        alt={alt ?? ""}
        width={tamanho}
        height={tamanho}
        loading="lazy"
        decoding="async"
        onError={() => definirIconeIndisponivel(icone)}
      />
      {temReflexo(efeito) ? <span className={estilos.reflexo} style={{ maskImage: recorte }} aria-hidden="true" /> : null}
      {efeito === "lamina" || efeito === "escudo" ? <span className={estilos.centelha} aria-hidden="true" /> : null}
    </span>
  );
}
