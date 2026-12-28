/** @file O que cada dificuldade paga: chance de peças melhores e o prêmio único da primeira vitória. */
import { obterDefinicaoDeEquipamento, obterDefinicaoDeHabilidadeDeCombate, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { CHANCES_POR_DIFICULDADE, obterDificuldadesVencidas, RECOMPENSA_DO_CONTRATO, type DefinicaoDeReceitaDeFabricacao, type LugarDaMasmorra, type DificuldadeDaMasmorra, type PartidaLocal } from '@paralaxe/dominio'
import { NIVEL_SUGERIDO } from '@/funcionalidades/guia/proximoPasso'
import { rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo'
import estilos from './PremiosDaDificuldade.module.css'

const RECEITAS: readonly DefinicaoDeReceitaDeFabricacao[] = RECEITAS_INICIAIS_DE_FABRICACAO

function obterPremioDaPrimeiraVitoria(lugar: LugarDaMasmorra, dificuldade: DificuldadeDaMasmorra): string {
  const receita = RECEITAS.find(candidata => candidata.dificuldadeRequerida === dificuldade && (candidata.lugarRequerido ?? 'dun-liath') === lugar.id)
  if (receita) return `receita ${receita.nome}`
  const premio = lugar.premios[dificuldade]
  if (premio) return obterDefinicaoDeEquipamento(premio.idDaDefinicao)?.nome ?? rotulosDosItens[premio.idDaDefinicao] ?? premio.idDaDefinicao
  return `técnica ${obterDefinicaoDeHabilidadeDeCombate('habilidade.instintiva-guarda')?.nome}`
}
const porcentagem = (fracao: number) => `${Math.round(fracao * 100)}%`

export default function PremiosDaDificuldade({ lugar, partida, dificuldade }: { lugar: LugarDaMasmorra; partida: PartidaLocal; dificuldade: DificuldadeDaMasmorra }) {
  const { raro, epico, lendario } = CHANCES_POR_DIFICULDADE[dificuldade]
  const { masmorra, personagem: { nivel } } = partida
  const vencida = obterDificuldadesVencidas(masmorra, lugar.id).includes(dificuldade)
  const chances = [
    { nome: 'raro', chance: raro, tom: 'raro' as const }, { nome: 'épico', chance: epico, tom: 'epico' as const }, { nome: 'lendário', chance: lendario, tom: 'lendario' as const },
  ].filter(({ chance }) => chance > 0)
  const sugerido = NIVEL_SUGERIDO[lugar.id][dificuldade]
  return (
    <dl className={estilos.premios}>
      {sugerido > 1 ? <div><dt>Nível sugerido</dt><dd data-tom={nivel < sugerido ? 'atencao' : undefined}>{sugerido}{nivel < sugerido ? ` · você está no ${nivel}` : ''}</dd></div> : null}
      <div><dt>Peças melhores</dt><dd>{chances.length
        ? chances.map(({ nome, chance, tom }, indice) => <span key={nome}>{indice ? ' · ' : ''}<span data-tom={tom}>{nome}</span> {porcentagem(chance)}</span>)
        : 'sem chance extra'}</dd></div>
      <div><dt>Primeira vitória</dt><dd data-tom={vencida ? undefined : 'ganho'}>{obterPremioDaPrimeiraVitoria(lugar, dificuldade)}{vencida ? ' · já recebido' : ''}</dd></div>
      {masmorra.contratoConcluido || lugar.id !== 'dun-liath' ? null : <div><dt>Contrato</dt><dd data-tom="ganho">{RECOMPENSA_DO_CONTRATO.moedas} moedas e {RECOMPENSA_DO_CONTRATO.xp} XP</dd></div>}
    </dl>
  )
}
