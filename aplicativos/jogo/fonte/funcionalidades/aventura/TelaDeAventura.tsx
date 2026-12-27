import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
/** @file Navegação e composição das telas de Aventura. */
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import { Button, Card } from "@/compartilhado/componentes/interface";
import { useState } from "react";
import CartaoDaVolta from "./masmorra/CartaoDaVolta";
import type { VoltaDaExpedicao } from "./masmorra/voltaDaExpedicao";
import ExpedicaoComTreino from "./masmorra/treino/ExpedicaoComTreino";
import FaixaDoAnimo from "@/funcionalidades/animo/FaixaDoAnimo";
import MapaDosCaminhos from "./caminhos/MapaDosCaminhos";
import TelaDoCaminho from "./caminhos/TelaDoCaminho";
import { usePreferenciaDeTela } from "@/compartilhado/ganchos/usePreferenciaDeTela";
import PainelDeGrupo from "./PainelDeGrupo";
import { iconeDeAtalhoPorId } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { CAMINHOS, CONQUISTAS } from "@paralaxe/conteudo";
import { caminhoEstaAberto, type EspacoDaCarta, type PartidaLocal } from "@paralaxe/dominio";


import type { TelaDeAventura } from "@/compartilhado/navegacao/tiposDeNavegacao";
import estilosDoMapa from "./caminhos/caminhos.module.css";
import estilos from "./TelaDeAventura.module.css";
/** Alterna a visão geral e as bancadas de serviço ou masmorra; cada bancada controla sua preparação e resolução. */
export default function ComponenteDaTelaDeAventura({
  partida,
  telaDoJogo,
  aoTelaDoJogo,
  prepararRisco,
  aoVerCartas,
  aoVerConquistas,
  aoPersistir,
  aoAlterarEstadoDeRisco,
  aoAlterarEstadoDePreparacao,
}: {
  partida: PartidaLocal;
  telaDoJogo: TelaDeAventura;
  aoTelaDoJogo: (telaDoJogo: TelaDeAventura) => void;
  prepararRisco: () => Promise<PartidaLocal>;
  aoVerCartas: (espaco: EspacoDaCarta) => void;
  aoVerConquistas: () => void;
  aoPersistir: PersistirAlteracaoDaPartida;
  aoAlterarEstadoDeRisco: (ativo: boolean) => void;
  aoAlterarEstadoDePreparacao: (ativo: boolean) => void;
}) {
  // Mira, a única parceira, só aparece depois de uma masmorra que ainda não existe. Até lá o grupo não ocupa a tela.
  const temGrupo = partida.grupo.marcoDeMira !== "desconhecida";
  const [idDoCaminho, definirIdDoCaminho] = usePreferenciaDeTela<string>(`${partida.idDaPartida}.caminho`, CAMINHOS[0]!.id, CAMINHOS.map(({ id }) => id));
  const [volta, definirVolta] = useState<VoltaDaExpedicao | null>(null);
  if (telaDoJogo === "grupo" && temGrupo) {
    return <PainelDeGrupo partida={partida} aoPersistir={aoPersistir} />;
  }
  if (telaDoJogo === "servico") {
    const caminho = CAMINHOS.find(({ id }) => id === idDoCaminho);
    // Uma partida importada pode ter progresso menor que o lugar lembrado neste navegador.
    const aberto = caminho && caminhoEstaAberto(partida, caminho) ? caminho : CAMINHOS[0]!;
    return (
      <TelaDoCaminho
        key={aberto.id}
        caminho={aberto}
        partida={partida}
        prepararRisco={prepararRisco}
        aoVerCartas={aoVerCartas}
        aoAlterarPartida={aoPersistir}
        aoAlterarEstadoDeRisco={aoAlterarEstadoDeRisco}
        aoAbrirCaminho={definirIdDoCaminho}
      />
    );
  }
  if (telaDoJogo === "masmorra") {
    return (
      <ExpedicaoComTreino
        partida={partida}
        prepararRisco={prepararRisco}
        aoAlterarPartida={aoPersistir}
        aoAlterarEstadoDeRisco={aoAlterarEstadoDeRisco}
        aoAlterarEstadoDePreparacao={aoAlterarEstadoDePreparacao}
        aoRetorno={(trazida) => { definirVolta(trazida ?? null); aoTelaDoJogo("visaoGeral"); }}
      />
    );
  }

  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <h1 className="destaque-titulo">Aventura</h1>
        </div>
      </div>
      {volta ? <CartaoDaVolta volta={volta} aoFechar={() => definirVolta(null)} /> : null}
      <FaixaDoAnimo partida={partida} />
      <MapaDosCaminhos partida={partida} aoAbrir={id => { definirIdDoCaminho(id); aoTelaDoJogo("servico"); }} />
      <div className={estilosDoMapa.outros}>
          <Card className={`aventura-cartao risco-painel ${estilos.destino}`}>
            <h2>Dún Liath</h2>
            <p className="atenuado">Expedição longa e perigosa, com mais recompensas.</p>
            <Button
              variant={partida.combate.loboDerrotado ? "primary" : "secondary"}
              fullWidth
              onClick={() => aoTelaDoJogo("masmorra")}
            >
              {(partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva) ? "Voltar à expedição" : "Ver Dún Liath"}
            </Button>
          </Card>
          {temGrupo ? <Card className={`aventura-cartao ${estilos.destino}`}>
            <h2>Parceiros</h2>
            <p className="atenuado">{partida.grupo.idsDosParceirosAtivos.length} de 3 ao seu lado.</p>
            <Button variant="secondary" fullWidth icon={<IconeDoJogo icone={iconeDeAtalhoPorId.grupo} tamanho={16} />} onClick={() => aoTelaDoJogo("grupo")}>
              Ver grupo
            </Button>
          </Card> : null}
          <Card className={`aventura-cartao ${estilos.destino}`}>
            <h2>Conquistas</h2>
            <p className="atenuado">{partida.desafios.idsConcluidos.length} de {CONQUISTAS.length} feitas.</p>
            <Button variant="secondary" fullWidth onClick={aoVerConquistas}>Ver conquistas</Button>
          </Card>
      </div>
    </section>
  );
}

