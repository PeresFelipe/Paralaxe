/**
 * Cidade Livre atrás do acesso. O palco mantém a proporção da ilustração em qualquer janela,
 * então cada chama fica sobre o fogo desenhado naquele ponto. Posições em porcentagem da arte.
 */
import AtmosferaDaCena from '@/vida/AtmosferaDaCena'
import estilos from './CenaDoAcesso.module.css'

const FOGOS = [
  { nome: 'forja', x: 17.1, y: 49, tamanho: 17 },
  { nome: 'taverna', x: 28.1, y: 28.3, tamanho: 9 },
  { nome: 'janelas-da-taverna', x: 21.8, y: 30.5, tamanho: 8 },
  { nome: 'portao-esquerdo', x: 48, y: 22.4, tamanho: 6 },
  { nome: 'portao-direito', x: 54.8, y: 22.4, tamanho: 6 },
  { nome: 'quartel', x: 28.9, y: 76.4, tamanho: 6 },
  { nome: 'altar', x: 80.4, y: 77, tamanho: 11 },
  { nome: 'igreja', x: 85, y: 26.6, tamanho: 7 },
] as const
const CHAMINES = [{ nome: 'forja', x: 10, y: 33 }, { nome: 'taverna', x: 26.6, y: 9 }] as const

export default function CenaDoAcesso() {
  return (
    <div className={estilos.cena} aria-hidden="true">
      <div className={`${estilos.palco} vida-profundidade`} data-profundidade="1.6">
        {FOGOS.map((fogo, i) => (
          <span key={fogo.nome} className={estilos.fogo}
            style={{ left: `${fogo.x}%`, top: `${fogo.y}%`, width: `${fogo.tamanho}%`, animationDelay: `${i * -0.7}s`, animationDuration: `${3.1 + (i % 3) * 0.8}s` }} />
        ))}
        {CHAMINES.map(chamine => (
          <span key={chamine.nome} className={estilos.fumaca} style={{ left: `${chamine.x}%`, top: `${chamine.y}%` }}><i /><i /><i /></span>
        ))}
      </div>
      <AtmosferaDaCena />
      <div className={estilos.sombra} />
    </div>
  )
}
