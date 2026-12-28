/** @file Relato puro do período reconciliado pelo domínio, sem alterar recompensas nem saves. */
import { obterDefinicaoDeAtividadeOciosa, obterDefinicaoDeEquipamento, obterDefinicaoDeReceitaDeFabricacao, VERBOS_DOS_OFICIOS } from '@paralaxe/conteudo'
import { obterAnimo, obterLimiteDeAusenciaDaPartida, obterXpDeProfissaoParaProximoNivel, type IdDaProfissao, type PartidaLocal } from '@paralaxe/dominio'
import { formatarAusencia } from '@/compartilhado/apresentacao/formatarAusencia'
import { obterGerundio, obterVerboDaReceita, rotulosDosItens, rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'

export interface ItemDoRetorno {
  tipo: 'item' | 'equipamento'
  idDaDefinicao: string
  nome: string
  quantidade: number
}

export interface OficioDoRetorno {
  id: IdDaProfissao
  nome: string
  xpGanho: number
  nivelAnterior: number
  nivel: number
  xpAtual: number
  /** Nulo no nível máximo. */
  xpDoProximoNivel: number | null
}

export interface DetalhesDoRetorno {
  /** Ofício do trabalho que estava ativo na saída; define a cena mostrada. */
  oficio: IdDaProfissao | null
  /** Trabalho que segue em andamento; nulo quando parou. */
  trabalhoAtual: string | null
  ganhos: readonly ItemDoRetorno[]
  gastos: readonly ItemDoRetorno[]
  oficios: readonly OficioDoRetorno[]
  xpTotal: number
  nivelDoPersonagem: { anterior: number; atual: number } | null
  /** Ânimo juntado no período; nulo quando nada entrou. */
  animo: { ganho: number; total: number } | null
  avisos: readonly string[]
}

function contarPosses(partida: PartidaLocal) {
  const posses = new Map<string, ItemDoRetorno>()
  const somar = (tipo: ItemDoRetorno['tipo'], idDaDefinicao: string, quantidade: number, nome: string) => {
    const chave = `${tipo}:${idDaDefinicao}`
    posses.set(chave, { tipo, idDaDefinicao, nome, quantidade: quantidade + (posses.get(chave)?.quantidade ?? 0) })
  }
  for (const { idDaDefinicao, quantidade } of partida.personagem.inventario) somar('item', idDaDefinicao, quantidade, rotulosDosItens[idDaDefinicao] ?? idDaDefinicao)
  for (const { idDaDefinicao } of partida.personagem.itensDeEquipamento) somar('equipamento', idDaDefinicao, 1, obterDefinicaoDeEquipamento(idDaDefinicao)?.nome ?? idDaDefinicao)
  return posses
}

/** O que existe a mais em `maior`, do maior número para o menor. */
function obterDiferenca(menor: PartidaLocal, maior: PartidaLocal) {
  const base = contarPosses(menor)
  return [...contarPosses(maior)]
    .map(([chave, posse]) => ({ ...posse, quantidade: posse.quantidade - (base.get(chave)?.quantidade ?? 0) }))
    .filter(posse => posse.quantidade > 0)
    .sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome))
}

function obterProgressoDosOficios(anterior: PartidaLocal, posterior: PartidaLocal): OficioDoRetorno[] {
  return (Object.keys(posterior.profissoes) as IdDaProfissao[]).flatMap(id => {
    const antes = anterior.profissoes[id]
    const agora = posterior.profissoes[id]
    let xpGanho = agora.xp - antes.xp
    for (let nivel = antes.nivel; nivel < agora.nivel; nivel++) xpGanho += obterXpDeProfissaoParaProximoNivel(nivel) ?? 0
    return xpGanho > 0
      ? [{ id, nome: rotulosDasProfissoes[id], xpGanho, nivelAnterior: antes.nivel, nivel: agora.nivel, xpAtual: agora.xp, xpDoProximoNivel: obterXpDeProfissaoParaProximoNivel(agora.nivel) }]
      : []
  }).sort((a, b) => b.xpGanho - a.xpGanho)
}

function obterTrabalho(partida: PartidaLocal): { oficio: IdDaProfissao; descricao: string } | null {
  const idDaAtividade = partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade
  const atividade = idDaAtividade ? obterDefinicaoDeAtividadeOciosa(idDaAtividade) : null
  if (atividade) return { oficio: atividade.idDaProfissao, descricao: `${obterGerundio(VERBOS_DOS_OFICIOS[atividade.idDaProfissao])} ${atividade.nomeDoResultado}` }
  const idDaReceita = partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita
  const receita = idDaReceita ? obterDefinicaoDeReceitaDeFabricacao(idDaReceita) : null
  return receita ? { oficio: receita.idDaProfissao, descricao: `${obterGerundio(obterVerboDaReceita(receita))} ${receita.nome}` } : null
}

export function obterDetalhesDoRetorno(
  anterior: PartidaLocal,
  posterior: PartidaLocal,
  ausenciaEmMilissegundos: number,
  relato: string | null,
): DetalhesDoRetorno {
  const trabalhoAnterior = obterTrabalho(anterior)
  const trabalhoAtual = obterTrabalho(posterior)
  const oficios = obterProgressoDosOficios(anterior, posterior)
  const avisos: string[] = []
  const limite = obterLimiteDeAusenciaDaPartida(anterior) * 1000
  // Um trabalho que parou antes não chegou ao limite: citá-lo esconderia o motivo real.
  if (trabalhoAnterior && trabalhoAtual && ausenciaEmMilissegundos > limite) {
    avisos.push(`Fora do jogo, seu trabalho rende por até ${formatarAusencia(limite)}. O tempo além disso não contou.`)
  }
  const sujeito = trabalhoAtual ? 'Um dos seus trabalhos' : 'O trabalho'
  if (relato && /bolsa cheia/i.test(relato)) avisos.push(`${sujeito} parou porque a bolsa encheu.`)
  else if (relato && /faltam materiais/i.test(relato)) avisos.push(`${sujeito} parou por falta de materiais.`)
  const [animoAnterior, animoAtual] = [obterAnimo(anterior).pontos, obterAnimo(posterior).pontos]
  const [nivelAnterior, nivelAtual] = [anterior.personagem.nivel, posterior.personagem.nivel]
  return {
    oficio: trabalhoAnterior?.oficio ?? null,
    trabalhoAtual: trabalhoAtual?.descricao ?? null,
    ganhos: obterDiferenca(anterior, posterior),
    gastos: obterDiferenca(posterior, anterior),
    oficios,
    xpTotal: oficios.reduce((soma, oficio) => soma + oficio.xpGanho, 0),
    nivelDoPersonagem: nivelAtual > nivelAnterior ? { anterior: nivelAnterior, atual: nivelAtual } : null,
    animo: animoAtual > animoAnterior ? { ganho: animoAtual - animoAnterior, total: animoAtual } : null,
    avisos,
  }
}
