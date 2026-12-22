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
import { rotulosDaInterface } from '@/rotulosDaInterface';
import {
  obterDialogoDeBrann
} from "@paralaxe/conteudo";
import {
  type IdDaProfissao,
  type PartidaLocal
} from "@paralaxe/dominio";


import type { TelaDaCidade } from "@/features/navegacao/tiposDeNavegacao";
import AtmosferaDaCena from "@/vida/AtmosferaDaCena";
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
    return <PainelDeProjetos partida={partida} aoVoltar={() => aoTelaDoJogo('visaoGeral')}
      aoConcluirProjeto={aoConcluirProjeto} />;
  }
  if (telaDoJogo === "codice") {
    return <PainelDoCodice partida={partida} aoVoltar={() => aoTelaDoJogo("visaoGeral")} />;
  }
  if (telaDoJogo === "mercado")
    return (
      <BancadaDoMercado
        partida={partida}
        aoComprarOferta={aoComprarOfertaDoMercado}
        aoVoltar={() => aoTelaDoJogo("visaoGeral")}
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
        aoVoltar={() => aoTelaDoJogo("visaoGeral")}
      />
    );
  }

  if (telaDoJogo === "taverna") {
    const dialogo = obterDialogoDeBrann(partida);
    return (
      <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
        <div className="telaDoJogo-tituloDaSecao">
          <div>
            <p className="secao-chamada">Cidade · Taverna</p>
            <h1 className="destaque-titulo">Taverna</h1>
            <p className="atenuado">Conversas e contratos.</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => aoTelaDoJogo("visaoGeral")}
          >
            {rotulosDaInterface.voltarACidade}
          </Button>
        </div>
        <div className="cidade-contexto-disposicao">
          <div className="contexto-arte contexto-arte--cidade" aria-hidden="true">
            <div className="vida-panorama vida-profundidade" />
            <AtmosferaDaCena lanternas />
            <span>Taverna da Cidade Livre</span>
          </div>
          <Card className="pnj-cartao">
            <div
              className="retrato-marcador retrato-marcador--pnj"
              aria-hidden="true"
            >
              <span>PNJ 4:5</span>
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

  // Ferreiro e Relicário permanecem destinos visíveis, com disponibilidade comunicada antes de qualquer expectativa de serviço.
  if (telaDoJogo !== "visaoGeral") {
    const texto: Record<
      Exclude<TelaDaCidade, "visaoGeral" | "taverna" | "mercado" | "banco" | "reconstrucao">,
      { titulo: string; corpo: string }
    > = {
      ferreiro: {
        titulo: "Ferreiro",
        corpo: "Serviços de PNJ pertencem à Cidade. A Profissão Forja continua em Atividades. Nenhum novo serviço do Ferreiro está implementado nesta configuração.",
      },
      relicario: {
        titulo: "Relicário",
        corpo: "Relíquias descobertas serão apresentadas aqui. O sistema funcional de Relicário ainda não está implementado nesta configuração.",
      },
      codice: {
        titulo: "Códice",
        corpo: "Registro das descobertas do personagem.",
      },
    };
    const atual = texto[telaDoJogo];
    return (
      <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
        <div className="telaDoJogo-tituloDaSecao">
          <div>
            <p className="secao-chamada">Cidade</p>
            <h1 className="destaque-titulo">{atual.titulo}</h1>
            <p className="atenuado">{atual.corpo}</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => aoTelaDoJogo("visaoGeral")}
          >
            {rotulosDaInterface.voltarACidade}
          </Button>
        </div>
        <div className="contexto-arte contexto-arte--cidade" aria-hidden="true">
          <div className="vida-panorama vida-profundidade" />
          <AtmosferaDaCena lanternas />
          <span>{atual.titulo}</span>
        </div>
        <Card appearance="soft">
          <p className="secao-chamada">Disponibilidade</p>
          <span className="situacao-selo">Em desenvolvimento</span>
          <h2>Este serviço ainda não está disponível</h2>
          <p className="atenuado">
            {telaDoJogo === "ferreiro"
              ? "O Ferreiro fará serviços de PNJ. A profissão Forja continua disponível em Atividades."
              : "O Relicário reunirá relíquias descobertas. Os registros existentes continuam acessíveis no Arquivo de descobertas."}
          </p>
        </Card>
      </section>
    );
  }

  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
      <div className="telaDoJogo-tituloDaSecao">
        <div>
          <p className="secao-chamada">Cidade</p>
          <h1 className="destaque-titulo">Cidade Livre</h1>
          <p className="atenuado">
            Trégua, necessidade e comércio sustentam este território neutro.
          </p>
        </div>
      </div>
      <MapaVivo partida={partida} aoVisitar={(destino) => {
        if (destino.tipo === "cidade") aoTelaDoJogo(destino.tela);
        else if (destino.tipo === "oficio") aoAbrirProfissao(destino.profissao);
        else aoAbrirAventura();
      }} />
      <div className={`cidade-visaoGeral-disposicao secao-espacamento ${estilos.visaoGeral}`}>
        <ResumoDaCidade partida={partida}
          aoAbrirProjetos={() => aoTelaDoJogo('reconstrucao')} />
        <div className="cidade-estabelecimentos">
          <p className="secao-chamada">Estabelecimentos</p>
          <div className="cidade-localDoJogo-gradeVisual">
            <Button variant="location" className={estilos.local} icon={<img className={estilos.iconeLocal} src="/arte/cidade/interface/icone-taverna.png" alt="" loading="lazy" decoding="async" />} onClick={() => aoTelaDoJogo("taverna")}>
              <strong>Taverna</strong>
              <span>Contratos e conversas</span>
            </Button>
            <Button variant="location" className={estilos.local} icon={<img className={estilos.iconeLocal} src="/arte/cidade/interface/icone-mercado.png" alt="" loading="lazy" decoding="async" />} onClick={() => aoTelaDoJogo("mercado")}>
              <strong>Mercado</strong>
              <span>Compra e venda</span>
            </Button>
            <Button variant="location" className={estilos.local} icon={<img className={estilos.iconeLocal} src="/arte/cidade/interface/icone-ferreiro.png" alt="" loading="lazy" decoding="async" />} onClick={() => aoTelaDoJogo("ferreiro")}>
              <strong>Ferreiro</strong>
              <span>Em desenvolvimento · consultar</span>
            </Button>
            <Button variant="location" className={estilos.local} icon={<img className={estilos.iconeLocal} src="/arte/cidade/interface/icone-banco.png" alt="" loading="lazy" decoding="async" />} onClick={() => aoTelaDoJogo("banco")}>
              <strong>Banco</strong>
              <span>Armazenamento seguro</span>
            </Button>
            <Button variant="location" className={estilos.local} icon={<img className={estilos.iconeLocal} src="/arte/cidade/interface/icone-relicario.png" alt="" loading="lazy" decoding="async" />} onClick={() => aoTelaDoJogo("relicario")}>
              <strong>Relicário</strong>
              <span>Em desenvolvimento · consultar</span>
            </Button>
          </div>
        </div>
        <div className="cidade-arquivo">
          <p className="secao-chamada">Arquivo e conhecimento</p>
          <Button
            variant="location"
            icon={<img className={estilos.iconeLocal} src="/arte/cidade/interface/icone-codice.png" alt="" loading="lazy" decoding="async" />}
            onClick={() => aoTelaDoJogo("codice")}
          >
            <strong>Arquivo de descobertas</strong>
            <span>Códice do personagem</span>
          </Button>
        </div>
      </div>
    </section>
  );
}

