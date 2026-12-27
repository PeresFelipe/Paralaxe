/**
 * @file Compara os atributos de uma peça fabricada com o equipamento atual.
 * Os valores vêm do catálogo e das regras de conteúdo; esta camada só os formata.
 */
import { obterComparacaoDeEquipamentoDaFabricacao } from "@paralaxe/conteudo";
import type { PartidaLocal } from "@paralaxe/dominio";
import { formatarEstatistica, obterTomDaMudanca } from "@/compartilhado/apresentacao/estatisticas";
import estilos from "./ComparacaoDeEquipamento.module.css";

export type PropriedadesDeComparacaoDeEquipamento = {
  partida: PartidaLocal;
  idDaReceita: string;
};

/** Não renderiza para receitas sem equipamento; apresenta as mudanças previstas para peças válidas. */
export default function ComparacaoDeEquipamento({
  partida,
  idDaReceita,
}: PropriedadesDeComparacaoDeEquipamento) {
  const comparacao = obterComparacaoDeEquipamentoDaFabricacao(partida, idDaReceita);
  if (!comparacao) return null;

  return (
    <div
      className={`${estilos.comparacao} equipamento-comparacao`}
      aria-label="Comparação com o equipamento atual"
    >
      <p>
        Ao equipar a peça +0, substituindo <strong>{comparacao.nomeAtual}</strong>:
      </p>
      {comparacao.linhas.length ? null : <p>Seus números de combate não mudam.</p>}
      <dl>
        {comparacao.linhas.map((linhaDeDados) => (
          <div key={linhaDeDados.chave}>
            <dt>{linhaDeDados.rotulo}</dt>
            <dd>
              {formatarEstatistica(linhaDeDados.chave, linhaDeDados.antes)} → {" "}
              <strong>{formatarEstatistica(linhaDeDados.chave, linhaDeDados.apos)}</strong>{" "}
              <span data-tom={obterTomDaMudanca(linhaDeDados)}>
                ({linhaDeDados.diferenca > 0 ? "+" : ""}
                {formatarEstatistica(linhaDeDados.chave, linhaDeDados.diferenca)})
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
