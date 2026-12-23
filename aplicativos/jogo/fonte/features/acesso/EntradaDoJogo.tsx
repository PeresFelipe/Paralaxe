import { useEffect, useMemo, useState } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import type { RepositorioDePartidasLocais } from '@paralaxe/interface'
import Aplicativo from '@/Aplicativo'
import { ID_DO_CLIENTE_GOOGLE } from '@/conta/configuracaoDoGoogle'
import { confirmarContaGoogle, criarMemoriaDaConta, obterDisponibilidadeDoGoogle, prepararEntradaComGoogle, type RetornoDoGoogle } from '@/conta/contaGoogle'
import TelaDeAcesso from './TelaDeAcesso/TelaDeAcesso'

interface PropriedadesDaEntrada {
  repositorioDePartidas: RepositorioDePartidasLocais
  serializarBackup: (partidas: readonly PartidaLocal[], geradoEm: string) => string
  lerBackup: (conteudo: string) => PartidaLocal[]
  retornoDoGoogle: RetornoDoGoogle | null
}

/** Decide quem está jogando: convidado ou conta Google. As partidas são as deste navegador nos dois casos. */
export default function EntradaDoJogo({ repositorioDePartidas, serializarBackup, lerBackup, retornoDoGoogle }: PropriedadesDaEntrada) {
  const memoria = useMemo(() => criarMemoriaDaConta(() => window.localStorage), [])
  const [conta, definirConta] = useState(() => memoria.ler())
  const [sessao, definirSessao] = useState<'convidado' | 'google' | null>(null)
  const [conectando, definirConectando] = useState(retornoDoGoogle?.tipo === 'comprovante')
  const [erro, definirErro] = useState(retornoDoGoogle?.tipo === 'erro' ? retornoDoGoogle.mensagem : null)
  const disponibilidade = obterDisponibilidadeDoGoogle(ID_DO_CLIENTE_GOOGLE)

  useEffect(() => {
    if (retornoDoGoogle?.tipo !== 'comprovante') return
    let atual = true
    confirmarContaGoogle(retornoDoGoogle.comprovante, retornoDoGoogle.nonce, ID_DO_CLIENTE_GOOGLE).then(confirmada => {
      if (!atual) return
      memoria.guardar(confirmada)
      definirConta(confirmada)
      definirSessao('google')
    }, (falha: unknown) => { if (atual) definirErro(falha instanceof Error ? falha.message : 'Tente de novo.') })
      .finally(() => { if (atual) definirConectando(false) })
    return () => { atual = false }
  }, [retornoDoGoogle, memoria])

  // Quem desiste no Google e toca em voltar reencontra esta página como a deixou: o botão precisa reabrir.
  useEffect(() => {
    const reabrir = (evento: PageTransitionEvent) => { if (evento.persisted) definirConectando(false) }
    window.addEventListener('pageshow', reabrir)
    return () => window.removeEventListener('pageshow', reabrir)
  }, [])

  function conectar() {
    definirErro(null)
    try {
      const endereco = prepararEntradaComGoogle(ID_DO_CLIENTE_GOOGLE, window.location.origin, window.sessionStorage)
      definirConectando(true)
      window.location.assign(endereco)
    } catch {
      definirErro('Seu navegador bloqueou o login com Google. Você pode entrar como convidado.')
      definirSessao(null)
    }
  }
  function desconectar() {
    memoria.esquecer()
    definirConta(null)
    definirSessao('convidado')
  }

  if (sessao) return <Aplicativo repositorioDePartidas={repositorioDePartidas} serializarBackup={serializarBackup} lerBackup={lerBackup}
    aoSairDoAcesso={() => definirSessao(null)}
    acesso={{ conta: sessao === 'google' ? conta : null, disponibilidade, conectando, aoConectar: conectar, aoDesconectar: desconectar }} />
  return <TelaDeAcesso conta={conta} disponibilidade={disponibilidade} conectando={conectando} erro={erro}
    aoContinuar={() => definirSessao('google')} aoConectar={conectar} aoEntrarComoConvidado={() => definirSessao('convidado')} />
}
