/** @file Explicação curta das técnicas, montada a partir dos números usados no combate. */
import type { DefinicaoDeHabilidadeDeCombate } from '@paralaxe/dominio'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDosRecursos } from '@/compartilhado/apresentacao/rotulosDoJogo'

export function descreverTecnica(tecnica: DefinicaoDeHabilidadeDeCombate) {
  const { dano, curar, restaurar, melhoriaDeEvasao: evasao, melhoriaDeReducaoDeDano: reducao } = tecnica
  const partes = [
    dano?.multiplicador ? `Causa ${Math.round(dano.multiplicador * 100)}% do dano da arma` : dano ? `Causa ${dano.poderBase ?? 0} de dano mágico, mais o que seus atributos somam` : null,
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

export function obterIconeDaTecnica(tecnica: DefinicaoDeHabilidadeDeCombate): NomeDoIconeDoJogo {
  if (tecnica.curar) return 'coracao'
  if (tecnica.restaurar) return 'pulmoes'
  if (tecnica.melhoriaDeEvasao) return 'botas-couro'
  if (tecnica.melhoriaDeReducaoDeDano && !tecnica.dano) return 'escudo-madeira'
  return tecnica.dano?.tipo === 'base-escalonamento' ? 'orbe-azul' : tecnica.dano?.tipoDeDano === 'perfuracao' ? 'adaga' : 'espada-longa'
}
