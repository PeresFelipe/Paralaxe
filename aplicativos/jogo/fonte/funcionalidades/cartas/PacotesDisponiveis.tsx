/** @file Aba de pacotes: abrir, trocar o que sobra e como conseguir mais. */
import { CARTAS } from "@paralaxe/conteudo";
import { CARTAS_POR_PACOTE, colecaoEstaNoMaximo, obterTipoDoProximoPacote, MOEDAS_POR_PACOTE_EXCEDENTE, type PartidaLocal } from "@paralaxe/dominio";
import { Button, Recolhivel } from "@/compartilhado/componentes/interface";
import estilos from "./cartas.module.css";

export default function PacotesDisponiveis({ partida, ocupado, aoAbrir, aoTrocar }: {
  partida: PartidaLocal; ocupado: boolean; aoAbrir: () => void; aoTrocar: () => void;
}) {
  const pacotes = partida.cartas.pacotesDisponiveis;
  const tipo = obterTipoDoProximoPacote(partida);
  const noMaximo = colecaoEstaNoMaximo(partida, CARTAS);
  const emPacotes = `${pacotes} ${pacotes === 1 ? "pacote" : "pacotes"}`;
  return (
    <section className={estilos.pacote} aria-labelledby="titulo-pacotes">
      <div className={estilos.pacoteArte}><img src="/arte/cartas/pacote-oficios.svg" alt="" data-vazio={pacotes === 0} /></div>
      <div className={estilos.pacoteInformacoes}>
        <h2 id="titulo-pacotes">{pacotes === 0 ? "Nenhum pacote agora" : noMaximo ? `${emPacotes} para trocar` : `${emPacotes} para abrir`}</h2>
        <p>{noMaximo
          ? `Todas as suas cartas estão no nível máximo. Cada pacote vale ${MOEDAS_POR_PACOTE_EXCEDENTE} moedas.`
          : `Cada pacote traz ${CARTAS_POR_PACOTE} cartas. Carta repetida sobe de nível.${tipo ? ` O próximo é um pacote de ${tipo === "luta" ? "luta" : "ofício"}.` : ""}`}</p>
        {pacotes > 0 ? <div className={estilos.acoes} data-alvo="pacote">
          {noMaximo
            ? <Button variant="primary" loading={ocupado} onClick={aoTrocar}>Trocar {emPacotes} por {(pacotes * MOEDAS_POR_PACOTE_EXCEDENTE).toLocaleString("pt-BR")} moedas</Button>
            : <Button variant="primary" loading={ocupado} onClick={aoAbrir}>Abrir pacote</Button>}
        </div> : null}
        <Recolhivel titulo="Como ganhar pacotes">
        <p className="atenuado">Escolha um pacote a cada Quadro de Pedidos completo, na Cidade. Ganhe outro a cada 10 níveis de um ofício, até o 80. A primeira vitória sobre cada chefe dos caminhos e em cada dificuldade de Dún Liath também dá um.</p>
        {noMaximo ? null : <p className="atenuado">Cada carta comum sai 4 vezes mais que cada incomum. Cartas no nível máximo não saem mais.</p>}
        </Recolhivel>
      </div>
    </section>
  );
}
