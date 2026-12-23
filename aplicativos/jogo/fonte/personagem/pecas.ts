/** @file Leitura do equipamento para a ficha: espaços que existem, peças de cada um e quais superam a atual. */
import { compararEstatisticas, DEFINICOES_DE_EQUIPAMENTO, obterDefinicaoDeEquipamento, vestirNaPrevia } from '@paralaxe/conteudo'
import {
  ESPACOS_DE_EQUIPAMENTO, ESPACOS_DE_FERRAMENTAS, obterValorPrincipalDoEquipamento,
  type DefinicaoDeEquipamento, type EspacoDeEquipamento, type InstanciaDeEquipamento, type PartidaLocal,
} from '@paralaxe/dominio'
import { rotulosDasProfissoes } from '@/rotulosDoJogo'
import { ehGanho } from './estatisticas'

const definicoes: readonly DefinicaoDeEquipamento[] = DEFINICOES_DE_EQUIPAMENTO
const comPecas = new Set(definicoes.map(definicao => definicao.espaco))
const ferramentas = new Set<EspacoDeEquipamento>(ESPACOS_DE_FERRAMENTAS)
const existentes = ESPACOS_DE_EQUIPAMENTO.filter(espaco => comPecas.has(espaco))

/** Espaços sem nenhuma peça no catálogo não aparecem: seriam promessas que o jogo ainda não cumpre. */
export const ESPACOS_DE_FERRAMENTA_DA_FICHA = existentes.filter(espaco => ferramentas.has(espaco))
export const ESPACOS_DE_COMBATE_DA_FICHA = existentes.filter(espaco => !ferramentas.has(espaco))

/** Peça que empresta a silhueta ao espaço vazio. */
export function obterModeloDoEspaco(espaco: EspacoDeEquipamento) {
  return definicoes.find(definicao => definicao.espaco === espaco)!.id
}

export function obterPecaEmUso(partida: PartidaLocal, espaco: EspacoDeEquipamento) {
  const id = partida.personagem.equipamento[espaco]
  return partida.personagem.itensDeEquipamento.find(item => item.idDaInstancia === id)
}

export function obterPecasGuardadas(partida: PartidaLocal, espaco: EspacoDeEquipamento) {
  return partida.personagem.itensDeEquipamento.filter(item =>
    obterDefinicaoDeEquipamento(item.idDaDefinicao)?.espaco === espaco && item.idDaInstancia !== partida.personagem.equipamento[espaco])
}

export function descreverPeca(instancia: InstanciaDeEquipamento) {
  const definicao = obterDefinicaoDeEquipamento(instancia.idDaDefinicao)
  if (!definicao) return ''
  if (definicao.bonusDeColeta) return `+${definicao.bonusDeColeta.xpAdicionalPorAcao} XP de ${rotulosDasProfissoes[definicao.bonusDeColeta.idDaProfissao]} por ciclo`
  const valor = obterValorPrincipalDoEquipamento(definicao, instancia.nivelDeReforco)
  const { vidaMaxima, manaMaxima, folegoMaximo } = definicao.bonusDeRecursos ?? {}
  return [
    valor === null ? null : `${definicao.estatisticaPrincipal?.tipo === 'ataque' ? 'Poder' : 'Defesa'} ${valor}`,
    vidaMaxima ? `+${vidaMaxima} Vida` : null, manaMaxima ? `+${manaMaxima} Mana` : null, folegoMaximo ? `+${folegoMaximo} Fôlego` : null,
  ].filter(Boolean).join(' · ') || 'Sem bônus direto'
}

/** Poder da arma já está dentro do dano por ataque; repetir os dois confundiria a comparação. */
export function obterMudancasAoVestir(partida: PartidaLocal, instancia: InstanciaDeEquipamento) {
  return compararEstatisticas(partida, vestirNaPrevia(partida, instancia)).filter(linha => linha.chave !== 'poderDoAtaqueBasico')
}

/** Só é melhor a peça que ganha algo sem perder nada; trocas com perda continuam sendo escolha do jogador. */
export function ehMelhorQueAtual(partida: PartidaLocal, instancia: InstanciaDeEquipamento) {
  const nova = obterDefinicaoDeEquipamento(instancia.idDaDefinicao)
  if (!nova) return false
  const emUso = obterPecaEmUso(partida, nova.espaco)
  const atual = emUso && obterDefinicaoDeEquipamento(emUso.idDaDefinicao)
  if (nova.bonusDeColeta) return nova.bonusDeColeta.xpAdicionalPorAcao > (atual?.bonusDeColeta?.xpAdicionalPorAcao ?? 0)
  if (atual?.combateDaArma && nova.combateDaArma?.tipoDeDano !== atual.combateDaArma.tipoDeDano) return false
  const mudancas = obterMudancasAoVestir(partida, instancia)
  return mudancas.length > 0 && mudancas.every(ehGanho)
}

/** Uma sugestão por espaço, já escolhida entre todas as que superam a peça em uso. */
export function obterPecasMelhores(partida: PartidaLocal): InstanciaDeEquipamento[] {
  return existentes.flatMap(espaco => {
    let previa = partida
    let melhor: InstanciaDeEquipamento | undefined
    for (const peca of obterPecasGuardadas(partida, espaco)) {
      if (!ehMelhorQueAtual(previa, peca)) continue
      melhor = peca
      previa = vestirNaPrevia(previa, peca)
    }
    return melhor ? [melhor] : []
  })
}
