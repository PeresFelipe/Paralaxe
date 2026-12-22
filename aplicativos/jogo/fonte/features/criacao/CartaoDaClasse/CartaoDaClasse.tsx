import type { DefinicaoDeClasseDoPersonagem, IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { Button } from '@/components/ui'
import { FOLHAS_DE_ANIMACAO_DAS_CLASSES, GIFS_DAS_CLASSES } from '@/vida/artesDasClasses'
import estilos from './CartaoDaClasse.module.css'
export default function CartaoDaClasse({ definicao, selecionada, aoSelecionar }: {
  definicao: DefinicaoDeClasseDoPersonagem
  selecionada: boolean
  aoSelecionar: (id: IdDaClasseDoPersonagem) => void
}) {
  const gif = GIFS_DAS_CLASSES[definicao.id]
  const folha = FOLHAS_DE_ANIMACAO_DAS_CLASSES[definicao.id]
  return <Button variant="creation" data-with-art={gif || folha ? 'true' : 'false'}
    aria-pressed={selecionada} onClick={() => aoSelecionar(definicao.id)}>
    {folha ? <span className={estilos.sprite} data-classe={definicao.id} aria-hidden="true"
      style={{ backgroundImage: `url("${folha}")` }} /> : gif ?
      <img className={estilos.gif} src={gif} alt="" width={80} height={80} /> : null}
    <span className={estilos.texto}><strong>{definicao.nome}</strong><span>{definicao.resumo}</span></span>
  </Button>
}
