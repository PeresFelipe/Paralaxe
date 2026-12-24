/** @file A imagem de cada assunto do tutorial, feita com as mesmas artes que a pessoa vai encontrar na tela indicada. */
import ArteDoOficio from '@/features/atividades/CenaDoOficio/ArteDoOficio'
import CenaEmPixel from '@/vida/CenaEmPixel'
import estilos from './CenaDoGuia.module.css'

export type AssuntoDoGuia = 'minerar' | 'lapidar' | 'cartas' | 'lutar' | 'masmorra' | 'taverna'

function Arte({ assunto }: { assunto: AssuntoDoGuia }) {
  if (assunto === 'minerar') return <ArteDoOficio profissao="mineracao" emMovimento />
  if (assunto === 'lapidar') return <ArteDoOficio profissao="metalurgia" emMovimento />
  if (assunto === 'cartas') return <img className={estilos.pacote} src="/arte/cartas/pacote-oficios.svg" alt="" />
  return <CenaEmPixel cena={assunto === 'lutar' ? 'estrada' : assunto === 'masmorra' ? 'dun-liath' : 'taverna'} />
}

export default function CenaDoGuia({ assunto }: { assunto: AssuntoDoGuia }) {
  return <span className={estilos.cena} aria-hidden="true"><Arte key={assunto} assunto={assunto} /></span>
}
