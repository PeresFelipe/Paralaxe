/** @file Caminhos em sequência, cada um com a sua cena. Tocar na faixa leva direto ao lugar; não há viagem. */
import { CAMINHOS, obterDefinicaoDeInimigo } from '@paralaxe/conteudo'
import { caminhoEstaAberto, contarVitorias, type PartidaLocal } from '@paralaxe/dominio'
import { Button } from '@/compartilhado/componentes/interface'
import CamadaDoClima from '@/funcionalidades/clima/CamadaDoClima'
import { useClima } from '@/funcionalidades/clima/useClima'
import { obterCaminhoAtual } from './escolhas'
import { ficaAoArLivre, obterCenario } from './lugares'
import MiniaturaDaCriatura from './MiniaturaDaCriatura'
import estilos from './caminhos.module.css'

export default function MapaDosCaminhos({ partida, aoAbrir }: { partida: PartidaLocal; aoAbrir: (idDoCaminho: string) => void }) {
  const atual = obterCaminhoAtual(partida)
  const clima = useClima()
  // Dos caminhos fechados, só o próximo aparece.
  const proximo = CAMINHOS.find(caminho => !caminhoEstaAberto(partida, caminho))
  return (
    <ol className={estilos.mapa} aria-label="Caminhos">
      {CAMINHOS.filter(caminho => caminho === proximo || caminhoEstaAberto(partida, caminho)).map(caminho => {
        const aberto = caminhoEstaAberto(partida, caminho)
        const vencidas = caminho.idsDosInimigos.filter(id => contarVitorias(partida, id) > 0).length
        const total = caminho.idsDosInimigos.length
        const chave = caminho.idDoInimigoQueAbre ? obterDefinicaoDeInimigo(caminho.idDoInimigoQueAbre)?.nome : null
        return (
          <li key={caminho.id} data-aberto={aberto} data-atual={atual?.id === caminho.id}>
            <Button variant="location" className={estilos.faixa} disabled={!aberto} onClick={() => aoAbrir(caminho.id)}>
              <span className={estilos.paisagem} style={{ backgroundImage: `url("${obterCenario(caminho.id).fundo}")` }}>
                {caminho.idsDosInimigos.map(id => <MiniaturaDaCriatura key={id} idDoInimigo={id} oculta={!aberto} />)}
                {aberto && ficaAoArLivre(caminho.id) ? <CamadaDoClima clima={clima} /> : null}
              </span>
              <span className={estilos.legenda}>
                <strong>{caminho.nome}</strong>
                <small>{aberto ? caminho.descricao : `Para abrir, vença: ${chave}.`}</small>
                <span className={estilos.dados}>
                  <span>Nível {caminho.nivelSugerido}</span>
                  <span data-tom={vencidas === total ? 'ganho' : undefined}>{vencidas} de {total} criaturas vencidas</span>
                </span>
              </span>
            </Button>
          </li>
        )
      })}
    </ol>
  )
}
