/** Névoa e lanternas sobre uma ilustração. O elemento pai precisa ter posição relativa e recortar a sobra. */
export default function AtmosferaDaCena({ lanternas = false }: { lanternas?: boolean }) {
  return (
    <div className="vida-atmosfera" aria-hidden="true">
      <span className="vida-nevoa" />
      <span className="vida-nevoa vida-nevoa--perto" />
      {lanternas ? <span className="vida-lanternas" /> : null}
    </div>
  )
}
