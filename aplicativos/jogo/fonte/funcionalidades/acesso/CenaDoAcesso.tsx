/** @file Cidade Livre atrás do acesso: o mesmo mapa vivo do jogo, inteiro e sem obras pendentes. */
import CenarioDoMapa from '@/funcionalidades/cidade/mapa/CenarioDoMapa'
import estilos from './CenaDoAcesso.module.css'

export default function CenaDoAcesso() {
  return (
    <div className={estilos.cena} aria-hidden="true">
      <svg className={estilos.palco} viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" focusable="false">
        <CenarioDoMapa partida={null} selecionado={null} />
      </svg>
      <div className={estilos.sombra} />
    </div>
  )
}
