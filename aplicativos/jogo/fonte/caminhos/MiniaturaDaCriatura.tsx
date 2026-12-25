/** @file Retrato pequeno e animado de uma criatura, para botões e para o mapa. */
import type { CSSProperties } from 'react'
import { obterDesenhoDaCriatura } from './criaturas'
import estilos from './caminhos.module.css'

const QUADROS = 16
const QUADROS_DO_LOBO = 9

/** `oculta` mostra só a silhueta de quem ainda não foi encontrado. */
export default function MiniaturaDaCriatura({ idDoInimigo, oculta = false }: { idDoInimigo: string; oculta?: boolean }) {
  const { arquivo, largura, altura, parado, olhaPara } = obterDesenhoDaCriatura(idDoInimigo)
  const animada = parado.length === 4
  const quadros = animada ? QUADROS : QUADROS_DO_LOBO
  const posicao = (quadro: number) => `${quadro / (quadros - 1) * 100}%`
  const estilo = {
    aspectRatio: `${largura} / ${altura}`, backgroundImage: `url("${arquivo}")`, backgroundSize: `${quadros * 100}% 100%`,
    backgroundPositionX: posicao(parado[0]!), '--caminho-fim-da-tira': posicao(4),
  } as CSSProperties
  return <span aria-hidden="true" className={estilos.miniatura} data-animada={animada} data-oculta={oculta} data-espelhada={olhaPara === 'esquerda'} style={estilo} />
}
