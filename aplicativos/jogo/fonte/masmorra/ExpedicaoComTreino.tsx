/** @file Porta de entrada de Dún Liath: na expedição, pergunta a forma de jogar, ensina e só então mostra a sala. */
import BancadaDaMasmorra from '@/features/aventura/BancadaDaMasmorra'
import type { PropriedadesDaMasmorra } from '@/hooks/useMasmorra'
import EscolhaDaForma from './EscolhaDaForma'
import { useFormaDeJogar } from './formaDeJogar'
import TreinoDaMasmorra from './TreinoDaMasmorra'

export default function ExpedicaoComTreino(props: PropriedadesDaMasmorra) {
  const { partida } = props
  const { forma, etapa, escolher, trocar, cancelarTroca, rever, concluirTreino } = useFormaDeJogar(partida.idDaPartida)
  if (partida.masmorra.expedicaoAtiva) {
    if (etapa === 'escolha' || !forma) return <EscolhaDaForma atual={forma} aoEscolher={escolher} aoVoltar={cancelarTroca} />
    if (etapa === 'treino') return <TreinoDaMasmorra key={forma} partida={partida} forma={forma} aoTerminar={concluirTreino} aoTrocar={trocar} />
  }
  return <BancadaDaMasmorra {...props} forma={forma ?? 'botoes'} aoTrocarForma={trocar} aoReverTreino={rever} />
}
