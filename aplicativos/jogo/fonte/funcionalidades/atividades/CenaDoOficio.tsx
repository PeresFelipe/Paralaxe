/** @file Cena compartilhada dos ofícios: quadro uniforme e versão imóvel para movimento reduzido. */
import type { IdDaProfissao } from '@paralaxe/dominio'
import ArteDoOficio from './ArteDoOficio'
import estilos from './CenaDoOficio.module.css'

type Propriedades = { profissao: IdDaProfissao; legenda: string; emAtividade?: boolean }
export function CenaDoOficio({ profissao, legenda, emAtividade = false }: Propriedades) {
  return (
    <figure className={estilos.moldura}>
      <div className={estilos.palco} aria-hidden="true">
        <ArteDoOficio profissao={profissao} emMovimento={emAtividade} />
      </div>
      <figcaption className={estilos.legenda}>{legenda}</figcaption>
    </figure>
  )
}

