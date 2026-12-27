/** @file Coleção separada pelo lugar em que a carta é usada: a escolha é sempre entre as cartas do mesmo grupo. */
import { CARTAS } from "@paralaxe/conteudo";
import { ESPACOS_DAS_CARTAS, obterCopiasDaCarta, obterNivelDaCarta, type DefinicaoDeCarta, type EspacoDaCarta, type PartidaLocal } from "@paralaxe/dominio";
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import { Button } from "@/compartilhado/componentes/interface";
import { useListaAnimada } from "@/compartilhado/animacao/useListaAnimada";
import { descreverCopias, descreverEfeito, iconesDosEspacos, rotularRaridade, rotulosDosEspacos } from "./descreverCarta";
import IlustracaoDaCarta from "./IlustracaoDaCarta";
import estilos from "./cartas.module.css";

function CartaDaColecao({ partida, carta, aoAbrir }: { partida: PartidaLocal; carta: DefinicaoDeCarta; aoAbrir: () => void }) {
  const nivel = obterNivelDaCarta(partida, carta.id);
  const equipada = partida.cartas.cartasEquipadasPorProfissao[carta.espaco] === carta.id;
  return (
    <Button variant="ghost" className={estilos.carta} data-raridade={carta.raridade} data-descoberta={nivel > 0} data-equipada={equipada} aria-haspopup="dialog" onClick={aoAbrir}>
      <span className={estilos.arte}>
        {nivel > 0 ? <IlustracaoDaCarta carta={carta} /> : <span className={estilos.misterio} aria-hidden="true">?</span>}
        {equipada ? <span className={estilos.seloEquipada}>Equipada</span> : null}
      </span>
      <span className={estilos.textos}>
        <strong>{carta.nome}</strong>
        <span className={estilos.efeito}>{descreverEfeito(carta, nivel)}</span>
        <small className={estilos.raridade} data-raridade={carta.raridade}>{rotularRaridade(carta.raridade)}</small>
        <small>{nivel > 0 ? `Nível ${nivel} · ${descreverCopias(obterCopiasDaCarta(partida, carta.id)).toLowerCase()}` : "Sai nos pacotes"}</small>
      </span>
    </Button>
  );
}

export default function ColecaoDeCartas({ partida, espaco, aoFiltrar, aoAbrirCarta }: {
  partida: PartidaLocal; espaco: EspacoDaCarta | null; aoFiltrar: (espaco: EspacoDaCarta | null) => void; aoAbrirCarta: (carta: DefinicaoDeCarta) => void;
}) {
  const listaAnimada = useListaAnimada();
  // O guia aponta para o primeiro grupo em que já existe uma carta para equipar.
  const alvo = ESPACOS_DAS_CARTAS.find(item => CARTAS.some(carta => carta.espaco === item && obterNivelDaCarta(partida, carta.id) > 0));
  return (
    <section className={estilos.colecao} aria-label="Coleção" ref={listaAnimada}>
      <div className={estilos.filtros} role="group" aria-label="Mostrar cartas de">
        {[null, ...ESPACOS_DAS_CARTAS].map(item => (
          <Button key={item ?? "todas"} variant="filter" aria-pressed={espaco === item} onClick={() => aoFiltrar(item)}>{item ? rotulosDosEspacos[item] : "Todas"}</Button>
        ))}
      </div>
      {ESPACOS_DAS_CARTAS.filter(item => espaco === null || item === espaco).map(item => {
        const doEspaco = CARTAS.filter(carta => carta.espaco === item);
        const descobertas = doEspaco.filter(carta => obterNivelDaCarta(partida, carta.id) > 0);
        const equipada = doEspaco.find(carta => carta.id === partida.cartas.cartasEquipadasPorProfissao[item]);
        return (
          <section key={item} className={estilos.grupo} aria-labelledby={`cartas-${item}`} data-alvo={item === alvo ? "equipar-carta" : undefined}>
            <header>
              <IconeDoJogo icone={iconesDosEspacos[item]} tamanho={24} />
              <h2 id={`cartas-${item}`}>{rotulosDosEspacos[item]}</h2>
              <p data-tom={!equipada && descobertas.length > 0 ? "atencao" : undefined}>{equipada ? `Em uso: ${equipada.nome}` : descobertas.length > 0 ? "Nenhuma equipada" : "Nenhuma descoberta"}</p>
            </header>
            <div className={estilos.grade}>
              {/* As descobertas vêm primeiro: são as que dá para usar. */}
              {[...descobertas, ...doEspaco.filter(carta => !descobertas.includes(carta))].map(carta => <CartaDaColecao key={carta.id} partida={partida} carta={carta} aoAbrir={() => aoAbrirCarta(carta)} />)}
            </div>
          </section>
        );
      })}
    </section>
  );
}
