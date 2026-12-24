/**
 * @file Símbolo do Paralaxe: um portal gótico partido, com cada metade vista de um lado.
 * As metades se afastam de leve conforme o ponteiro; a estrela é o ponto que não muda de lugar.
 * Os contornos vêm de documentacao/identidade; a versão estática fica em publico/favicon.svg.
 */
import { useId } from 'react'

const METADES = [
  { lado: 'fria', profundidade: '-.25', cores: ['#dff6ea', '#5f9d8c', '#143834'], face: '#74ad9c',
    contorno: 'M30.5 7.7L28.5 9.5L25.8 12.1L23.2 14.9L22 16.4L19.8 19.5L18.8 21.1L17.8 22.7L17 24.4L16.3 26.2L15.7 28L15.2 29.8L14.8 31.7L14.6 33.6L14.5 35.6L14.5 53.7L11.1 53.7L11.1 59.1L26.1 59.1L26.1 53.7L22.7 53.7L22.7 35.6L22.8 32L23.3 29.2L23.6 28L24.4 26.1L24.9 25.3L26 24L27.2 23L29.8 21L31 19.9L31 19.2L33.1 15.1L28.8 11.2Z',
    miolo: 'M27.8 12.8L24.7 16.1L21.3 20.5L19.5 23.6L18.7 25.2L17.5 28.5L16.7 32L16.5 33.8L16.4 55.6L13 55.6L13 57.2L24.2 57.2L24.2 55.6L20.8 55.6L20.8 35.6L20.9 31.8L21.4 28.8L21.8 27.4L22.7 25.2L23.4 24.2L24.7 22.7L29.1 19L29.1 18.8L30.8 15.5Z' },
  { lado: 'dourada', profundidade: '.25', cores: ['#ffefc2', '#c98f3c', '#5a2e10'], face: '#dba650',
    contorno: 'M49.4 30.9L49.2 29L48.8 27.1L48.3 25.3L47.7 23.5L47 21.7L46.2 20L45.2 18.4L43.1 15.2L42 13.7L39.5 10.8L36.8 8.1L32.9 4.5L30.9 8.4L35.2 12.3L33 16.6L33 17.2L34.2 18.3L37.4 20.8L38.5 21.9L39.1 22.6L40 24.3L40.4 25.3L41 27.8L41.2 29.3L41.3 32.9L41.3 51L37.9 51L37.9 56.4L52.9 56.4L52.9 51L49.5 51L49.5 32.9Z',
    miolo: 'M35.1 16.6L38.7 19.3L40 20.7L40.7 21.6L41.7 23.5L42.2 24.7L42.8 27.4L43.1 29.1L43.2 32.9L43.2 52.9L39.8 52.9L39.8 54.5L51 54.5L51 52.9L47.6 52.9L47.5 31.1L47 27.5L45.9 24.1L44.5 20.9L43.6 19.3L41.6 16.3L38.1 12.1L35.5 9.4L33.4 7.6L33.2 7.9L37.5 11.9Z' },
] as const

export default function BrasaoDoParalaxe({ tamanho = 48 }: { tamanho?: number }) {
  const id = useId()
  return (
    <svg className="brasao" viewBox="0 0 64 64" width={tamanho} height={tamanho} aria-hidden="true" focusable="false">
      <defs>
        {METADES.map(({ lado, cores }) => (
          <linearGradient key={lado} id={id + lado} x2=".6" y2="1"><stop stopColor={cores[0]} /><stop offset=".5" stopColor={cores[1]} /><stop offset="1" stopColor={cores[2]} /></linearGradient>
        ))}
      </defs>
      {METADES.map(({ lado, profundidade, face, contorno, miolo }) => (
        <g key={lado} className={`brasao-metade brasao-metade--${lado} vida-profundidade`} data-profundidade={profundidade}>
          <path d={contorno} fill={`url(#${id}${lado})`} stroke="#0a1512" strokeWidth="2" strokeLinejoin="round" paintOrder="stroke" />
          <path d={miolo} fill={face} />
        </g>
      ))}
      <path className="brasao-estrela" d="M32 21.8L34.2 34.6L47 36.8L34.2 39L32 51.8L29.8 39L17 36.8L29.8 34.6Z" fill="#fffdf0" />
    </svg>
  )
}
