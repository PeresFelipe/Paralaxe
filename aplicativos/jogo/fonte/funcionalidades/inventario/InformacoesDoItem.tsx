/** @file Efeito, origem e uso de um item empilhado. Linhas sem resposta não aparecem. */
import type { PartidaLocal } from '@paralaxe/dominio'
import { descreverEfeito, obterOrigens, obterUsos } from './informacoesDosItens'
import estilos from './InformacoesDoItem.module.css'

export default function InformacoesDoItem({ id, partida }: { id: string; partida: PartidaLocal }) {
  const efeito = descreverEfeito(id)
  const usos = obterUsos(id, partida)
  const linhas = [
    { rotulo: 'Na luta', texto: efeito ?? '', tom: 'ganho' as const },
    { rotulo: 'Onde conseguir', texto: obterOrigens(id).join('; ') },
    { rotulo: 'Serve para', texto: usos.join('; ') || (efeito ? '' : 'Ainda sem uso conhecido') },
  ].filter(({ texto }) => texto)
  return (
    <dl className={estilos.linhas}>
      {linhas.map(({ rotulo, texto, tom }) => <div key={rotulo}><dt>{rotulo}</dt><dd data-tom={tom}>{texto}.</dd></div>)}
    </dl>
  )
}
