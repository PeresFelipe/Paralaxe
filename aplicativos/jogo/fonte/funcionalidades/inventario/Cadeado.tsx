/** @file Cadeado em pixel de 8×8 que marca o item protegido contra venda. O texto acessível fica em quem o usa. */
export default function Cadeado() {
  return (
    <svg width="12" height="12" viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" role="img" aria-label="travado">
      <path fillRule="evenodd" d="M2 0h4v1H2zM1 1h1v3H1zM6 1h1v3H6zM0 4h8v4H0zM3 5h2v2H3z" />
    </svg>
  )
}
