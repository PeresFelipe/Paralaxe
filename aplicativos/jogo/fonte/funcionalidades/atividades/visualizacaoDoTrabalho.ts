/**
 * @file Quanto falta, quanto rende e que XP dá o trabalho em curso, só para mostrar na tela.
 * Modelo somente de apresentação: usa o mesmo relógio por espaço do domínio.
 */
import { ATIVIDADES_OCIOSAS_INICIAIS, CARTAS, obterDefinicaoDeEquipamento, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { aplicarCartaNaAtividade, aplicarCartaNaReceita, explicarPrioridadeDeOficio, obterBonusDaFerramentaDeColeta, obterXpDeProfissaoParaProximoNivel, segundosPorAcaoComPrioridade, type DefinicaoDeAtividadeOciosa, type PartidaLocal, type IdDaProfissao } from '@paralaxe/dominio'
import { rotulosDosItens, rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'
export type EspacoDoTrabalho = 'principal' | 'secundaria' | 'terciaria'
export type TipoDoTrabalho = 'atividade' | 'fabricacao'

type ProgressoDoTrabalho = {
  titulo: string;
  idDaProfissao: IdDaProfissao;
  segundosPorAcao: number;
  segundosRestantes: number;
  processadoPorUltimoEm: string;
  proximoResultado: string;
  /** Taxas estimadas com cartas e os itens a mais da ferramenta, sem o XP dela, buffs temporários, minigames ou limites de materiais. */
  xpBasePorHora: number;
  producaoBasePorHora: number;
  segundosEstimadosParaProximoNivel: number | null;
  motivoDaPrioridade: string;
};

function rotuloPara(idDaDefinicao: string) {
  return rotulosDosItens[idDaDefinicao] ?? idDaDefinicao;
}

/** Média por ação; o motor entrega sempre inteiros e guarda a sobra. */
export function obterXpComCarta({ xpDeProfissaoPorAcao, bonusDaCarta }: Pick<DefinicaoDeAtividadeOciosa, 'xpDeProfissaoPorAcao'> & { bonusDaCarta?: { xpPercentual: number } }) {
  return xpDeProfissaoPorAcao * (100 + (bonusDaCarta?.xpPercentual ?? 0)) / 100
}

export function formatarNumero(valor: number) {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

/** Calcula uma previsão por ciclo, nunca substitui as regras de progressão do domínio. */
function estimativasBase(
  partida: PartidaLocal,
  idDaProfissao: IdDaProfissao,
  segundosPorAcao: number,
  xpPorAcao: number,
  quantidadePorAcao: number,
  prioridade: Parameters<typeof explicarPrioridadeDeOficio>[0],
  espaco: EspacoDoTrabalho,
) {
  const xpBasePorHora = (xpPorAcao * 3600) / segundosPorAcao;
  const producaoBasePorHora = (quantidadePorAcao * 3600) / segundosPorAcao;
  const progresso = partida.profissoes[idDaProfissao];
  const requisito = obterXpDeProfissaoParaProximoNivel(progresso.nivel);
  return {
    xpBasePorHora,
    producaoBasePorHora,
    segundosEstimadosParaProximoNivel: requisito === null || xpPorAcao <= 0
      ? null
      : Math.max(0, Math.ceil((Math.max(0, requisito - progresso.xp) / xpPorAcao) * segundosPorAcao)),
    motivoDaPrioridade: explicarPrioridadeDeOficio(prioridade, espaco),
  };
}

/** Uniformiza coleta e receita em um modelo de apresentação com duração, saldo de tempo e próximo resultado. */
export function obterProgressoDoTrabalho(
  partida: PartidaLocal,
  espaco: EspacoDoTrabalho = 'principal',
  tipo?: TipoDoTrabalho,
): ProgressoDoTrabalho | null {
  const ativoOcioso = tipo === 'fabricacao'
    ? undefined
    : espaco === 'principal'
      ? partida.ocioso.atividadeAtiva
      : espaco === 'secundaria'
        ? partida.ocioso.atividadeSecundaria
        : partida.ocioso.atividadeTerciaria;
  if (ativoOcioso) {
    const definicaoAtividade = ATIVIDADES_OCIOSAS_INICIAIS.find(
      (candidato) => candidato.id === ativoOcioso.idDaDefinicaoDaAtividade,
    );
    if (!definicaoAtividade) return null;
    const atividade = aplicarCartaNaAtividade(partida, definicaoAtividade, CARTAS)
    const segundosPorAcao = segundosPorAcaoComPrioridade(atividade.segundosPorAcao, partida.ocioso.prioridade, espaco);
    return {
      titulo: `${rotulosDasProfissoes[atividade.idDaProfissao]} · ${atividade.nomeDoResultado}`,
      idDaProfissao: atividade.idDaProfissao,
      segundosPorAcao,
      ...estimativasBase(partida, atividade.idDaProfissao, segundosPorAcao, obterXpComCarta(atividade), 1 + ((atividade.bonusDaCarta?.itensPercentual ?? 0) + obterBonusDaFerramentaDeColeta(partida, atividade, obterDefinicaoDeEquipamento).itensPercentual) / 100, partida.ocioso.prioridade, espaco),
      segundosRestantes: ativoOcioso.segundosRestantes,
      processadoPorUltimoEm: ativoOcioso.processadoPorUltimoEm,
      proximoResultado: `+1 ${atividade.nomeDoResultado} · +${formatarNumero(obterXpComCarta(atividade))} XP`,
    };
  }

  const receitaAtiva = tipo === 'atividade'
    ? undefined
    : espaco === 'principal'
      ? partida.fabricacao.receitaAtiva
      : espaco === 'secundaria'
        ? partida.fabricacao.receitaSecundaria
        : partida.fabricacao.receitaTerciaria;
  if (receitaAtiva) {
    const definicaoReceita = RECEITAS_INICIAIS_DE_FABRICACAO.find(
      (candidato) => candidato.id === receitaAtiva.idDaDefinicaoDaReceita,
    );
    if (!definicaoReceita) return null;
    const receita = aplicarCartaNaReceita(partida, definicaoReceita, CARTAS)
    const ingredientes = receita.ingredientes
      .map(
        (ingrediente) =>
          `${ingrediente.quantidade} ${rotuloPara(ingrediente.idDaDefinicao)}`,
      )
      .join(" + ");
    const saida =
      receita.saida.tipo === "item"
        ? `${receita.saida.quantidade} ${receita.saida.nome}`
        : receita.saida.tipo === "equipamento"
          ? `1 ${receita.saida.nome}`
          : receita.saida.nome;
    const segundosPorAcao = segundosPorAcaoComPrioridade(receita.segundosPorAcao, partida.fabricacao.prioridade, espaco);
    const quantidadePorAcao = receita.saida.tipo === 'item' ? receita.saida.quantidade : 1;
    return {
      titulo: `${rotulosDasProfissoes[receita.idDaProfissao]} · ${receita.nome}`,
      idDaProfissao: receita.idDaProfissao,
      segundosPorAcao,
      ...estimativasBase(partida, receita.idDaProfissao, segundosPorAcao, obterXpComCarta(receita), quantidadePorAcao, partida.fabricacao.prioridade, espaco),
      segundosRestantes: receitaAtiva.segundosRestantes,
      processadoPorUltimoEm: receitaAtiva.processadoPorUltimoEm,
      proximoResultado: `${ingredientes || "Materiais"} → ${saida} · +${formatarNumero(obterXpComCarta(receita))} XP`,
    };
  }

  return null;
}

