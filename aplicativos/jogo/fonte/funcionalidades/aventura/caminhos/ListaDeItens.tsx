/** @file Itens ganhos, com desenho, quantidade e nome. */
import type { ItemObtido } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { descreverItem } from './escolhas'
import estilos from './caminhos.module.css'

export default function ListaDeItens({ itens, rotulo }: { itens: readonly ItemObtido[]; rotulo: string }) {
  if (itens.length === 0) return null
  return <ul className={estilos.itens} aria-label={rotulo}>
    {itens.map(({ idDaDefinicao, quantidade, equipamento }) => {
      const { nome, icone } = descreverItem(idDaDefinicao, equipamento)
      return <li key={idDaDefinicao} data-raro={equipamento}><IconeDoJogo icone={icone} tamanho={32} /><span><strong data-tom="ganho">{quantidade}×</strong> {nome}</span></li>
    })}
  </ul>
}
