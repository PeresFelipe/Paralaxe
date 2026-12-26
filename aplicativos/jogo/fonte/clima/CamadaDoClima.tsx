/** @file Chuva, neblina, vento ou sol por cima de uma cena. É decorativa: o texto do clima fica fora dela. */
import type { IdDoClima } from '@paralaxe/dominio'
import estilos from './clima.module.css'

export default function CamadaDoClima({ clima }: { clima: IdDoClima }) {
  return (
    <span className={estilos.camada} data-clima={clima} aria-hidden="true">
      <span className={estilos.desenho} style={{ backgroundImage: `url("/arte/clima/${clima}.png")` }} />
    </span>
  )
}
