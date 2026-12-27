/** @file Revelação das cartas de um pacote já gravado: virar, ver o que mudou, equipar e abrir o próximo. */
import { useEffect, useRef, useState } from "react";
import type { CartaRevelada, DefinicaoDeCarta, PartidaLocal } from "@paralaxe/dominio";
import { Button } from "@/compartilhado/componentes/interface";
import { tocar } from "@/compartilhado/som/tocador";
import { descreverCopias, descreverEfeito, rotularRaridade, rotulosDosEspacos } from "./descreverCarta";
import IlustracaoDaCarta from "./IlustracaoDaCarta";
import estilos from "./cartas.module.css";

function descreverMudanca({ nivelAnterior, nivel, copias }: CartaRevelada) {
  if (nivelAnterior === 0) return "Nova";
  return nivel > nivelAnterior ? `Subiu para o nível ${nivel}` : `Nível ${nivel} · ${descreverCopias(copias).toLowerCase()}`;
}

export default function AberturaDePacote({ partida, reveladas, ocupado, podeAbrirOutro, aoAbrirOutro, aoVerColecao, aoEquipar }: {
  partida: PartidaLocal; reveladas: readonly CartaRevelada[]; ocupado: boolean; podeAbrirOutro: boolean;
  aoAbrirOutro: () => void; aoVerColecao: () => void; aoEquipar: (carta: DefinicaoDeCarta) => void;
}) {
  const [viradas, definirViradas] = useState(0);
  function virarAte(total: number) {
    tocar(reveladas.slice(viradas, total).some(({ carta }) => carta.raridade !== "comum") ? "carta-rara" : "carta");
    definirViradas(total);
  }
  const secao = useRef<HTMLElement>(null);
  const completa = viradas >= reveladas.length;

  // Virar uma carta desabilita o botão que tinha o foco; sem isto, o teclado voltaria ao início da página.
  useEffect(() => {
    secao.current?.querySelector<HTMLElement>(completa ? "[data-foco-ao-concluir]" : "[data-carta-selada]:not(:disabled)")?.focus({ preventScroll: true });
  }, [viradas, completa]);
  useEffect(() => { secao.current?.scrollIntoView({ block: "nearest" }); }, []);

  const semCarta = (carta: DefinicaoDeCarta) => !partida.cartas.cartasEquipadasPorProfissao[carta.espaco];
  const primeiraParaEquipar = reveladas.findIndex(({ carta }) => semCarta(carta));

  return (
    <section ref={secao} className={estilos.abertura} aria-labelledby="titulo-abertura">
      <div className={estilos.aberturaCabecalho}>
        <h2 id="titulo-abertura">{completa ? "Cartas guardadas" : "Vire uma carta por vez"}</h2>
        {completa ? null : <Button variant="ghost" size="sm" className={estilos.revelarTodas} data-som="proprio" onClick={() => virarAte(reveladas.length)}>Revelar todas</Button>}
      </div>
      <ol className={estilos.cartasDaAbertura}>
        {reveladas.map((revelada, indice) => {
          const { carta, nivel, nivelAnterior } = revelada;
          const virada = indice < viradas;
          const equipada = partida.cartas.cartasEquipadasPorProfissao[carta.espaco] === carta.id;
          return (
            <li key={indice} data-raridade={virada ? carta.raridade : undefined}>
              {virada ? (
                <article className={estilos.cartaVirada} aria-label={`${carta.nome}, revelada`}>
                  <IlustracaoDaCarta carta={carta} />
                  <div className={estilos.faceDaCarta}>
                    <small className={estilos.raridade} data-raridade={carta.raridade}>{rotularRaridade(carta.raridade)}</small>
                    <strong>{carta.nome}</strong>
                    <small>{rotulosDosEspacos[carta.espaco]}</small>
                    <span className={estilos.efeito}>{descreverEfeito(carta, nivel)}</span>
                    <em data-tom={nivel > nivelAnterior ? "ganho" : undefined}>{descreverMudanca(revelada)}</em>
                  </div>
                </article>
              ) : (
                <Button variant="ghost" className={estilos.cartaSelada} data-carta-selada="" data-som="proprio" disabled={indice !== viradas}
                  aria-label={`Revelar carta ${indice + 1}`} onClick={() => virarAte(indice + 1)}>
                  <img src="/arte/cartas/verso-carta.svg" alt="" />
                  <span>{indice + 1}</span>
                </Button>
              )}
              {completa && (equipada || semCarta(carta)) ? (
                <div data-alvo={indice === primeiraParaEquipar ? "equipar-carta" : undefined}>
                  <Button variant="secondary" fullWidth disabled={ocupado || equipada} aria-label={equipada ? `Equipada: ${carta.nome}` : `Equipar ${carta.nome}`} onClick={() => aoEquipar(carta)}>{equipada ? "Equipada" : "Equipar"}</Button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {completa ? (
        <div className={estilos.acoes}>
          {podeAbrirOutro ? <Button variant="primary" data-foco-ao-concluir="" loading={ocupado} onClick={aoAbrirOutro}>Abrir outro · {partida.cartas.pacotesDisponiveis} {partida.cartas.pacotesDisponiveis === 1 ? "restante" : "restantes"}</Button> : null}
          <Button variant={podeAbrirOutro ? "secondary" : "primary"} data-foco-ao-concluir={podeAbrirOutro ? undefined : ""} onClick={aoVerColecao}>Ver coleção</Button>
        </div>
      ) : <p className={estilos.instrucao} aria-live="polite">{viradas === 0 ? "Toque na primeira carta." : `Carta ${viradas} de ${reveladas.length} revelada.`}</p>}
    </section>
  );
}
