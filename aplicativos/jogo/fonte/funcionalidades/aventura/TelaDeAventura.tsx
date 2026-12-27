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
import { caminhoEstaAberto, ID_DE_MIRA, IDS_DOS_LUGARES, LUGARES_DAS_MASMORRAS, lugarEstaAberto, obterDificuldadesVencidas, obterLugarDaExpedicao, type EspacoDaCarta, type IdDoLugar, type PartidaLocal } from "@paralaxe/dominio";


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
  aoIrParaTaverna,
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
  aoIrParaTaverna: () => void;
  aoPersistir: PersistirAlteracaoDaPartida;
  aoAlterarEstadoDeRisco: (ativo: boolean) => void;
  aoAlterarEstadoDePreparacao: (ativo: boolean) => void;
}) {
  // O grupo só ocupa a tela depois dos primeiros sinais de Mira, em Cill Bháite.
  const temGrupo = partida.grupo.marcoDeMira !== "desconhecida";
  const [idDoCaminho, definirIdDoCaminho] = usePreferenciaDeTela<string>(`${partida.idDaPartida}.caminho`, CAMINHOS[0]!.id, CAMINHOS.map(({ id }) => id));
  const [lugar, definirLugar] = usePreferenciaDeTela<IdDoLugar>(`${partida.idDaPartida}.lugar`, 'dun-liath', IDS_DOS_LUGARES);
  const [volta, definirVolta] = useState<VoltaDaExpedicao | null>(null);
  if (telaDoJogo === "grupo" && temGrupo) {
    return <PainelDeGrupo partida={partida} aoPersistir={aoPersistir} aoIrParaTaverna={aoIrParaTaverna} />;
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
        key={lugar}
        lugar={lugar}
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
          {IDS_DOS_LUGARES.map(id => <CartaoDaMasmorra key={id} partida={partida} id={id} aoAbrir={() => { definirLugar(id); aoTelaDoJogo("masmorra"); }} />)}
          {temGrupo ? <Card className={`aventura-cartao ${estilos.destino}`}>
            <h2>Grupo</h2>
            <p className="atenuado">{partida.grupo.idsDosParceirosAtivos.includes(ID_DE_MIRA) ? 'Mira está com você.' : 'Você está sem companhia.'}</p>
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

const RESUMOS_DAS_MASMORRAS: Record<IdDoLugar, string> = {
  'dun-liath': 'Expedição longa e perigosa, com mais recompensas.',
  'cill-bhaite': 'Um mosteiro alagado. A água decide por onde você passa.',
};

function CartaoDaMasmorra({ partida, id, aoAbrir }: { partida: PartidaLocal; id: IdDoLugar; aoAbrir: () => void }) {
  const { masmorra } = partida;
  const { nome } = LUGARES_DAS_MASMORRAS[id];
  const aberta = lugarEstaAberto(masmorra, id);
  const ocupada = Boolean(masmorra.expedicaoAtiva || masmorra.incursaoAutomaticaAtiva);
  const aqui = ocupada && obterLugarDaExpedicao(masmorra).id === id;
  const vencidas = obterDificuldadesVencidas(masmorra, id).length;
  // Um só botão principal: a expedição em curso ou a masmorra mais nova que já abriu.
  const destaque = ocupada ? aqui : partida.combate.loboDerrotado && (id === 'cill-bhaite' ? aberta : !lugarEstaAberto(masmorra, 'cill-bhaite'));
  return (
    <Card className={`aventura-cartao risco-painel ${estilos.destino}`}>
      <h2>{nome}</h2>
      <p className="atenuado">{aberta ? RESUMOS_DAS_MASMORRAS[id] : 'Abre quando você vencer Dún Liath no Fácil.'}</p>
      {vencidas ? <p className="atenuado">{vencidas} de 4 dificuldades vencidas.</p> : null}
      {aberta ? <Button variant={destaque ? "primary" : "secondary"} fullWidth disabled={ocupada && !aqui} onClick={aoAbrir}>
        {aqui ? "Voltar à expedição" : `Ver ${nome}`}
      </Button> : null}
    </Card>
  );
}
