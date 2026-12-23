import { DESAFIOS } from '@paralaxe/conteudo'
import type { PartidaLocal } from '@paralaxe/dominio'
import { Card, ProgressBar } from '@/components/ui'
import estilos from '../../../apresentacao/PainelDeDesafios.module.css'

export default function PainelDeDesafios({ partida }: { partida: PartidaLocal }) {
  const concluidos = new Set(partida.desafios.idsConcluidos)
  return <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
    <div className="telaDoJogo-tituloDaSecao"><h1 className="destaque-titulo">Desafios</h1></div>
    <Card className={estilos.resumo}>
      <strong>{concluidos.size} de {DESAFIOS.length} concluídos</strong>
      <p className="atenuado">Cada desafio paga moedas uma vez, e alguns liberam obras na Cidade.</p>
      <ProgressBar max={DESAFIOS.length || 1} value={concluidos.size} label="Desafios concluídos" />
    </Card>
    <div className={estilos.grade}>{DESAFIOS.map((desafio) => {
      const progresso = Math.min(desafio.alvo, desafio.progresso(partida))
      const concluido = concluidos.has(desafio.id)
      return <Card key={desafio.id} className={`${estilos.desafio} ${concluido ? estilos.concluido : estilos.emAndamento}`} data-concluido={concluido}>
        <div className={estilos.cabecalhoDesafio}>
          <h2>{desafio.nome}</h2>
          <strong data-tom={concluido ? 'ganho' : undefined}>{concluido ? '✓ Feito' : desafio.alvo > 1 ? `${progresso} / ${desafio.alvo}` : 'A fazer'}</strong>
        </div>
        <p className="atenuado">{desafio.descricao}</p>
        <p className="atenuado">{concluido ? `Você recebeu ${desafio.moedas} moedas` : `Prêmio: ${desafio.moedas} moedas`}</p>
        {concluido || desafio.alvo === 1 ? null : <ProgressBar max={desafio.alvo} value={progresso} label={`Progresso: ${desafio.nome}`} />}
      </Card>
    })}</div>
  </section>
}
