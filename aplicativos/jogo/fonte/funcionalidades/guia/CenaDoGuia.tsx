/** @file A imagem de cada assunto do tutorial, feita com as mesmas artes que a pessoa vai encontrar na tela indicada. */
import type { IdDaProfissao } from '@paralaxe/dominio'
import ArteDoOficio from '@/funcionalidades/atividades/ArteDoOficio'
import CenaEmPixel, { type NomeDaCena } from '@/compartilhado/animacao/CenaEmPixel'
import estilos from './CenaDoGuia.module.css'

export type AssuntoDoGuia = 'minerar' | 'lapidar' | 'cartas' | 'lutar' | 'masmorra' | 'taverna' | 'mercado' | 'obras' | IdDaProfissao

const cenas: Partial<Record<AssuntoDoGuia, NomeDaCena>> = { lutar: 'estrada', masmorra: 'dun-liath', mercado: 'mercado', obras: 'ferreiro', taverna: 'taverna' }

function Arte({ assunto }: { assunto: AssuntoDoGuia }) {
  if (assunto === 'minerar') return <ArteDoOficio profissao="mineracao" emMovimento />
  if (assunto === 'lapidar') return <ArteDoOficio profissao="metalurgia" emMovimento />
  if (assunto === 'cartas') return <img className={estilos.pacote} src="/arte/cartas/pacote-oficios.svg" alt="" />
  const cena = cenas[assunto]
  return cena ? <CenaEmPixel cena={cena} /> : <ArteDoOficio profissao={assunto as IdDaProfissao} emMovimento />
}

export default function CenaDoGuia({ assunto }: { assunto: AssuntoDoGuia }) {
  return <span className={estilos.cena} aria-hidden="true"><Arte key={assunto} assunto={assunto} /></span>
}
