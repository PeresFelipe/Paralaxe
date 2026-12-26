/** @file O que os nós da árvore mudam durante a luta, além dos atributos somados na ficha. */
export interface EfeitosDePrestigio {
  multiplicadorDeDano: number
  multiplicadorDeDanoRecebido: number
  /** Só para técnicas pagas com Mana. */
  multiplicadorDeDanoComMana: number
  multiplicadorDeCustoDeMana: number
  multiplicadorDeCura: number
  multiplicadorDeRecarga: number
  /** Contra inimigos com pouca Vida. */
  multiplicadorDeExecucao: number
  bonusDeRitmo: number
}

export const VIDA_PARA_EXECUCAO = 0.3

export function obterEfeitosDePrestigio(idsDosNos: readonly string[]): EfeitosDePrestigio {
  const nos = new Set(idsDosNos)
  const se = (id: string, valor: number) => nos.has(`prestigio.${id}`) ? valor : 0
  return {
    multiplicadorDeDano: 1 + se('corpo.impeto', 0.05) + se('hibrido.corpo-arcano.arcano-guerreiro', 0.03),
    multiplicadorDeDanoRecebido: 1 - se('hibrido.corpo-espirito.sagrado-bastiao', 0.03),
    multiplicadorDeDanoComMana: 1 + se('arcano.canalizacao', 0.1) + se('arcano.sobrecarga', 0.15),
    multiplicadorDeCustoDeMana: 1 - se('arcano.ressonancia', 0.15),
    multiplicadorDeCura: 1 + se('espirito.restauradora-graca', 0.1) + se('espirito.companhia-laco', 0.15),
    multiplicadorDeRecarga: 1 - se('tecnica.ritmo-mestre', 0.1) - se('hibrido.tecnica-arcano.rapido-conjuracao', 0.08),
    multiplicadorDeExecucao: 1 + se('tecnica.execucao', 0.15),
    bonusDeRitmo: se('tecnica.combate-ritmo', 0.05),
  }
}
