/** @file O que os nós da árvore mudam durante a luta, além dos atributos somados na ficha. */
export interface EfeitosDePrestigio {
  multiplicadorDeDano: number
  /** Só para técnicas pagas com Mana. */
  multiplicadorDeDanoComMana: number
  multiplicadorDeCustoDeMana: number
  multiplicadorDeCura: number
  multiplicadorDeRecarga: number
  /** Contra inimigos com pouca Vida. */
  multiplicadorDeExecucao: number
  /** Velocidade ganha por ponto de Ritmo. */
  velocidadePorRitmo: number
  temMestreDoRitmo: boolean
  temSobrecarga: boolean
  temGuardaSagrada: boolean
}

export const VIDA_PARA_EXECUCAO = 0.3
/** Contadores que a luta enche e gasta (GDD §16). Alternar técnicas é o que os faz subir. */
export const RITMO = { maximo: 4, velocidadePorPonto: 0.02, multiplicadorDoMestre: 1.5 } as const
export const RESSONANCIA = { maximo: 3, multiplicadorDaSobrecarga: 1.6 } as const
export const GUARDA_SAGRADA = { maximo: 4, fracaoDeVidaPorPonto: 0.01 } as const

export function obterEfeitosDePrestigio(idsDosNos: readonly string[]): EfeitosDePrestigio {
  const nos = new Set(idsDosNos)
  const se = (id: string, valor: number) => nos.has(`prestigio.${id}`) ? valor : 0
  return {
    multiplicadorDeDano: 1 + se('corpo.impeto', 0.05) + se('hibrido.corpo-arcano.arcano-guerreiro', 0.03),
    multiplicadorDeDanoComMana: 1 + se('arcano.canalizacao', 0.1),
    multiplicadorDeCustoDeMana: 1 - se('arcano.ressonancia', 0.15),
    multiplicadorDeCura: 1 + se('espirito.restauradora-graca', 0.1) + se('espirito.companhia-laco', 0.15),
    multiplicadorDeRecarga: 1 - se('hibrido.tecnica-arcano.rapido-conjuracao', 0.08),
    multiplicadorDeExecucao: 1 + se('tecnica.execucao', 0.15),
    velocidadePorRitmo: se('tecnica.combate-ritmo', RITMO.velocidadePorPonto),
    temMestreDoRitmo: nos.has('prestigio.tecnica.ritmo-mestre'),
    temSobrecarga: nos.has('prestigio.arcano.sobrecarga'),
    temGuardaSagrada: nos.has('prestigio.hibrido.corpo-espirito.sagrado-bastiao'),
  }
}
