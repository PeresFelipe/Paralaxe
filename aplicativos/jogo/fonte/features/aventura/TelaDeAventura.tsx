import type { PersistirAlteracaoDaPartida } from '@/services/alteracoesDaPartida'
/** @file Navegação e composição das telas de Aventura. */
import { IconeDoJogo } from "@/components/jogo";
import { Button, Card } from "@/components/ui";
import BancadaDaMasmorra from "@/features/aventura/BancadaDaMasmorra";
import BancadaDeCombate from "@/features/aventura/BancadaDeCombate";
import PainelDeDesafios from "@/features/aventura/PainelDeDesafios";
import PainelDeGrupo from "@/features/aventura/PainelDeGrupo";
import { iconeDeAtalhoPorId } from "@/iconesDosRecursos";
import { DESAFIOS } from "@paralaxe/conteudo";
import {
  type PartidaLocal
} from "@paralaxe/dominio";


import type { TelaDeAventura } from "@/features/navegacao/tiposDeNavegacao";
import CenaEmPixel from "@/vida/CenaEmPixel";
import estilos from "../../apresentacao/TelaDeAventura.module.css";
/** Alterna a visão geral e as bancadas de serviço ou masmorra; cada bancada controla sua preparação e resolução. */
export default function ComponenteDaTelaDeAventura({
  partida,
  telaDoJogo,
  aoTelaDoJogo,
  prepararRisco,
  aoPersistir,
  aoAlterarEstadoDeRisco,
  aoAlterarEstadoDePreparacao,
}: {
  partida: PartidaLocal;
  telaDoJogo: TelaDeAventura;
  aoTelaDoJogo: (telaDoJogo: TelaDeAventura) => void;
  prepararRisco: () => Promise<PartidaLocal>;
  aoPersistir: PersistirAlteracaoDaPartida;
  aoAlterarEstadoDeRisco: (ativo: boolean) => void;
  aoAlterarEstadoDePreparacao: (ativo: boolean) => void;
}) {
  // Mira, a única parceira, só aparece depois de uma masmorra que ainda não existe. Até lá o grupo não ocupa a tela.
  const temGrupo = partida.grupo.marcoDeMira !== "desconhecida";
  if (telaDoJogo === "grupo" && temGrupo) {
    return <PainelDeGrupo partida={partida} aoPersistir={aoPersistir} />;
  }
  if (telaDoJogo === "desafios") {
    return <PainelDeDesafios partida={partida} />;
  }
  if (telaDoJogo === "servico") {
    return (
      <BancadaDeCombate
        partida={partida}
        prepararRisco={prepararRisco}
        aoAlterarPartida={aoPersistir}
        aoAlterarEstadoDeRisco={aoAlterarEstadoDeRisco}
        aoRetorno={() => aoTelaDoJogo("visaoGeral")}
      />
    );
  }
  if (telaDoJogo === "masmorra") {
    return (
      <BancadaDaMasmorra
        partida={partida}
        prepararRisco={prepararRisco}
        aoAlterarPartida={aoPersistir}
        aoAlterarEstadoDeRisco={aoAlterarEstadoDeRisco}
        aoAlterarEstadoDePreparacao={aoAlterarEstadoDePreparacao}
        aoRetorno={() => aoTelaDoJogo("visaoGeral")}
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
      <div className={`aventura-visaoGeral-disposicao secao-espacamento ${estilos.visaoGeral}`}>
        <div className={`contexto-arte ${estilos.cena}`} aria-hidden="true">
          <CenaEmPixel cena="estrada" />
        </div>
        <div className={`aventura-gradeVisual ${estilos.destinos}`}>
          <Card className={`aventura-cartao ${estilos.destino}`}>
            <h2>Estrada Baixa</h2>
            <p className="atenuado">Luta curta. {partida.combate.loboDerrotado ? "Já vencida; pode repetir." : "Um bom começo."}</p>
            <Button
              variant={partida.combate.loboDerrotado ? "secondary" : "primary"}
              size="sm"
              fullWidth
              onClick={() => aoTelaDoJogo("servico")}
            >
              Preparar luta
            </Button>
          </Card>
          <Card className={`aventura-cartao risco-painel ${estilos.destino}`}>
            <h2>Dún Liath</h2>
            <p className="atenuado">Expedição longa e perigosa, com mais recompensas.</p>
            <Button
              variant={partida.combate.loboDerrotado ? "primary" : "secondary"}
              size="sm"
              fullWidth
              onClick={() => aoTelaDoJogo("masmorra")}
            >
              {(partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva) ? "Voltar à expedição" : "Ver Dún Liath"}
            </Button>
          </Card>
          {temGrupo ? <Card className={`aventura-cartao ${estilos.destino}`}>
            <h2>Parceiros</h2>
            <p className="atenuado">{partida.grupo.idsDosParceirosAtivos.length} de 3 ao seu lado.</p>
            <Button variant="secondary" size="sm" fullWidth icon={<IconeDoJogo icone={iconeDeAtalhoPorId.grupo} tamanho={16} />} onClick={() => aoTelaDoJogo("grupo")}>
              Ver grupo
            </Button>
          </Card> : null}
          <Card className={`aventura-cartao ${estilos.destino}`}>
            <h2>Desafios</h2>
            <p className="atenuado">{partida.desafios.idsConcluidos.length} de {DESAFIOS.length} concluídos.</p>
            <Button variant="secondary" size="sm" fullWidth onClick={() => aoTelaDoJogo("desafios")}>Ver desafios</Button>
          </Card>
        </div>
      </div>
    </section>
  );
}

