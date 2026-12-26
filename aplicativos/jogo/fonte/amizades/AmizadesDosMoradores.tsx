/** @file Os sete moradores, o quanto cada um conhece o herói e o próximo presente. */
import { NIVEL_MAXIMO_DA_AMIZADE, type PartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/components/jogo'
import { Card, ProgressBar } from '@/components/ui'
import { descreverPresente, listarAmizades } from './amizades'
import estilos from './amizades.module.css'

/** Um coração por nível alcançado. */
export function Coracoes({ nivel }: { nivel: number }) {
  return (
    <span className={estilos.coracoes} role="img" aria-label={`Amizade ${nivel} de ${NIVEL_MAXIMO_DA_AMIZADE}`}>
      {Array.from({ length: NIVEL_MAXIMO_DA_AMIZADE }, (_, indice) => <img key={indice} src="/arte/icones/shikashi/coracao.png" alt="" data-cheio={indice < nivel} />)}
    </span>
  )
}

export default function AmizadesDosMoradores({ partida }: { partida: PartidaLocal }) {
  return (
    <section className={estilos.raiz} aria-labelledby="titulo-amizades">
      <div>
        <h2 id="titulo-amizades">Amizades</h2>
        <p className="atenuado">Cada pedido entregue vale 1 ponto com quem pediu. Cada capítulo de história vale 2.</p>
      </div>
      <ul className={estilos.lista}>
        {listarAmizades(partida).map(({ modo, nome, figura, pontos, nivel, atual, proximo }) => (
          <li key={modo}><Card appearance="soft" className={estilos.morador}>
            <img className={estilos.figura} src={`/arte/mapa-da-cidade/${figura}.png`} alt="" />
            <div>
              <p className={estilos.nome}><strong>{nome}</strong><Coracoes nivel={nivel} /></p>
              <p className={estilos.nivel}>{atual.nome}</p>
            </div>
            {proximo ? (
              <div className={estilos.progresso}>
                <ProgressBar label={`Amizade com ${nome}`} value={pontos} max={proximo.pontos} />
                <span>{pontos}/{proximo.pontos}</span>
              </div>
            ) : null}
            <p className={estilos.presente}>
              {proximo ? <><IconeDoJogo icone={proximo.pacote ? 'livro-abrir' : 'coroa-moeda'} tamanho={20} /><span>A seguir: {descreverPresente(modo, proximo)}</span></>
                : <span data-tom="ganho">Pedidos pagam {atual.pagaAMais}% a mais</span>}
            </p>
          </Card></li>
        ))}
      </ul>
    </section>
  )
}
