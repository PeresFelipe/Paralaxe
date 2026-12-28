/** @file Junta a sala desenhada, as barras e comandos da luta e o mapa já explorado. */
import { useMemo, type ReactNode } from 'react'
import { NOMES_DOS_TIPOS_DE_SALA } from '@paralaxe/conteudo'
import { salaPermiteBusca, type DefinicaoDeMasmorra } from '@paralaxe/dominio'
import { gerarGeometriaDaExpedicao, revelarMapa } from '@/funcionalidades/aventura/masmorra/visualizacaoDaMasmorra'
import PalcoDaMasmorra, { type PropriedadesDoPalco } from './PalcoDaMasmorra'
import estilos from './CenaDaMasmorra.module.css'

export default function CenaDaMasmorra({ mapa, barras, comandos, semMapa = false, ...palco }: PropriedadesDoPalco & {
  semMapa?: boolean
  mapa: DefinicaoDeMasmorra
  /** Conteúdo da luta: barras acima da cena e comandos logo abaixo, ao alcance do polegar. */
  barras?: ReactNode; comandos?: ReactNode
}) {
  const { expedicao, sala } = palco
  const dungeon = useMemo(() => gerarGeometriaDaExpedicao(mapa, expedicao.semente), [mapa, expedicao.semente])
  const salas = useMemo(() => revelarMapa(mapa, expedicao, dungeon), [mapa, expedicao, dungeon])
  const resolvida = expedicao.idsDasSalasResolvidas.includes(sala.id)
  const combate = Boolean(sala.idDaDefinicaoDoInimigo)
  const busca = salaPermiteBusca(sala)
  const situacao = comandos ? 'Em combate'
    : resolvida ? `Sala concluída${sala.idsDasProximasSalas.length ? palco.tocavel ? ' · toque numa porta' : ' · escolha o caminho' : ''}`
      : sala.idDoEvento || sala.id === 'sala.protetor' && !sala.desocupada ? 'Escolha o que fazer'
        : sala.tipo === 'armadilha' ? 'Atravesse no tempo certo'
          : !palco.tocavel ? combate ? 'Encontro à frente' : 'Escolha uma ação'
            : combate ? 'Encontro à frente · toque no inimigo'
              : busca ? 'Toque num objeto ou na porta' : sala.tipo === 'tesouro' || sala.tipo === 'secreta' ? 'Toque no baú'
                : sala.tipo === 'recuperacao' ? 'Toque no altar' : 'Toque na porta para abrir'
  return <section className={estilos.cena} aria-label="Cena da sala e mapa da expedição">
    <div className={estilos.legenda}><span>{palco.comMira ? 'Em dupla com Mira' : 'Expedição solo'} · {NOMES_DOS_TIPOS_DE_SALA[sala.tipo]}</span><strong role="status">{situacao}</strong></div>
    {barras}
    <PalcoDaMasmorra {...palco} />
    {comandos}
    {semMapa ? null : <details className={estilos.mapa}><summary>Mapa explorado · {expedicao.idsDasSalasVisitadas.length} {expedicao.idsDasSalasVisitadas.length === 1 ? 'sala visitada' : 'salas visitadas'}</summary>
      <svg viewBox="0 0 240 180" role="img" aria-label="Percurso revelado; círculos vazios são saídas ainda não visitadas">
        {mapa.salas.flatMap(origem => origem.idsDasProximasSalas.map(destino => {
          const a = salas.find(s => s.id === origem.id); const b = salas.find(s => s.id === destino)
          return a?.visitada && b ? <line key={`${origem.id}-${destino}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}/> : null
        }))}
        {salas.map(s => <g key={s.id}><title>{s.visitada ? mapa.salas.find(def => def.id === s.id)?.nome : 'Saída não explorada'}</title><circle cx={s.x} cy={s.y} r={s.estado === 'active' ? 4 : 2.5} className={s.visitada ? estilos.visitada : estilos.desconhecida}/></g>)}
      </svg><p>O mapa mostra o percurso conhecido.</p>
    </details>}
  </section>
}
