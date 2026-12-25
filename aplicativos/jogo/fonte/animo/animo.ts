/** @file Frases do Ânimo, iguais em todas as telas. */
import { ANIMO_MAXIMO, SEGUNDOS_DE_TRABALHO_POR_ANIMO, obterAnimo, type PartidaLocal } from '@paralaxe/dominio'

export function descreverSaquesEmDobro(pontos: number) {
  return pontos === 1 ? 'O próximo saque nos caminhos vem em dobro.' : `Os próximos ${pontos} saques nos caminhos vêm em dobro.`
}

/** Minutos de trabalho até o próximo ponto. */
export const obterMinutosParaAnimo = (partida: Pick<PartidaLocal, 'animo'>) => Math.ceil((SEGUNDOS_DE_TRABALHO_POR_ANIMO - obterAnimo(partida).segundos) / 60)

export function descreverAnimoDoTrabalho(partida: Pick<PartidaLocal, 'animo'>) {
  const { pontos } = obterAnimo(partida)
  return pontos >= ANIMO_MAXIMO ? `${pontos} de ${ANIMO_MAXIMO} · cheio` : `${pontos} de ${ANIMO_MAXIMO} · mais 1 em ${obterMinutosParaAnimo(partida)} min`
}
