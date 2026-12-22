/**
 * @file Brasão do Paralaxe: escudo da Cidade Livre atravessado por uma espada.
 * As duas silhuetas deslocadas (jade e âmbar) representam a paralaxe que dá nome ao jogo
 * e se afastam conforme o ponteiro. Desenho autoral; a versão estática fica em publico/favicon.svg.
 */
import { useId } from 'react'

const ESCUDO = 'M32 6 54 13V31C54 45 45 54 32 60 19 54 10 45 10 31V13Z'

export default function BrasaoDoParalaxe({ tamanho = 48 }: { tamanho?: number }) {
  const id = useId()
  return (
    <svg className="brasao" viewBox="0 0 64 64" width={tamanho} height={tamanho} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}campo`} x2="1" y2="1"><stop stopColor="#3f7560" /><stop offset=".55" stopColor="#24493d" /><stop offset="1" stopColor="#132a25" /></linearGradient>
        <linearGradient id={`${id}ouro`} x2="1" y2="1"><stop stopColor="#ffe7ae" /><stop offset=".5" stopColor="#d8a657" /><stop offset="1" stopColor="#8b5a2b" /></linearGradient>
        <linearGradient id={`${id}aco`} x2="1"><stop stopColor="#f7fbf6" /><stop offset=".5" stopColor="#dbe5e1" /><stop offset=".5" stopColor="#9fb1b0" /><stop offset="1" stopColor="#74888a" /></linearGradient>
        <linearGradient id={`${id}luz`}><stop stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}corte`}><path d={ESCUDO} /></clipPath>
      </defs>
      <path className="brasao-eco vida-profundidade" data-profundidade="-.35" d={ESCUDO} fill="none" stroke="#7fd8b6" strokeWidth="2" />
      <path className="brasao-eco brasao-eco--ambar vida-profundidade" data-profundidade=".35" d={ESCUDO} fill="none" stroke="#ff9d4a" strokeWidth="2" />
      <path d={ESCUDO} fill={`url(#${id}campo)`} stroke={`url(#${id}ouro)`} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M32 13 48 18V31C48 41 41 48.5 32 53 23 48.5 16 41 16 31V18Z" fill="none" stroke="#d8a657" strokeOpacity=".45" />
      <g className="brasao-espada">
        <path d="M32 1 36 7V39H28V7Z" fill={`url(#${id}aco)`} stroke="#17211f" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M21 38.5Q32 42 43 38.5V43Q32 46 21 43Z" fill={`url(#${id}ouro)`} stroke="#17211f" strokeWidth="1.2" />
        <path d="M30 44H34V53H30Z" fill="#6d3c2c" stroke="#17211f" strokeWidth="1" />
        <circle cx="32" cy="55.5" r="3.4" fill={`url(#${id}ouro)`} stroke="#17211f" strokeWidth="1.2" />
      </g>
      <g clipPath={`url(#${id}corte)`}><rect className="brasao-luz" x="-26" y="-6" width="18" height="80" fill={`url(#${id}luz)`} /></g>
      <path className="brasao-estrela" d="M32 0 33.2 5.8 39 7 33.2 8.2 32 14 30.8 8.2 25 7 30.8 5.8Z" fill="#fffbe6" />
    </svg>
  )
}
