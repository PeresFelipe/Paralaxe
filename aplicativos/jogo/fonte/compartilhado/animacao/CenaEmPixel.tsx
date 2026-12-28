/** @file Cena animada em pixel art, 1920 × 1080, que preenche o elemento pai. Gerada por ferramentas/arte/montarCenasEmPixel.py. */
import { useMovimentoReduzido } from './useMovimentoReduzido'

export type NomeDoEncontro = `encontro-${string}`
export type NomeDaCena = 'taverna' | 'mercado' | 'ferreiro' | 'relicario' | 'dun-liath' | 'cill-bhaite' | 'estrada' | 'brann'

export function obterCaminhoDaCena(cena: NomeDaCena | NomeDoEncontro, imovel: boolean) {
  return `/arte/${cena.startsWith('encontro-') ? 'masmorra' : 'cenas-em-pixel'}/${cena}.${imovel ? 'png' : 'gif'}`
}

export default function CenaEmPixel({ cena }: { cena: NomeDaCena | NomeDoEncontro }) {
  const reduzido = useMovimentoReduzido()
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={obterCaminhoDaCena(cena, true)} />
      <img className="vida-cena-em-pixel" src={obterCaminhoDaCena(cena, reduzido)} alt="" decoding="async" />
    </picture>
  )
}
