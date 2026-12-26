/** @file Consultas rápidas sobre a tela atual: trabalhos, bolsa e meta. Só abrem fora de risco. */
import type { IdDaProfissao, PartidaLocal } from "@paralaxe/dominio";
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import { Button, Card } from "@/compartilhado/componentes/interface";
import IndicadorDeProgressoOcioso from "@/funcionalidades/atividades/IndicadorDeProgressoOcioso";
import GradeDoInventario from "@/funcionalidades/inventario/GradeDoInventario";
import MetaDaJornada from "@/funcionalidades/jornada/MetaDaJornada";
import PainelRapido from "@/compartilhado/componentes/PainelRapido/PainelRapido";
import type { PainelRapidoAtivo } from "@/compartilhado/navegacao/tiposDeNavegacao";
import { iconeDeAtalhoPorId } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { obterProgressoDoTrabalho } from "@/funcionalidades/atividades/visualizacaoDoTrabalho";
import type { TrabalhoEmCurso } from "./trabalhosEmCurso";

export default function PaineisRapidos({
  painel, partida, trabalhos, tituloDoTrabalho, aoFechar, aoVerOficio, aoEquipar, aoAbrirBolsa,
  aoEscolherMeta, aoAbrirProfissao, aoAbrirEquipamento, aoAbrirTaverna, aoAbrirAventura,
}: {
  painel: NonNullable<PainelRapidoAtivo>;
  partida: PartidaLocal;
  trabalhos: readonly TrabalhoEmCurso[];
  tituloDoTrabalho: string | undefined;
  aoFechar: () => void;
  /** Sem ofício, abre a lista deles. */
  aoVerOficio: (profissao?: IdDaProfissao) => void;
  aoEquipar: (idDaInstancia: string) => Promise<void>;
  aoAbrirBolsa: () => void;
  aoEscolherMeta: (idDaReceita: string | null) => Promise<void>;
  aoAbrirProfissao: (profissao: IdDaProfissao) => void;
  aoAbrirEquipamento: () => void;
  aoAbrirTaverna: () => void;
  aoAbrirAventura: () => void;
}) {
  return (
    <>
      {painel === "trabalhos" ? (
        <PainelRapido
          rotulo="Trabalhos em andamento"
          icone={<IconeDoJogo icone="picareta" tamanho={26} />}
          aoFechar={aoFechar}
        >
          <p className="atenuado">
            Olhar outro ofício não para o trabalho.
          </p>
          {trabalhos.length ? (
            <div className="trabalhos-ativos-lista">
              {trabalhos.map((item) => {
                const progressoAtual = obterProgressoDoTrabalho(partida, item.espaco, item.tipo);
                if (!progressoAtual) return null;
                return (
                  <section className="trabalho-ativo-cartao" key={`${item.tipo}-${item.espaco}`}>
                    <div className="trabalho-ativo-cabecalho">
                      <span>{item.rotulo}</span>
                      <strong>{progressoAtual.titulo}</strong>
                    </div>
                    <IndicadorDeProgressoOcioso
                      partida={partida}
                      espaco={item.espaco}
                      tipo={item.tipo}
                      compacto
                    />
                    <p className="trabalho-ativo-resultado">{progressoAtual.proximoResultado}</p>
                    <Button
                      variant="secondary"
                      fullWidth
                      onClick={() => aoVerOficio(progressoAtual.idDaProfissao)}
                    >
                      Ver ofício
                    </Button>
                  </section>
                );
              })}
            </div>
          ) : (
            <Card appearance="soft">
              <h3>Nenhum trabalho em andamento</h3>
              <p className="atenuado">Escolha um ofício para começar a trabalhar.</p>
              <Button
                variant="primary"
                fullWidth
                onClick={() => aoVerOficio()}
              >
                Ver ofícios
              </Button>
            </Card>
          )}
        </PainelRapido>
      ) : null}

      {painel === "inventario" ? (
        <PainelRapido
          rotulo="Bolsa"
          icone={<IconeDoJogo icone={iconeDeAtalhoPorId.inventario} tamanho={32} />}
          aoFechar={aoFechar}
        >
          <GradeDoInventario partida={partida} compacto aoEquipar={aoEquipar} />
          <Button
            variant="secondary"
            fullWidth
            onClick={aoAbrirBolsa}
          >
            Abrir bolsa completa
          </Button>
        </PainelRapido>
      ) : null}

      {painel === "jornada" ? (
        <PainelRapido
          rotulo="Sua meta"
          icone={<IconeDoJogo icone="reconstrucao" tamanho={26} />}
          aoFechar={aoFechar}
        >
          <MetaDaJornada
            partida={partida}
            aoEscolherMeta={aoEscolherMeta}
            aoAbrirProfissao={aoAbrirProfissao}
            aoAbrirEquipamento={aoAbrirEquipamento}
          />
          <div className="jornada-secao">
            <span>Agora</span>
            <strong>{tituloDoTrabalho ?? "Sem atividade automática"}</strong>
          </div>
          {partida.combate.loboDerrotado || partida.masmorra.contratoConcluido ? (
            <Button
              variant="secondary"
              fullWidth
              onClick={aoAbrirTaverna}
            >
              Conversar com Brann
            </Button>
          ) : null}
          <Button
            variant="secondary"
            fullWidth
            onClick={aoAbrirAventura}
          >
            Ver em Aventura
          </Button>
        </PainelRapido>
      ) : null}
    </>
  );
}
