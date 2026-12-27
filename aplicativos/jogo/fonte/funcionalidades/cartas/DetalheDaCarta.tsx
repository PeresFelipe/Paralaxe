/** @file Janela de uma carta: efeito agora, o que muda em cada nível e o botão de equipar sempre à vista. */
import { CARTAS } from "@paralaxe/conteudo";
import { COPIAS_POR_NIVEL, obterCopiasDaCarta, obterNivelDaCarta, type DefinicaoDeCarta, type PartidaLocal } from "@paralaxe/dominio";
import JanelaDeLeitura from "@/compartilhado/componentes/JanelaDeLeitura/JanelaDeLeitura";
import { Button } from "@/compartilhado/componentes/interface";
import { descreverCopias, descreverEfeito, rotularRaridade, rotulosDosEspacos } from "./descreverCarta";
import IlustracaoDaCarta from "./IlustracaoDaCarta";
import estilos from "./cartas.module.css";

export default function DetalheDaCarta({ partida, carta, ocupado, erro, aoEquipar, aoFechar }: {
  partida: PartidaLocal; carta: DefinicaoDeCarta; ocupado: boolean; erro: string | null; aoEquipar: (idDaCarta: string | null) => void; aoFechar: () => void;
}) {
  const copias = obterCopiasDaCarta(partida, carta.id);
  const nivel = obterNivelDaCarta(partida, carta.id);
  const idEquipada = partida.cartas.cartasEquipadasPorProfissao[carta.espaco];
  const outra = idEquipada && idEquipada !== carta.id ? CARTAS.find(({ id }) => id === idEquipada) : null;
  return (
    <JanelaDeLeitura titulo={carta.nome} aoFechar={aoFechar}>
      <div className={estilos.detalhe}>
        <div className={estilos.arte}>{nivel > 0 ? <IlustracaoDaCarta carta={carta} /> : <span className={estilos.misterio} aria-hidden="true">?</span>}</div>
        <p>{rotulosDosEspacos[carta.espaco]} · <span className={estilos.raridade} data-raridade={carta.raridade}>{rotularRaridade(carta.raridade)}</span></p>
        <p>{carta.descricao}</p>
        <ol className={estilos.niveis} aria-label="Efeito em cada nível">
          {COPIAS_POR_NIVEL.map((exigidas, indice) => (
            <li key={exigidas} aria-current={nivel === indice + 1 ? "true" : undefined} data-alcancado={nivel > indice}>
              <span>Nível {indice + 1}</span>
              <strong>{descreverEfeito(carta, indice + 1)}</strong>
              <small>{exigidas === 1 ? "1 cópia" : `${exigidas} cópias`}</small>
            </li>
          ))}
        </ol>
        <p className="atenuado">{nivel > 0
          ? `Você tem ${copias} ${copias === 1 ? "cópia" : "cópias"}. ${descreverCopias(copias)}${copias >= COPIAS_POR_NIVEL.at(-1)! ? "" : " para o próximo nível"}.`
          : "Você ainda não tem esta carta. Ela pode sair em qualquer pacote."}</p>
        {outra ? <p>Em uso agora: <strong>{outra.nome}</strong>, {descreverEfeito(outra, obterNivelDaCarta(partida, outra.id))}.</p> : null}
        {erro ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
        {nivel > 0 ? <div className={estilos.rodape}>
          {idEquipada === carta.id
            ? <Button variant="secondary" fullWidth loading={ocupado} onClick={() => aoEquipar(null)}>Tirar carta</Button>
            : <Button variant="primary" fullWidth loading={ocupado} onClick={() => aoEquipar(carta.id)}>{outra ? "Usar no lugar da atual" : "Equipar"}</Button>}
        </div> : null}
      </div>
    </JanelaDeLeitura>
  );
}
