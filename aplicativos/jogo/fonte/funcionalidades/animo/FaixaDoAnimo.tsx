/** @file Quanto Ânimo há e o que ele faz. Com zero, ensina como juntar; nunca fala em perda. */
import { ANIMO_MAXIMO, obterAnimo, type PartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { descreverSaquesEmDobro, obterMinutosParaAnimo } from './animo'
import estilos from './FaixaDoAnimo.module.css'

export default function FaixaDoAnimo({ partida, dentro = false }: { partida: PartidaLocal; /** Dentro de outro cartão, sem moldura própria. */ dentro?: boolean }) {
  const { pontos } = obterAnimo(partida)
  return (
    <div className={estilos.faixa} data-dentro={dentro}>
      <IconeDoJogo icone="animo" tamanho={32} />
      <div>
        <p className={estilos.linha}>
          <strong>Ânimo</strong>
          <span className={estilos.pontos} role="img" aria-label={`${pontos} de ${ANIMO_MAXIMO}`}>
            {Array.from({ length: ANIMO_MAXIMO }, (_, posicao) => <i key={posicao} data-cheio={posicao < pontos} />)}
          </span>
        </p>
        <p className="atenuado">{pontos > 0 ? descreverSaquesEmDobro(pontos) : `Trabalhe mais ${obterMinutosParaAnimo(partida)} min e um saque vem em dobro.`}</p>
      </div>
    </div>
  )
}
