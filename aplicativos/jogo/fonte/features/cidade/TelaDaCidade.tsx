/** @file Navegação e composição dos serviços da Cidade Livre. */
import { Button, Card } from "@/components/ui";
import BancadaDoMercado from "@/features/cidade/BancadaDoMercado";
import {
  PainelDeProjetos,
  ResumoDaCidade,
  type AcoesDoLegado,
} from '@/features/cidade/LegadoDaCidade';
import PainelDoBanco from "@/features/cidade/PainelDoBanco";
import PainelDoCodice from "@/features/cidade/PainelDoCodice";
import {
  obterDialogoDeBrann
} from "@paralaxe/conteudo";
import {
  type IdDaProfissao,
  type PartidaLocal
} from "@paralaxe/dominio";


import type { TelaDaCidade } from "@/features/navegacao/tiposDeNavegacao";
import { IconeDoJogo } from "@/components/jogo";
import CenaEmPixel from "@/vida/CenaEmPixel";
import MapaVivo from "@/vida/mapa/MapaVivo";
import estilos from "../../apresentacao/TelaDaCidade.module.css";
/** Encaminha os serviços implementados e apresenta o contexto dos locais ainda sem mecânica funcional. */
export default function ComponenteDaTelaDaCidade({
  partida,
  telaDoJogo,
  aoTelaDoJogo,
  aoAbrirAventura,
  aoAbrirProfissao,
  aoConcluirProjeto,
  aoComprarOfertaDoMercado,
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
  aoComprarOfertaDoMercado: (idDaOferta: string) => Promise<void>;
  aoDepositarPilhaNoBanco: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoRetirarPilhaDoBanco: (
    idDaDefinicao: string,
    quantidade: number,
  ) => Promise<void>;
  aoDepositarEquipamentoNoBanco: (idDaInstancia: string) => Promise<void>;
  aoRetirarEquipamentoDoBanco: (idDaInstancia: string) => Promise<void>;
}) {
  if (telaDoJogo === 'reconstrucao') {
    return <PainelDeProjetos partida={partida}
      aoConcluirProjeto={aoConcluirProjeto} />;
  }
  if (telaDoJogo === "codice") {
    return <PainelDoCodice partida={partida} />;
  }
  if (telaDoJogo === "mercado")
    return (
      <BancadaDoMercado
        partida={partida}
        aoComprarOferta={aoComprarOfertaDoMercado}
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

  // Ferreiro e Relicário ainda não têm serviço: a tela diz isso e leva ao lugar que já funciona.
  if (telaDoJogo !== "visaoGeral") {
    const ferreiro = telaDoJogo === "ferreiro";
    return (
      <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
        <div className="telaDoJogo-tituloDaSecao">
          <h1 className="destaque-titulo">{ferreiro ? "Ferreiro" : "Relicário"}</h1>
          <span className="situacao-selo">Em breve</span>
        </div>
        <div className="contexto-arte contexto-arte--cidade" aria-hidden="true">
          <CenaEmPixel cena={ferreiro ? "ferreiro" : "relicario"} />
        </div>
        <Card appearance="soft" className={estilos.emBreve}>
          <p>{ferreiro
            ? "O ferreiro ainda não atende. Você já pode criar equipamentos no ofício de Forja."
            : "O salão das relíquias ainda não abriu. O que você descobriu está no Arquivo."}</p>
          <Button variant="primary" onClick={() => ferreiro ? aoAbrirProfissao("forja") : aoTelaDoJogo("codice")}>
            {ferreiro ? "Ir para a Forja" : "Abrir o Arquivo"}
          </Button>
        </Card>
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
        <ResumoDaCidade partida={partida}
          aoAbrirProjetos={() => aoTelaDoJogo('reconstrucao')} />
        {/* Único lugar que não existe no mapa; os demais abrem por lá. */}
        <Button variant="location" className={estilos.local} icon={<IconeDoJogo icone="livro-abrir" tamanho={44} />} onClick={() => aoTelaDoJogo("codice")}>
          <strong>Arquivo de descobertas</strong>
        </Button>
      </div>
      </div>
    </section>
  );
}

