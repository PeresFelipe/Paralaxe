/** @file Herói animado da ficha e do combate, com a mesma arte escolhida na criação do personagem. */
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { GIFS_DAS_CLASSES, FOLHAS_DE_ANIMACAO_DAS_CLASSES } from './artesDasClasses'
import { celebrar } from './eventosDeVida'
import estilos from './RetratoVivo.module.css'

export default function RetratoVivo({ idDaClasse, compacto = false }: { idDaClasse: IdDaClasseDoPersonagem; compacto?: boolean }) {
  const gif = GIFS_DAS_CLASSES[idDaClasse]
  const folha = FOLHAS_DE_ANIMACAO_DAS_CLASSES[idDaClasse]
  if (!gif && !folha) return null
  return (
    <div className={`${estilos.palco} ${compacto ? estilos.compacto : ''}`} aria-hidden="true"
      onPointerDown={evento => celebrar(evento.currentTarget, 'magia')}>
      <span className={estilos.halo} />
      <span className={estilos.sombra} />
      <span className={estilos.heroi}>
        {folha
          ? <span className={estilos.folha} data-classe={idDaClasse} style={{ backgroundImage: `url("${folha}")` }} />
          : <img className={estilos.gif} data-classe={idDaClasse} src={gif} alt="" />}
      </span>
    </div>
  )
}
