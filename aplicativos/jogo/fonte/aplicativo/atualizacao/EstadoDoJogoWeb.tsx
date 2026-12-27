/**
 * @file Avisos de disponibilidade sem conexão, atualização e instalação do aplicativo web.
 * O armazenamento em cache dos arquivos é independente das partidas salvas no IndexedDB.
 */
import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/compartilhado/componentes/interface'
import { existeVersaoNova } from './atualizacaoDoJogo'
import estilos from './EstadoDoJogoWeb.module.css'

/** Evento específico de navegadores que oferecem instalação; o pedido exige uma ação do usuário. */
type SolicitacaoDeInstalacao = Event & {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const INTERVALO_DA_VERIFICACAO = 15 * 60_000

/** Exibe ações do aplicativo web somente quando o componente pai permite. Durante a partida, mostra apenas versão nova. */
export default function EstadoDoJogoWeb({ podeAtualizar, emJogo = false }: { podeAtualizar: boolean; emJogo?: boolean }) {
  const [instalarSolicitacao, definirInstalarSolicitacao] = useState<SolicitacaoDeInstalacao | null>(null)
  const [erro, definirErro] = useState<string | null>(null)
  const [versaoNova, definirVersaoNova] = useState(false)
  const { offlineReady: [ausentePronto] } = useRegisterSW({
    onRegisterError: () => definirErro("O modo sem conexão ainda não está disponível. Você pode continuar jogando com conexão."),
  })

  // Abrir o site já traz a versão atual; isto cobre quem deixa o jogo aberto por horas ou volta para a aba.
  useEffect(() => {
    let ativo = true
    const verificar = () => {
      if (document.visibilityState !== 'visible') return
      void existeVersaoNova().then(nova => { if (ativo && nova) definirVersaoNova(true) })
    }
    verificar()
    const temporizador = window.setInterval(verificar, INTERVALO_DA_VERIFICACAO)
    document.addEventListener('visibilitychange', verificar)
    return () => {
      ativo = false
      window.clearInterval(temporizador)
      document.removeEventListener('visibilitychange', verificar)
    }
  }, [])

  useEffect(() => {
    const oferecerInstalar = (evento: Event) => {
      // Adia a oferta automática de instalação para o botão do próprio jogo.
      evento.preventDefault()
      definirInstalarSolicitacao(evento as SolicitacaoDeInstalacao)
    }
    const instalado = () => definirInstalarSolicitacao(null)
    window.addEventListener('beforeinstallprompt', oferecerInstalar)
    window.addEventListener('appinstalled', instalado)
    return () => {
      // Remove os mesmos ouvintes ao desmontar, inclusive nas verificações do StrictMode.
      window.removeEventListener('beforeinstallprompt', oferecerInstalar)
      window.removeEventListener('appinstalled', instalado)
    }
  }, [])

  // A autorização do pai evita oferecer uma recarga no meio de um fluxo sensível.
  if (!podeAtualizar || (!versaoNova && (emJogo || (!ausentePronto && !instalarSolicitacao && !erro)))) return null

  return <div className={emJogo ? `${estilos.status} ${estilos.emJogo}` : estilos.status}>
    <p role="status">{versaoNova ? 'Uma nova versão de Paralaxe está disponível.' : erro ?? (ausentePronto ? "Pronto para jogar sem conexão nas telas que você já abriu." : 'Paralaxe pode ser instalado neste dispositivo.')}</p>
    {versaoNova ? <Button variant="secondary" onClick={() => window.location.reload()}>Atualizar jogo</Button> : null}
    {instalarSolicitacao && !emJogo ? <Button variant="secondary" onClick={async () => {
      try { await instalarSolicitacao.prompt() }
      catch { definirErro('Use o menu do navegador para instalar Paralaxe.') }
      finally { definirInstalarSolicitacao(null) }
    }}>Instalar Paralaxe</Button> : null}
  </div>
}
