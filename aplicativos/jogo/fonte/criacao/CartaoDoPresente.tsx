/** @file Um presente inicial, com o desenho do que entra na bolsa. */
import type { DefinicaoDePresente, IdDoPresente } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/components/jogo'
import { Button } from '@/components/ui'
import type { NomeDoIconeDoJogo } from '@/iconesDosRecursos'
import estilos from './CartaoDoPresente.module.css'

const ICONES: Record<IdDoPresente, NomeDoIconeDoJogo | null> = {
  'enferrujada-chave': 'chave',
  'moeda-bolsaDeMoedas': 'coroa-moeda',
  'carmesim-frasco': 'frasco-vermelho',
  'viajante-anel': 'anel',
  'semNome-pedra': 'pedraRunica',
  'sobrevivencia-estojo': 'mochila',
  nenhum: null,
}

export default function CartaoDoPresente({ definicao, selecionado, aoSelecionar }: {
  definicao: DefinicaoDePresente
  selecionado: boolean
  aoSelecionar: (id: IdDoPresente) => void
}) {
  const icone = ICONES[definicao.id]
  return (
    <Button variant="creation" aria-pressed={selecionado} onClick={() => aoSelecionar(definicao.id)}>
      <span className={estilos.opcao}>
        <span className={estilos.icone}>{icone ? <IconeDoJogo icone={icone} tamanho={48} /> : null}</span>
        <strong>{definicao.nome}</strong>
        <span className={estilos.resumo}>{definicao.resumo}</span>
      </span>
    </Button>
  )
}
