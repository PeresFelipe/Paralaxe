/** @file Quais trabalhos estão em andamento, para o cabeçalho, o menu e a consulta rápida. */
import { ATIVIDADES_OCIOSAS_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO } from "@paralaxe/conteudo";
import type { PartidaLocal } from "@paralaxe/dominio";
import { rotulosDasProfissoes } from "@/compartilhado/apresentacao/rotulosDoJogo";
import type { EspacoDoTrabalho, TipoDoTrabalho } from "@/funcionalidades/atividades/visualizacaoDoTrabalho";

export interface TrabalhoEmCurso {
  espaco: EspacoDoTrabalho;
  tipo: TipoDoTrabalho;
  rotulo: string;
}

/** Resume a coleta ou receita efetivamente selecionada na partida, independentemente da tela em consulta. */
export function obterTrabalhoPrincipal(partida: PartidaLocal) {
  if (partida.ocioso.atividadeAtiva) {
    const atividade = ATIVIDADES_OCIOSAS_INICIAIS.find(
      (candidato) =>
        candidato.id === partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade,
    );
    return atividade
      ? {
          titulo: `${rotulosDasProfissoes[atividade.idDaProfissao]} · ${atividade.nomeDoResultado}`,
          detalhe: `${atividade.segundosPorAcao}s por ciclo`,
          idDaProfissao: atividade.idDaProfissao,
        }
      : null;
  }
  if (partida.fabricacao.receitaAtiva) {
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(
      (candidato) =>
        candidato.id === partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita,
    );
    return receita
      ? {
          titulo: `${rotulosDasProfissoes[receita.idDaProfissao]} · ${receita.nome}`,
          detalhe: `${receita.segundosPorAcao}s por ciclo`,
          idDaProfissao: receita.idDaProfissao,
        }
      : null;
  }
  return null;
}

export function listarTrabalhosEmCurso(partida: PartidaLocal): TrabalhoEmCurso[] {
  const espacos: (TrabalhoEmCurso & { ativo: boolean })[] = [
    { espaco: "principal", tipo: "atividade", rotulo: "Primeiro trabalho", ativo: Boolean(partida.ocioso.atividadeAtiva) },
    { espaco: "principal", tipo: "fabricacao", rotulo: "Primeiro trabalho", ativo: Boolean(partida.fabricacao.receitaAtiva) },
    { espaco: "secundaria", tipo: "atividade", rotulo: "Segundo trabalho", ativo: Boolean(partida.ocioso.atividadeSecundaria) },
    { espaco: "secundaria", tipo: "fabricacao", rotulo: "Segundo trabalho", ativo: Boolean(partida.fabricacao.receitaSecundaria) },
    { espaco: "terciaria", tipo: "atividade", rotulo: "Terceiro trabalho", ativo: Boolean(partida.ocioso.atividadeTerciaria) },
    { espaco: "terciaria", tipo: "fabricacao", rotulo: "Terceiro trabalho", ativo: Boolean(partida.fabricacao.receitaTerciaria) },
  ];
  return espacos.filter((item) => item.ativo);
}
