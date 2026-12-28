/** @file Soma do que a sequência de lutas rendeu e ritmo entre uma luta e outra. */
import type { FimDaLutaNoCaminho, ItemObtido } from '@paralaxe/dominio'

export interface SessaoDeLutas { vitorias: number; xp: number; moedas: number; itens: readonly ItemObtido[]; /** Parte dos itens que foi para o banco. */ noBanco: readonly ItemObtido[]; deixados: readonly ItemObtido[]; /** Saques que vieram em dobro. */ dobrados: number }
export const SESSAO_VAZIA: SessaoDeLutas = { vitorias: 0, xp: 0, moedas: 0, itens: [], noBanco: [], deixados: [], dobrados: 0 }

export function juntarItens(antes: readonly ItemObtido[], novos: readonly ItemObtido[]): ItemObtido[] {
  const soma = antes.map(item => ({ ...item }))
  for (const novo of novos) {
    const igual = soma.find(item => item.idDaDefinicao === novo.idDaDefinicao)
    if (igual) igual.quantidade += novo.quantidade
    else soma.push({ ...novo })
  }
  return soma
}

export function somarNaSessao(sessao: SessaoDeLutas, fim: Pick<FimDaLutaNoCaminho, 'xp' | 'moedas' | 'itens' | 'noBanco' | 'deixados' | 'usouAnimo'>, venceu: boolean): SessaoDeLutas {
  return {
    vitorias: sessao.vitorias + Number(venceu), xp: sessao.xp + fim.xp, moedas: sessao.moedas + fim.moedas,
    itens: juntarItens(sessao.itens, fim.itens), noBanco: juntarItens(sessao.noBanco, fim.noBanco), deixados: juntarItens(sessao.deixados, fim.deixados),
    dobrados: sessao.dobrados + Number(fim.usouAnimo),
  }
}

/** Pular ou acelerar poupa o tempo de assistir, não o da luta: cada uma ocupa ao menos metade da sua duração. */
export function obterEsperaEntreLutas(duracaoEmSegundos: number, segundosPassados: number): number {
  return Math.max(0, Math.ceil(duracaoEmSegundos / 2 - segundosPassados))
}
