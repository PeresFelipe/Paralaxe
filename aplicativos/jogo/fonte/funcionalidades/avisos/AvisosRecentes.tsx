/** @file Lista do que o jogo avisou nesta visita, para quem não leu a tempo. */
import JanelaDeLeitura from '@/compartilhado/componentes/JanelaDeLeitura/JanelaDeLeitura'
import type { AvisoRecente } from './historicoDeAvisos'
import estilos from './AvisosRecentes.module.css'

const ROTULOS = { erro: 'Não deu certo', conquista: 'Novidade', informacao: null } as const

export function ListaDeAvisos({ avisos }: { avisos: readonly AvisoRecente[] }) {
  if (!avisos.length) return <p className={estilos.vazio}>Nenhum aviso desde que você abriu este personagem.</p>
  return (
    <ul className={estilos.lista}>
      {avisos.map(({ numero, texto, tipo, quando }) => (
        <li key={numero}>
          <p>{ROTULOS[tipo] ? <strong data-tom={tipo === 'erro' ? 'perigo' : 'ganho'}>{ROTULOS[tipo]}: </strong> : null}{texto}</p>
          <time dateTime={new Date(quando).toISOString()}>{new Date(quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time>
        </li>
      ))}
    </ul>
  )
}

export default function AvisosRecentes({ avisos, aoFechar }: { avisos: readonly AvisoRecente[]; aoFechar: () => void }) {
  return <JanelaDeLeitura titulo="Avisos recentes" aoFechar={aoFechar}><ListaDeAvisos avisos={avisos} /></JanelaDeLeitura>
}
