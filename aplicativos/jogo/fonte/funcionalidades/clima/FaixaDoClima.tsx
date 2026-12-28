/** @file Uma linha com o clima de agora e o que ele ajuda. */
import type { IdDoClima } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { descreverEfeitoDoClima, TEXTOS_DO_CLIMA } from './textosDoClima'
import estilos from './clima.module.css'

export default function FaixaDoClima({ clima }: { clima: IdDoClima }) {
  const { nome, icone } = TEXTOS_DO_CLIMA[clima]
  return <p className={estilos.faixa}><IconeDoJogo icone={icone} tamanho={28} /><span><strong>{nome}.</strong> {descreverEfeitoDoClima(clima)}</span></p>
}
