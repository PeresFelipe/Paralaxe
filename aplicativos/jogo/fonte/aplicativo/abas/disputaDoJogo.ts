/**
 * @file Garante que só uma aba tenha o jogo aberto: duas gravariam o mesmo personagem e a última apagaria
 * o progresso da outra. Usa a trava do navegador, que se solta sozinha quando a aba fecha ou recarrega.
 */
export type SituacaoDaAba = 'verificando' | 'livre' | 'ocupada'
export type GerenteDeTravas = Pick<LockManager, 'request'>

const TRAVA = 'paralaxe-jogo'
/** Ao recarregar, a página antiga pode demorar um instante para soltar a trava; só depois disso há outra aba. */
export const ESPERA_ATE_AVISAR = 600

export function disputarJogo(gerente: GerenteDeTravas, aoMudar: (situacao: SituacaoDaAba) => void) {
  let encerrada = false
  let soltar: () => void = () => undefined
  let desistir: () => void = () => undefined

  function pedir(tomar: boolean) {
    const cancelamento = new AbortController()
    let desistiu = false
    let conseguiu = false
    const aviso = setTimeout(() => aoMudar('ocupada'), ESPERA_ATE_AVISAR)
    desistir = () => { desistiu = true; clearTimeout(aviso); cancelamento.abort() }
    gerente.request(TRAVA, tomar ? { steal: true } : { signal: cancelamento.signal }, () => {
      if (desistiu) return
      conseguiu = true
      clearTimeout(aviso)
      aoMudar('livre')
      return new Promise<void>(resolver => { soltar = resolver })
    }).catch(() => {
      clearTimeout(aviso)
      if (desistiu || encerrada) return
      // Outra aba tomou a vez: esta para de jogar e entra na fila. Sem a trava, melhor jogar do que bloquear.
      if (conseguiu) { aoMudar('ocupada'); pedir(false) } else aoMudar('livre')
    })
  }
  pedir(false)

  return {
    tomar() { desistir(); pedir(true) },
    encerrar() { encerrada = true; desistir(); soltar() },
  }
}
