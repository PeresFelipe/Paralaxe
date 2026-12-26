/** @file Botão de uma classe na criação do personagem, com o herói animado. */
import type { DefinicaoDeClasseDoPersonagem, IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { Button } from '@/compartilhado/componentes/interface'
import ArteDaClasse from './ArteDaClasse'
import estilos from './CartaoDaClasse.module.css'
export default function CartaoDaClasse({ definicao, selecionada, aoSelecionar }: {
  definicao: DefinicaoDeClasseDoPersonagem
  selecionada: boolean
  aoSelecionar: (id: IdDaClasseDoPersonagem) => void
}) {
  return <Button variant="creation" data-with-art="true"
    aria-pressed={selecionada} onClick={() => aoSelecionar(definicao.id)}>
    <ArteDaClasse classe={definicao.id} />
    <span className={estilos.texto}><strong>{definicao.nome}</strong><span>{definicao.resumo}</span></span>
  </Button>
}
