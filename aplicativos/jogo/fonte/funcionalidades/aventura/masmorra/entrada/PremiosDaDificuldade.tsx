/** @file O que cada dificuldade de Dún Liath paga: chance de peças melhores e o prêmio único da primeira vitória. */
import { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { CHANCES_POR_DIFICULDADE, ID_DO_LACRE_DO_COMANDANTE, RECOMPENSA_DO_CONTRATO, type DificuldadeDaMasmorra, type PartidaLocal } from '@paralaxe/dominio'
import { NIVEL_SUGERIDO } from '@/funcionalidades/guia/proximoPasso'
import { rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo'
import estilos from './PremiosDaDificuldade.module.css'

function obterPremioDaPrimeiraVitoria(dificuldade: DificuldadeDaMasmorra): string {
  switch (dificuldade) {
    case 'facil': return `técnica ${obterDefinicaoDeHabilidadeDeCombate('habilidade.instintiva-guarda')?.nome}`
    case 'normal': return `receita ${RECEITAS_INICIAIS_DE_FABRICACAO.find(receita => 'dificuldadeRequerida' in receita && receita.dificuldadeRequerida === 'normal')?.nome}`
    case 'dificil': return `${obterDefinicaoDeEquipamento('escudo.ultimo-vigia')?.nome}`
    case 'impossivel': return `${rotulosDosItens[ID_DO_LACRE_DO_COMANDANTE]}`
  }
}
const porcentagem = (fracao: number) => `${Math.round(fracao * 100)}%`

export default function PremiosDaDificuldade({ partida, dificuldade }: { partida: PartidaLocal; dificuldade: DificuldadeDaMasmorra }) {
  const { raro, epico, lendario } = CHANCES_POR_DIFICULDADE[dificuldade]
  const { masmorra, personagem: { nivel } } = partida
  const vencida = masmorra.dificuldadesConcluidas?.includes(dificuldade) || (dificuldade === 'facil' && masmorra.dunLiathFacilConquistado)
  const chances = [
    { nome: 'raro', chance: raro, tom: 'raro' as const }, { nome: 'épico', chance: epico, tom: 'epico' as const }, { nome: 'lendário', chance: lendario, tom: 'lendario' as const },
  ].filter(({ chance }) => chance > 0)
  const sugerido = NIVEL_SUGERIDO[dificuldade]
  return (
    <dl className={estilos.premios}>
      {sugerido > 1 ? <div><dt>Nível sugerido</dt><dd data-tom={nivel < sugerido ? 'atencao' : undefined}>{sugerido}{nivel < sugerido ? ` · você está no ${nivel}` : ''}</dd></div> : null}
      <div><dt>Peças melhores</dt><dd>{chances.length
        ? chances.map(({ nome, chance, tom }, indice) => <span key={nome}>{indice ? ' · ' : ''}<span data-tom={tom}>{nome}</span> {porcentagem(chance)}</span>)
        : 'sem chance extra'}</dd></div>
      <div><dt>Primeira vitória</dt><dd data-tom={vencida ? undefined : 'ganho'}>{obterPremioDaPrimeiraVitoria(dificuldade)}{vencida ? ' · já recebido' : ''}</dd></div>
      {masmorra.contratoConcluido ? null : <div><dt>Contrato</dt><dd data-tom="ganho">{RECOMPENSA_DO_CONTRATO.moedas} moedas e {RECOMPENSA_DO_CONTRATO.xp} XP</dd></div>}
    </dl>
  )
}
