/** @file Navegação e composição dos serviços da Cidade Livre. */
import { Button, Card } from "@/compartilhado/componentes/interface";
import BancadaDoMercado from "./mercado/BancadaDoMercado";
import {
  PainelDeProjetos,
  ResumoDaCidade,
  type AcoesDoLegado,
} from './obras/LegadoDaCidade';
import PainelDoBanco from "./banco/PainelDoBanco";
import PainelDoCodice from "./codice/PainelDoCodice";
import {
  obterDialogoDeBrann
} from "@paralaxe/conteudo";
import {
  type IdDaProfissao,
  type LugarAmpliavel,
  type PartidaLocal
} from "@paralaxe/dominio";


import type { TelaDaCidade } from "@/compartilhado/navegacao/tiposDeNavegacao";
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import type { DestinoDoPasso } from "@/funcionalidades/guia/proximoPasso";
import QuadroDePedidos, { AtalhoDoQuadro } from "./pedidos/QuadroDePedidos";
import type { PersistirAlteracaoDaPartida } from "@/compartilhado/partida/alteracoesDaPartida";
import CenaEmPixel from "@/compartilhado/animacao/CenaEmPixel";
import { useMusicaDoLugar } from "@/compartilhado/som/useMusicaDoLugar";
import MiraNaTaverna from "@/funcionalidades/aventura/mira/MiraNaTaverna";
import MapaVivo from "./mapa/MapaVivo";
import estilos from "./TelaDaCidade.module.css";
/** Encaminha os serviços implementados e apresenta o contexto dos locais ainda sem mecânica funcional. */
export default function ComponenteDaTelaDaCidade({
  partida,
  telaDoJogo,
  aoTelaDoJogo,
  aoAbrirAventura,
  aoAbrirProfissao,
  aoConcluirProjeto,
  aoPersistir,
  aoIr,
  aoComprarOfertaDoMercado,
  aoVenderPilha,
  aoAmpliar,
  aoAlternarTrava,
  aoVenderEquipamento,
  aoDepositarPilhaNoBanco,
  aoRetirarPilhaDoBanco,
  aoDepositarEquipamentoNoBanco,
  aoRetirarEquipamentoDoBanco,
}: {
  partida: PartidaLocal;
  telaDoJogo: TelaDaCidade;
  aoTelaDoJogo: (telaDoJogo: TelaDaCidade) => void;
  aoAbrirAventura: () => void;
  aoAbrirProfissao: (profissao: IdDaProfissao) => void;
  aoConcluirProjeto: AcoesDoLegado['aoConcluirProjeto'];
  aoPersistir: PersistirAlteracaoDaPartida;
  aoIr: (destino: DestinoDoPasso) => void;
  aoComprarOfertaDoMercado: (idDaOferta: string) => Promise<void>;
  aoVenderPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoAmpliar: (lugar: LugarAmpliavel) => Promise<void>;
  aoAlternarTrava: (id: string) => Promise<void>;
  aoVenderEquipamento: (idDaInstancia: string) => Promise<void>;
  aoDepositarPilhaNoBanco: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoRetirarPilhaDoBanco: (
    idDaDefinicao: string,
    quantidade: number,
  ) => Promise<void>;
  aoDepositarEquipamentoNoBanco: (idDaInstancia: string) => Promise<void>;
  aoRetirarEquipamentoDoBanco: (idDaInstancia: string) => Promise<void>;
}) {
  useMusicaDoLugar(telaDoJogo === 'taverna' ? 'taverna' : null);
  if (telaDoJogo === 'reconstrucao') {
    return <PainelDeProjetos partida={partida}
      aoConcluirProjeto={aoConcluirProjeto} />;
  }
  if (telaDoJogo === 'pedidos') {
    return <QuadroDePedidos partida={partida} aoPersistir={aoPersistir} aoIr={aoIr} />;
  }
  if (telaDoJogo === "codice") {
    return <PainelDoCodice partida={partida} />;
  }
  if (telaDoJogo === "mercado")
    return (
      <BancadaDoMercado
        partida={partida}
        aoComprarOferta={aoComprarOfertaDoMercado}
        aoVenderPilha={aoVenderPilha}
        aoVenderEquipamento={aoVenderEquipamento}
        aoAlternarTrava={aoAlternarTrava}
      />
    );
  if (telaDoJogo === "banco") {
    return (
      <PainelDoBanco
        partida={partida}
        aoDepositarPilha={aoDepositarPilhaNoBanco}
        aoRetirarPilha={aoRetirarPilhaDoBanco}
        aoDepositarEquipamento={aoDepositarEquipamentoNoBanco}
        aoRetirarEquipamento={aoRetirarEquipamentoDoBanco}
        aoAmpliar={aoAmpliar}
      />
    );
  }

  if (telaDoJogo === "taverna") {
    const dialogo = obterDialogoDeBrann(partida);
    return (
      <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
        <div className="telaDoJogo-tituloDaSecao">
          <div>
            <h1 className="destaque-titulo">Taverna</h1>
          </div>
        </div>
        <MiraNaTaverna partida={partida} aoPersistir={aoPersistir} />
        <div className="cidade-contexto-disposicao">
          <div className="contexto-arte contexto-arte--cidade" aria-hidden="true">
            <CenaEmPixel cena="taverna" />
          </div>
          <Card className="pnj-cartao">
            <div className={estilos.retratoDoPnj} aria-hidden="true">
              <CenaEmPixel cena="brann" />
            </div>
            <div>
              <p className="secao-chamada">
                Brann
                {partida.masmorra.contratoConcluido ? " · Contrato concluído" : ""}
              </p>
              <h2>{dialogo.titulo}</h2>
              <p className="atenuado">{dialogo.corpo}</p>
              {dialogo.lembranca ? (
                <blockquote className="brann-lembranca">
                  {dialogo.lembranca}
                </blockquote>
              ) : null}
              {dialogo.acao ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={aoAbrirAventura}
                >
                  {dialogo.acao}
                </Button>
              ) : null}
            </div>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <h1 className="destaque-titulo">Cidade Livre</h1>
        </div>
      </div>
      <div className={estilos.vista}>
      <MapaVivo partida={partida} aoVisitar={(destino) => {
        if (destino.tipo === "cidade") aoTelaDoJogo(destino.tela);
        else if (destino.tipo === "oficio") aoAbrirProfissao(destino.profissao);
        else aoAbrirAventura();
      }} />
      <div className={estilos.lateral}>
        <AtalhoDoQuadro partida={partida} aoAbrir={() => aoTelaDoJogo('pedidos')} />
        <ResumoDaCidade partida={partida}
          aoAbrirProjetos={() => aoTelaDoJogo('reconstrucao')} />
        <Button variant="location" className={estilos.local} icon={<IconeDoJogo icone="livro-abrir" tamanho={44} />} onClick={() => aoTelaDoJogo("codice")}>
          <strong>Arquivo de descobertas</strong>
        </Button>
      </div>
      </div>
    </section>
  );
}

