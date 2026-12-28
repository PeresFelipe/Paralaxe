/** @file Linha que lembra, fora da tela de Cartas, qual carta está valendo e leva até a escolha. */
import { obterDefinicaoDeCarta } from "@paralaxe/conteudo";
import { obterCartaEquipada, type EspacoDaCarta, type PartidaLocal } from "@paralaxe/dominio";
import { Button } from "@/compartilhado/componentes/interface";
import { descreverEfeito, rotulosDosEspacos } from "./descreverCarta";
import IlustracaoDaCarta from "./IlustracaoDaCarta";
import estilos from "./cartas.module.css";

export default function CartaEmUso({ partida, espaco, aoVerCartas }: { partida: PartidaLocal; espaco: EspacoDaCarta; aoVerCartas: (espaco: EspacoDaCarta) => void }) {
  const equipada = obterCartaEquipada(partida, espaco, obterDefinicaoDeCarta);
  const temOutra = partida.cartas.idsDasCartasObtidas.some(id => obterDefinicaoDeCarta(id)?.espaco === espaco);
  return (
    <div className={estilos.emUso}>
      <span className={estilos.miniatura}>{equipada ? <IlustracaoDaCarta carta={equipada.carta} /> : <img src="/arte/cartas/verso-carta.svg" alt="" />}</span>
      <p>
        <strong>{equipada ? equipada.carta.nome : "Nenhuma carta em uso"}</strong>
        <span className={equipada ? estilos.efeito : "atenuado"}>{equipada ? descreverEfeito(equipada.carta, equipada.nivel) : temOutra ? "Você já tem uma para usar aqui" : "Elas saem nos pacotes"}</span>
      </p>
      <Button variant="secondary" size="sm" aria-label={`${temOutra && !equipada ? "Escolher carta" : "Ver cartas"} de ${rotulosDosEspacos[espaco]}`} onClick={() => aoVerCartas(espaco)}>{temOutra && !equipada ? "Escolher" : "Ver cartas"}</Button>
    </div>
  );
}
