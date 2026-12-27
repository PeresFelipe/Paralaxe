/** @file Rosto de um morador da cidade, igual nas histórias, nos pedidos e nas amizades. */
import { MORADORES_DOS_PEDIDOS } from '@paralaxe/conteudo'
import type { ModoDoPedido } from '@paralaxe/dominio'
import estilos from './RetratoDoMorador.module.css'

/** O nome sempre aparece ao lado, então a imagem é decorativa. */
export default function RetratoDoMorador({ modo, grande = false, className = '' }: { modo: ModoDoPedido | 'mira'; grande?: boolean; className?: string | undefined }) {
  return <img className={`${estilos.retrato} ${className}`} data-grande={grande || undefined} src={`/arte/moradores/${modo === 'mira' ? modo : MORADORES_DOS_PEDIDOS[modo].retrato}.png`} width={24} height={24} alt="" />
}
