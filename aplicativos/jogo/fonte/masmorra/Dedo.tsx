/** @file Mão em pixel art que aponta onde tocar. Desenho próprio; a ponta do dedo fica no canto superior esquerdo. */
import estilos from './Dedo.module.css'

export default function Dedo({ x, y }: { /** Posição da ponta, em porcentagem do elemento pai. */ x: number; y: number }) {
  return (
    <span className={estilos.dedo} style={{ insetInlineStart: `${x}%`, insetBlockStart: `${y}%` }} aria-hidden="true">
      <i />
      <svg viewBox="0 0 13 16" shapeRendering="crispEdges">
        <path className={estilos.contorno} d="M1 0h2v1h1v5h2v1h2v1h2v1h2v1h1v3h-1v2h-1v1H4v-1H3v-1H2v-1H1v-1H0V8h1z" />
        <path className={estilos.pele} d="M1 1h2v6h1v2h1V7h1v2h1V8h1v2h1V9h1v1h1v3h-1v1h-1v1H5v-1H4v-1H3v-1H2v-1H1z" />
      </svg>
    </span>
  )
}
