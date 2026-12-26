/** @file Moldura com o desenho de uma conquista; `feita` acende o que antes estava apagado. */
import MiniaturaDaCriatura from '@/funcionalidades/aventura/caminhos/MiniaturaDaCriatura'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { desenhoPorConquista } from './iconesDasConquistas'
import estilos from './conquistas.module.css'

export default function DesenhoDaConquista({ id, feita }: { id: string; feita: boolean }) {
  const desenho = desenhoPorConquista[id]
  return (
    <span className={estilos.moldura} data-feita={feita} aria-hidden="true">
      {typeof desenho === 'object' ? <MiniaturaDaCriatura idDoInimigo={desenho.criatura} /> : <IconeDoJogo icone={desenho} tamanho={32} />}
    </span>
  )
}
