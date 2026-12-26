/** @file Arte animada de um ofício, com versão imóvel para movimento reduzido. Preenche o elemento pai. */
import type { IdDaProfissao } from '@paralaxe/dominio'
import { useMovimentoReduzido } from '@/compartilhado/animacao/useMovimentoReduzido'

const artes: Partial<Record<IdDaProfissao, { movimento: string; estatico: string }>> = {
  mineracao: { movimento: '/arte/atividades/mineracao-suave.gif?v=5', estatico: '/arte/atividades/mineracao-estatico.png?v=3' },
  lenhador: { movimento: '/arte/atividades/lenhador-suave.gif?v=5', estatico: '/arte/atividades/lenhador-estatico.png?v=3' },
  pesca: { movimento: '/arte/atividades/pesca-suave.gif?v=5', estatico: '/arte/atividades/pesca-estatico.png?v=3' },
  herbologia: { movimento: '/arte/atividades/herbologia-suave.gif?v=5', estatico: '/arte/atividades/herbologia-estatico.png?v=3' },
  metalurgia: { movimento: '/arte/atividades/metalurgia-suave.gif?v=5', estatico: '/arte/atividades/metalurgia-estatico.png?v=3' },
  forja: { movimento: '/arte/atividades/forja-suave.gif?v=5', estatico: '/arte/atividades/forja-estatico.png?v=3' },
  culinaria: { movimento: '/arte/atividades/culinaria-suave.gif?v=5', estatico: '/arte/atividades/culinaria-estatico.png?v=3' },
}

export default function ArteDoOficio({ profissao, emMovimento }: { profissao: IdDaProfissao; emMovimento: boolean }) {
  const arte = artes[profissao]
  const reduzido = useMovimentoReduzido()
  if (!arte) return null
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={arte.estatico} />
      <img src={emMovimento && !reduzido ? arte.movimento : arte.estatico} width={480} height={270} alt="" decoding="async" />
    </picture>
  )
}
