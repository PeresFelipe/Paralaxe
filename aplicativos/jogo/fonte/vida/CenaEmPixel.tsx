/** Cena animada em pixel art, 1920 × 1080, que preenche o elemento pai. Gerada por ferramentas/montarCenasEmPixel.py. */
import { useMovimentoReduzido } from './useMovimentoReduzido'

export type NomeDaCena = 'taverna' | 'mercado' | 'ferreiro' | 'relicario' | 'dun-liath' | 'brann'

export function obterCaminhoDaCena(cena: NomeDaCena, imovel: boolean) {
  return `/arte/cenas-em-pixel/${cena}.${imovel ? 'png' : 'gif'}`
}

export default function CenaEmPixel({ cena }: { cena: NomeDaCena }) {
  const reduzido = useMovimentoReduzido()
  return (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={obterCaminhoDaCena(cena, true)} />
      <img className="vida-cena-em-pixel" src={obterCaminhoDaCena(cena, reduzido)} alt="" decoding="async" />
    </picture>
  )
}
