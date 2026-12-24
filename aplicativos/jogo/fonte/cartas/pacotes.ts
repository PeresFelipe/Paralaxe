/** @file O que a aplicação precisa saber sobre pacotes fora da tela de Cartas. */
import { ATIVIDADES_OCIOSAS_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO } from "@paralaxe/conteudo";
import type { IdDaProfissao, PartidaLocal } from "@paralaxe/dominio";

/** Compara os marcos, não o saldo: abrir um pacote no mesmo instante não esconde o que foi ganho. */
export function obterAvisoDePacote(antes: PartidaLocal, depois: PartidaLocal): string | null {
  const ganhos = depois.cartas.marcosDePacoteConcedidos.length - antes.cartas.marcosDePacoteConcedidos.length;
  if (ganhos < 1) return null;
  return ganhos === 1 ? "Você ganhou um pacote de cartas." : `Você ganhou ${ganhos} pacotes de cartas.`;
}

/** Quem começa quase sempre está minerando; sem trabalho em curso, o primeiro pacote também serve à Mineração. */
export function obterOficioEmCurso({ ocioso, fabricacao }: Pick<PartidaLocal, "ocioso" | "fabricacao">): IdDaProfissao {
  return ATIVIDADES_OCIOSAS_INICIAIS.find(({ id }) => id === ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade)?.idDaProfissao
    ?? RECEITAS_INICIAIS_DE_FABRICACAO.find(({ id }) => id === fabricacao.receitaAtiva?.idDaDefinicaoDaReceita)?.idDaProfissao
    ?? "mineracao";
}
