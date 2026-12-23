/** @file Resumo do jogo em quatro frases, consultável a qualquer momento em Configurações. */
import { IconeDoJogo } from '@/components/jogo'
import PainelRapido from '@/features/navegacao/PainelRapido'
import type { NomeDoIconeDoJogo } from '@/iconesDosRecursos'
import estilos from './GuiaDoJogador.module.css'

const LICOES: readonly { icone: NomeDoIconeDoJogo; titulo: string; texto: string }[] = [
  { icone: 'picareta', titulo: 'Trabalhe', texto: 'Em Atividades, escolha um ofício. Ele rende materiais sozinho, mesmo com o jogo fechado.' },
  { icone: 'ferreiro', titulo: 'Produza', texto: 'Use os materiais em Metalurgia, Forja e Culinária para criar equipamentos e comida.' },
  { icone: 'livro-abrir', titulo: 'Equipe cartas', texto: 'Abra pacotes em Cartas. Cada ofício aceita uma carta, que o deixa mais rápido ou com mais experiência.' },
  { icone: 'espada-longa', titulo: 'Lute', texto: 'Em Aventura, comece pela Estrada Baixa. Durante a luta, o trabalho fica em pausa.' },
  { icone: 'torre', titulo: 'Reconstrua', texto: 'Na Cidade, entregue materiais e moedas para restaurar a vila.' },
]

export default function ComoJogar({ aoFechar }: { aoFechar: () => void }) {
  return (
    <PainelRapido rotulo="Como jogar" aoFechar={aoFechar}>
      <ol className={estilos.licoes}>
        {LICOES.map(licao => (
          <li key={licao.titulo}>
            <span className={estilos.icone} aria-hidden="true"><IconeDoJogo icone={licao.icone} tamanho={36} /></span>
            <div><h3>{licao.titulo}</h3><p>{licao.texto}</p></div>
          </li>
        ))}
      </ol>
    </PainelRapido>
  )
}
