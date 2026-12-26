/** @file O que as telas precisam saber sobre as histórias dos moradores: quem espera, o que avisar e o próximo passo. */
import { MISSOES, MORADORES_DOS_PEDIDOS } from '@paralaxe/conteudo'
import { contarCapitulosConcluidos, obterSituacaoDaMissao, type DefinicaoDaMissao, type PartidaLocal, type SituacaoDaMissao } from '@paralaxe/dominio'

export const obterNomeDoMorador = ({ morador }: DefinicaoDaMissao) => MORADORES_DOS_PEDIDOS[morador].nome

/** A primeira história pronta para concluir ou, sem nenhuma, a primeira conversa que espera. */
export function obterMissaoQueEspera(partida: PartidaLocal): { missao: DefinicaoDaMissao; situacao: SituacaoDaMissao } | null {
  const situacoes = MISSOES.map(missao => ({ missao, situacao: obterSituacaoDaMissao(partida, missao) }))
  return situacoes.find(({ situacao }) => situacao === 'pronta') ?? situacoes.find(({ situacao }) => situacao === 'conversa') ?? null
}
/** Só tarefas prontas contam no menu; uma conversa pode esperar o quanto a pessoa quiser. */
export const contarMissoesProntas = (partida: PartidaLocal) => MISSOES.filter(missao => obterSituacaoDaMissao(partida, missao) === 'pronta').length

/** Avisa uma vez quando uma história começa e quando a tarefa termina. Entre capítulos, a tela já mostra a conversa seguinte. */
export function obterAvisoDasMissoes(antes: PartidaLocal, depois: PartidaLocal): string | null {
  return MISSOES.flatMap(missao => {
    const agora = obterSituacaoDaMissao(depois, missao)
    const anterior = obterSituacaoDaMissao(antes, missao)
    if (agora === anterior) return []
    const nome = obterNomeDoMorador(missao)
    // Quem já tinha tudo ao aceitar está no quadro e vê o botão de concluir.
    if (agora === 'pronta' && anterior === 'conversa') return []
    if (agora === 'pronta') return [`A tarefa de ${nome} está pronta. Volte ao Quadro de Pedidos.`]
    return agora === 'conversa' && contarCapitulosConcluidos(depois, missao.id) === 0 ? [`${nome} quer conversar com você no Quadro de Pedidos.`] : []
  }).join(' ') || null
}
