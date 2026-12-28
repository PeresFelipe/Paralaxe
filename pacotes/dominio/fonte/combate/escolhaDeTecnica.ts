/**
 * @file Qual técnica o herói usa em cada ação. Uso interno do domínio.
 */
import { EPSILON } from './calculosDeCombate'
import type { PartidaLocal } from '../personagem/personagem'
import type {
  CatalogoDeConteudoDeCombate,
  CondicaoDefensiva,
  DefinicaoDeHabilidadeDeCombate,
  RecursoDoLimiarDeCombate,
  RecursosDeCombate,
} from './tiposDeCombate'

/**
 * Filtra habilidades conhecidas, prontas e pagáveis; depois aplica postura e prioridade dos espaços.
 * Recuperações sem efeito são descartadas para não gastar uma ação com recursos já cheios.
 */
export function escolherHabilidade(
  partida: PartidaLocal,
  catalogo: CatalogoDeConteudoDeCombate,
  recursos: RecursosDeCombate,
  recargas: Map<string, number>,
  agora: number,
  avisoDeAtaqueAtivo: boolean,
) {
  const defensivoCondicao = (habilidade: DefinicaoDeHabilidadeDeCombate) => {
    const { recurso, porcentagem } = obterCondicaoDefensiva(partida, habilidade)
    return recursoPorcentagem(recursos, recurso) <= porcentagem || (avisoDeAtaqueAtivo && habilidade.acionarAoAvisoDeAtaque === true)
  }

  // A ordem original dos espaços é mantida como critério de desempate após a prioridade da postura.
  const candidatos = partida.personagem.espacosDeHabilidadesAtivas
    .map((id, espaco) => ({ id, espaco }))
    .filter((entrada): entrada is { id: string; espaco: number } => Boolean(entrada.id))
    .filter((entrada) => partida.personagem.idsDasHabilidadesConhecidas.includes(entrada.id))
    .map((entrada) => ({ ...entrada, definicao: catalogo.obterDefinicaoDeHabilidade(entrada.id) }))
    .filter((entrada): entrada is { id: string; espaco: number; definicao: DefinicaoDeHabilidadeDeCombate } =>
      entrada.definicao !== null,
    )
    .filter((entrada) => (recargas.get(entrada.id) ?? 0) <= agora + EPSILON)
    .filter((entrada) => {
      const habilidade = entrada.definicao
      if (habilidade.recurso === 'mana' && recursos.mana < (habilidade.custoDeRecurso ?? 0)) return false
      if (habilidade.recurso === "folego" && recursos.folego < (habilidade.custoDeRecurso ?? 0)) return false
      if (habilidade.restaurar) {
        const podeRestaurar =
          ((habilidade.restaurar.vida ?? 0) > 0 && recursos.vida < recursos.vidaMaxima) ||
          ((habilidade.restaurar.mana ?? 0) > 0 && recursos.mana < recursos.manaMaxima) ||
          ((habilidade.restaurar.folego ?? 0) > 0 && recursos.folego < recursos.folegoMaximo)
        if (!podeRestaurar) return false
      }
      if (habilidade.perfil === "defensivo") return defensivoCondicao(habilidade)
      return true
    })

  return candidatos.toSorted((a, b) => {
    const estilo = partida.combate.preferencias.estilo
    if (estilo === "misto") {
      const aDefensivoNecessario = a.definicao.perfil === "defensivo" && defensivoCondicao(a.definicao)
      const bDefensivoNecessario = b.definicao.perfil === "defensivo" && defensivoCondicao(b.definicao)
      if (aDefensivoNecessario !== bDefensivoNecessario) return aDefensivoNecessario ? -1 : 1
      return a.espaco - b.espaco
    }
    const preferido = estilo === "agressivo" ? "agressivo" : "defensivo"
    const aPatamar = a.definicao.perfil === preferido ? 0 : 1
    const bPatamar = b.definicao.perfil === preferido ? 0 : 1
    return aPatamar - bPatamar || a.espaco - b.espaco
  })[0]?.definicao ?? null
}

/** A escolha do jogador para a técnica, a da própria técnica ou o limite de Vida do estilo, nessa ordem. */
export function obterCondicaoDefensiva(partida: PartidaLocal, tecnica: Pick<DefinicaoDeHabilidadeDeCombate, 'id' | 'condicaoPadrao'>): CondicaoDefensiva {
  const { condicoesDefensivas, porcentagemDoLimiarDeVidaDefensiva } = partida.combate.preferencias
  return condicoesDefensivas?.[tecnica.id] ?? tecnica.condicaoPadrao ?? { recurso: 'vida', porcentagem: porcentagemDoLimiarDeVidaDefensiva }
}

/** Normaliza o recurso selecionado para compará-lo ao limiar percentual do consumível. */
export function recursoPorcentagem(recursos: RecursosDeCombate, recurso: RecursoDoLimiarDeCombate) {
  if (recurso === "vida") return (recursos.vida / recursos.vidaMaxima) * 100
  if (recurso === 'mana') return (recursos.mana / recursos.manaMaxima) * 100
  return (recursos.folego / recursos.folegoMaximo) * 100
}
