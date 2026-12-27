/** @file Mostra, depois de uma luta perdida, o que pesou e o que tentar na próxima. */
import { ProgressBar } from '@/compartilhado/componentes/interface'
import type { DiarioDaDerrota } from './diarioDaDerrota'
import estilos from './ResumoDaDerrota.module.css'

const CAUSAS_VISIVEIS = 3

export default function ResumoDaDerrota({ diario: { inimigo, vidaQueFaltava, danoRecebido, causas, conselhos } }: { diario: DiarioDaDerrota }) {
  return (
    <section className={estilos.raiz} aria-label="O que aconteceu na luta">
      <p>{inimigo} ainda tinha <strong>{vidaQueFaltava} de Vida</strong>.</p>
      {causas.length ? <>
        <h4>O que mais feriu você</h4>
        <ul className={estilos.causas}>
          {causas.slice(0, CAUSAS_VISIVEIS).map(({ nome, dano }) => (
            <li key={nome}>
              <span>{nome}</span><span>{dano} de dano</span>
              <ProgressBar data-tom="perigo" label={`${nome}: ${dano} de ${danoRecebido} de dano`} value={dano} max={danoRecebido} />
            </li>
          ))}
        </ul>
      </> : null}
      <h4>Para a próxima</h4>
      <ul className={estilos.conselhos}>{conselhos.map(conselho => <li key={conselho}>{conselho}</li>)}</ul>
    </section>
  )
}
