/** @file Explicação curta das técnicas, montada a partir dos números usados no combate. */
import type { CondicaoDefensiva, DefinicaoDeHabilidadeDeCombate, IdDoEfeitoDeCombate, TipoDeDano } from '@paralaxe/dominio'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDosRecursos } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { TERMOS } from '@/funcionalidades/glossario/termos'

/** "Dano Arcano", mas "dano de Fogo". */
const ADJETIVOS: ReadonlySet<TipoDeDano> = new Set(['arcano', 'sagrado'])

export function descreverTecnica(tecnica: DefinicaoDeHabilidadeDeCombate) {
  const { dano, curar, restaurar, melhoriaDeEvasao: evasao, melhoriaDeReducaoDeDano: reducao, aplicacoesDeEfeito } = tecnica
  const partes = [
    dano?.multiplicador ? `Causa ${Math.round(dano.multiplicador * 100)}% do dano da arma, como ${nomearDano(dano.tipoDeDano)}` : dano ? `Causa ${dano.poderBase ?? 0} de dano ${ADJETIVOS.has(dano.tipoDeDano) ? '' : 'de '}${nomearDano(dano.tipoDeDano)}, mais o que seus atributos somam` : null,
    aplicacoesDeEfeito?.length ? `Acumula ${listarSituacoes(aplicacoesDeEfeito)}` : null,
    dano?.bonusDeCriticoEmPontosPercentuais ? `+${dano.bonusDeCriticoEmPontosPercentuais}% de chance crítica` : null,
    curar ? `Cura ${curar.poderBase} de Vida, mais o que seus atributos somam` : null,
    restaurar ? `Recupera ${Object.entries(restaurar).map(([recurso, valor]) => `${valor} de ${rotulosDosRecursos[recurso] ?? recurso}`).join(' e ')}` : null,
    evasao ? `Aumenta a esquiva por ${evasao.duracaoEmSegundos} s` : null,
    reducao ? `Reduz ${Math.round((1 - reducao.multiplicador) * 100)}% do dano ${reducao.consumirAoAcertarDiretamente ? 'do próximo golpe' : `por ${reducao.duracaoEmSegundos} s`}` : null,
  ].filter(Boolean)
  return `${partes.join(' · ')}.`
}

export function descreverCusto(tecnica: DefinicaoDeHabilidadeDeCombate) {
  const custo = tecnica.custoDeRecurso ? `${tecnica.custoDeRecurso} ${rotulosDosRecursos[tecnica.recurso ?? ''] ?? ''}` : 'Sem custo'
  return `${custo} · recarga ${tecnica.segundosDeRecarga.toLocaleString('pt-BR')} s`
}

/** Cada técnica tem o próprio desenho; uma nova sem arquivo é acusada pelo teste. */
export const obterIconeDaTecnica = ({ id }: Pick<DefinicaoDeHabilidadeDeCombate, 'id'>): NomeDoIconeDoJogo => `crawl/${id}`

const NOMES_DOS_DANOS: Record<TipoDeDano, string> = {
  corte: 'Corte', perfuracao: 'Perfuração', impacto: 'Impacto', fogo: 'Fogo', gelo: 'Gelo', arcano: 'Arcano', sagrado: 'Sagrado',
}
export const nomearDano = (tipo: TipoDeDano) => NOMES_DOS_DANOS[tipo]
export const listarSituacoes = (aplicacoes: readonly { situacao: IdDoEfeitoDeCombate }[] = []) => aplicacoes.map(({ situacao }) => TERMOS[situacao].nome).join(' e ')

const LIMITES = { vida: 'Vida', mana: 'Mana', folego: 'Fôlego' } as const
/** "Vida em 60% ou menos". */
export const descreverCondicao = ({ recurso, porcentagem }: CondicaoDefensiva) => `${LIMITES[recurso]} em ${porcentagem}% ou menos`
