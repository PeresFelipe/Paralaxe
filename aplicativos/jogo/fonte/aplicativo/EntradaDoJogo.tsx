/** @file Decide quem joga e onde o progresso fica: convidado, só no navegador, ou conta Google. Depois do acesso, entrega o repositório certo ao Aplicativo. */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import type { RepositorioDePartidasLocais } from '@paralaxe/interface'
import Aplicativo from './Aplicativo'
import type { AcessoDoJogador } from '@/funcionalidades/conta/acessoDoJogador'
import { ID_DO_CLIENTE_GOOGLE } from '@/funcionalidades/conta/configuracaoDoGoogle'
import { confirmarContaGoogle, criarMemoriaDaConta, obterDisponibilidadeDoGoogle, prepararEntradaComGoogle, type ContaGoogle, type RetornoDoGoogle } from '@/funcionalidades/conta/contaGoogle'
import PreparoDaConta, { type Decisoes } from '@/funcionalidades/conta/PreparoDaConta'
import { criarSaidaDaConta } from '@/funcionalidades/conta/saidaDaConta'
import { criarServidorDaConta } from '@/funcionalidades/conta/servidorDaConta'
import { useConexao } from '@/funcionalidades/conta/useConexao'
import { criarSincronizador, type Conflito, type SituacaoDaConta, type Sincronizador } from '@/funcionalidades/conta/sincronizacao'
import { medidor } from '@/funcionalidades/medicao/medidor'
import TelaDeAcesso from '@/funcionalidades/acesso/TelaDeAcesso'

interface PropriedadesDaEntrada {
  repositorioDePartidas: RepositorioDePartidasLocais
  serializarBackup: (partidas: readonly PartidaLocal[], geradoEm: string) => string
  lerBackup: (conteudo: string) => PartidaLocal[]
  retornoDoGoogle: RetornoDoGoogle | null
}
interface Sessao { conta: ContaGoogle | null; testes: boolean; repositorio: RepositorioDePartidasLocais; sincronizador: Sincronizador | null }

/** Partidas de teste só aparecem para a conta que o servidor autoriza. Nada é apagado. */
const ocultarTestes = (repositorio: RepositorioDePartidasLocais): RepositorioDePartidasLocais => ({
  ...repositorio, listar: async () => (await repositorio.listar()).filter(partida => !partida.depuracao),
})

/** Decide quem está jogando e onde o progresso fica: só no navegador (convidado) ou também na conta Google. */
export default function EntradaDoJogo({ repositorioDePartidas, serializarBackup, lerBackup, retornoDoGoogle }: PropriedadesDaEntrada) {
  const memoria = useMemo(() => criarMemoriaDaConta(() => window.localStorage), [])
  const servidor = useMemo(() => criarServidorDaConta(), [])
  const saida = useMemo(() => criarSaidaDaConta(servidor, () => window.localStorage), [servidor])
  const [conta, definirConta] = useState(() => memoria.ler())
  const [sessao, definirSessao] = useState<Sessao | null>(null)
  const [preparo, definirPreparo] = useState<{ sessao: Sessao; decisoes: Decisoes | null } | null>(null)
  const [situacao, definirSituacao] = useState<SituacaoDaConta>('em-dia')
  const [soDoNavegador, definirSoDoNavegador] = useState<PartidaLocal[]>([])
  const [temPersonagens, definirTemPersonagens] = useState(false)
  const [conectando, definirConectando] = useState(retornoDoGoogle?.tipo === 'comprovante')
  const [erro, definirErro] = useState(retornoDoGoogle?.tipo === 'erro' ? retornoDoGoogle.mensagem : null)
  const disponibilidade = obterDisponibilidadeDoGoogle(ID_DO_CLIENTE_GOOGLE)
  const conexao = useConexao(servidor, !sessao && !preparo)
  const desligar = useRef<(() => void) | null>(null)
  /** Último envio da sessão anterior; a próxima espera por ele para não disputar o mesmo personagem. */
  const encerramento = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    if (retornoDoGoogle?.tipo !== 'comprovante') return
    let atual = true
    const { comprovante, nonce } = retornoDoGoogle
    confirmarContaGoogle(comprovante, nonce, ID_DO_CLIENTE_GOOGLE).then(async confirmada => {
      if (!atual) return
      // Sem servidor, o login ainda vale no navegador e a situação da conta explica o que falta.
      await saida.concluir()
      const testes = await servidor.abrir(comprovante, nonce).then(resposta => { saida.esquecer(); return resposta.testes }, () => false)
      if (!atual) return
      memoria.guardar(confirmada)
      definirConta(confirmada)
      void entrarComConta(confirmada, testes)
    }, (falha: unknown) => { if (atual) definirErro(falha instanceof Error ? falha.message : 'Tente de novo.') })
      .finally(() => { if (atual) definirConectando(false) })
    return () => { atual = false }
  }, [retornoDoGoogle, memoria, servidor, saida])

  // Quem saiu sem internet: a sessão ainda aberta no servidor termina assim que der.
  useEffect(() => {
    const concluir = () => { void saida.concluir() }
    concluir()
    window.addEventListener('online', concluir)
    return () => window.removeEventListener('online', concluir)
  }, [saida])

  useEffect(() => {
    if (sessao) return
    let atual = true
    repositorioDePartidas.listar().then(partidas => { if (atual) definirTemPersonagens(partidas.some(partida => !partida.depuracao)) }, () => { /* A lista explica a falha. */ })
    return () => { atual = false }
  }, [sessao, repositorioDePartidas])

  // Quem desiste no Google e toca em voltar reencontra esta página como a deixou: o botão precisa reabrir.
  useEffect(() => {
    const reabrir = (evento: PageTransitionEvent) => { if (evento.persisted) definirConectando(false) }
    window.addEventListener('pageshow', reabrir)
    return () => window.removeEventListener('pageshow', reabrir)
  }, [])

  // A contagem de uso só vale para quem entrou no jogo. O dono do jogo, na conta de testes, não entra nos números.
  useEffect(() => {
    if (!sessao || sessao.testes) { medidor.parar(); return }
    let atual = true
    const conta = sessao.conta !== null
    sessao.repositorio.listar().then(partidas => { if (atual) medidor.iniciar({ conta, novo: partidas.length === 0 }) }, () => { /* O próprio jogo explica a falha. */ })
    return () => { atual = false }
  }, [sessao])
  // Outra aba tomou a vez: esta sai da contagem.
  useEffect(() => () => medidor.parar(), [])

  // Outra aba tomou a vez: esta para de enviar para a conta.
  useEffect(() => () => desligar.current?.(), [])

  async function entrarComConta(escolhida: ContaGoogle, testes: boolean) {
    const repositorio = testes ? repositorioDePartidas : ocultarTestes(repositorioDePartidas)
    const sincronizador = criarSincronizador({ conta: escolhida.id, repositorio, servidor, armazenamento: () => window.localStorage, serializarBackup, lerBackup })
    const nova = { conta: escolhida, testes, repositorio: sincronizador.repositorio, sincronizador }
    definirPreparo({ sessao: nova, decisoes: null })
    const pararDeOuvir = sincronizador.ouvir(() => definirSituacao(sincronizador.obterSituacao()))
    const pararDeEnviar = sincronizador.ligar()
    desligar.current = () => { pararDeOuvir(); pararDeEnviar() }
    let decisoes: Decisoes = { conflitos: [], semConta: [] }
    await encerramento.current.catch(() => { /* O que faltou será comparado agora. */ })
    try { decisoes = await sincronizador.preparar() } catch { /* A situação já explica; o jogo segue com o save do navegador. */ }
    definirSituacao(sincronizador.obterSituacao())
    if (decisoes.conflitos.length || decisoes.semConta.length) definirPreparo({ sessao: nova, decisoes })
    else abrirJogo(nova)
  }
  const contarSoDoNavegador = ({ sincronizador }: Sessao) => { void sincronizador?.listarSoDoNavegador().then(definirSoDoNavegador, () => definirSoDoNavegador([])) }
  function abrirJogo(nova: Sessao) {
    definirPreparo(null)
    definirSessao(nova)
    contarSoDoNavegador(nova)
  }
  function seguir(atual: Sessao, decisoes: Decisoes) {
    if (decisoes.conflitos.length || decisoes.semConta.length) definirPreparo({ sessao: atual, decisoes })
    else abrirJogo(atual)
  }
  async function continuarComConta(conhecida: ContaGoogle) {
    definirConectando(true)
    const testes = await servidor.verificar().then(resposta => resposta.testes, () => false)
    definirConectando(false)
    await entrarComConta(conhecida, testes)
  }
  const entrarComoConvidado = () => definirSessao({ conta: null, testes: false, repositorio: ocultarTestes(repositorioDePartidas), sincronizador: null })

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
  /** O personagem aberto continua em tela; dali em diante, só no navegador. */
  async function encerrarConta(aoFinal: () => Promise<unknown>) {
    await sessao?.sincronizador?.enviarAgora()
    // Se a etapa final falhar, a conta continua aberta e guardando.
    await aoFinal()
    await sessao?.sincronizador?.encerrar()
    desligar.current?.()
    memoria.esquecer()
    definirConta(null)
    definirSessao(atual => atual && { ...atual, conta: null, testes: false, sincronizador: null })
  }
  function voltarParaEntrada() {
    encerramento.current = sessao?.sincronizador?.encerrar() ?? Promise.resolve()
    desligar.current?.()
    definirSessao(null)
  }

  if (preparo) {
    const { sessao: nova, decisoes } = preparo
    const sincronizador = nova.sincronizador!
    return <PreparoDaConta decisoes={decisoes}
      aoResolver={async (conflito: Conflito, manter) => {
        await sincronizador.resolver(conflito, manter)
        seguir(nova, { conflitos: decisoes!.conflitos.filter(item => item !== conflito), semConta: decisoes!.semConta })
      }}
      aoLevar={async levar => {
        if (levar) await sincronizador.levarParaConta(decisoes!.semConta)
        else sincronizador.manterNoNavegador(decisoes!.semConta)
        seguir(nova, { conflitos: [], semConta: [] })
      }} />
  }
  if (sessao) {
    const { sincronizador } = sessao
    const acesso: AcessoDoJogador = {
      conta: sessao.conta, disponibilidade, conectando, testes: sessao.testes, aoConectar: conectar,
      aoDesconectar: () => { void encerrarConta(() => saida.sair()) },
      saveNaConta: sincronizador && {
        situacao, soDoNavegador: soDoNavegador.length,
        aoLevar: () => { const levadas = soDoNavegador; definirSoDoNavegador([]); void sincronizador.levarParaConta(levadas) },
        aoMudarPersonagens: () => contarSoDoNavegador(sessao),
        aoSalvar: () => sincronizador.sincronizarAgora(),
        aoApagar: async () => { await encerrarConta(() => servidor.apagarConta()) },
      },
    }
    return <Aplicativo repositorioDePartidas={sessao.repositorio} serializarBackup={serializarBackup} lerBackup={lerBackup}
      aoSairDoAcesso={voltarParaEntrada} acesso={acesso} />
  }
  return <TelaDeAcesso conta={conta} disponibilidade={disponibilidade} conectando={conectando} conexao={conexao} temPersonagens={temPersonagens} erro={erro}
    aoContinuar={() => { if (conta) void continuarComConta(conta) }} aoConectar={conectar} aoEntrarComoConvidado={entrarComoConvidado} />
}
