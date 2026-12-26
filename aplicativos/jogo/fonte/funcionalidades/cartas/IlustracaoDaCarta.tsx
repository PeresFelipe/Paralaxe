/** @file Imagem de uma carta. É decorativa: o nome está sempre escrito ao lado. */
import type { DefinicaoDeCarta } from "@paralaxe/dominio";
import { useMovimentoReduzido } from "@/compartilhado/animacao/useMovimentoReduzido";
import { obterIlustracaoDaCarta } from "./obterIlustracaoDaCarta";
import estilos from "./cartas.module.css";

/** Decorativa: o nome da carta está sempre escrito ao lado. */
export default function IlustracaoDaCarta({ carta }: { carta: Pick<DefinicaoDeCarta, "id"> }) {
  const reduzido = useMovimentoReduzido();
  return (
    <picture className={estilos.ilustracao}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={obterIlustracaoDaCarta(carta.id, true)} />
      <img src={obterIlustracaoDaCarta(carta.id, reduzido)} alt="" decoding="async" loading="lazy" />
    </picture>
  );
}
