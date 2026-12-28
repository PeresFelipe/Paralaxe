/**
 * @file Conta visitas e tempo de cada tela e envia só somas, sem dizer quem é a pessoa.
 * As datas usadas para saber se alguém voltou ficam neste aparelho; o servidor recebe apenas "voltou depois de 7 dias".
 */
import { estaNoAplicativo } from '@/compartilhado/aparelho/aplicativoAndroid'
import { VERSAO_DO_JOGO } from '@/funcionalidades/notas/versaoDoJogo'
import { contarDiasEntre, DIAS_DE_RETORNO, INTERVALO_DO_ENVIO_EM_MS, obterDia, type Aparelho, type EnvioDaMedicao, type TelaMedida } from './contratoDaMedicao'

const CHAVE_DA_ESCOLHA = 'paralaxe.ui.medicao'
const CHAVE_DAS_ANOTACOES = 'paralaxe.medicao'
const PASSO_DO_RELOGIO_EM_MS = 30_000
/** Ao esconder o jogo, menos que isto espera o próximo envio em vez de gastar um pedido. */
const MINIMO_AO_SAIR_EM_MS = 60_000
/** Computador suspenso não conta como tempo de tela. */
const MAIOR_TRECHO_EM_MS = INTERVALO_DO_ENVIO_EM_MS + PASSO_DO_RELOGIO_EM_MS

interface Anotacoes {
  /** Vazio para quem já jogava antes de existir a contagem: não dá para saber quando começou. */
  primeiroDia: string | null
  ultimoDia: string
  tutorial?: { partida: string; passo: number }
}
type Soma = Pick<EnvioDaMedicao, 'chegou' | 'primeiraDoDia' | 'novo' | 'retornos' | 'tutorial' | 'telas' | 'erros'>
interface Inicio { conta: boolean; novo: boolean }
export interface AmbienteDoMedidor {
  armazenamento: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  buscar: typeof fetch
  /** Falso fora do site publicado: o computador de quem desenvolve não conta. */
  publicado: () => boolean
  aparelho: () => Aparelho
  /** Endereço do servidor; vazio quando é o mesmo do jogo. */
  servidor: () => string
  pedeSigilo: () => boolean
}

const criarSoma = (): Soma => ({ chegou: false, primeiraDoDia: false, novo: false, retornos: [], tutorial: [], telas: {}, erros: {} })
const temMarcos = (soma: Soma) => soma.chegou || soma.primeiraDoDia || soma.novo || soma.retornos.length > 0 || soma.tutorial.length > 0
function juntar(a: Soma, b: Soma): Soma {
  const telas = { ...a.telas }, erros = { ...a.erros }
  for (const [tela, [segundos, aberturas]] of Object.entries(b.telas) as [TelaMedida, [number, number]][]) {
    const atual = telas[tela] ?? [0, 0]
    telas[tela] = [atual[0] + segundos, atual[1] + aberturas]
  }
  for (const [tela, erro] of Object.entries(b.erros) as [TelaMedida, number][]) erros[tela] = (erros[tela] ?? 0) + erro
  return { chegou: a.chegou || b.chegou, primeiraDoDia: a.primeiraDoDia || b.primeiraDoDia, novo: a.novo || b.novo,
    retornos: [...a.retornos, ...b.retornos], tutorial: [...a.tutorial, ...b.tutorial], telas, erros }
}

export function criarMedidor(ambiente: AmbienteDoMedidor) {
  const visita = Array.from(crypto.getRandomValues(new Uint8Array(8)), byte => byte.toString(16).padStart(2, '0')).join('')
  let soma = criarSoma()
  let inicio: Inicio | null = null
  let jaChegou = false
  let tela: TelaMedida | null = null
  let desde: number | null = null
  let ultimoEnvio = 0
  let saiu = true
  let paradoNoDia = ''
  let progresso: { partida: string; passos: number } | null = null
  let desligarOuvintes: (() => void) | null = null

  function estaLigado() {
    try {
      const escolha = ambiente.armazenamento().getItem(CHAVE_DA_ESCOLHA)
      return escolha ? escolha === 'ligada' : !ambiente.pedeSigilo()
    } catch { return false }
  }
  function lerAnotacoes(): Anotacoes | null {
    try { return JSON.parse(ambiente.armazenamento().getItem(CHAVE_DAS_ANOTACOES) ?? 'null') as Anotacoes | null } catch { return null }
  }
  /** Sem conseguir anotar, o marco não é contado: ele se repetiria a cada visita. */
  function anotar(anotacoes: Anotacoes) {
    try { ambiente.armazenamento().setItem(CHAVE_DAS_ANOTACOES, JSON.stringify(anotacoes)); return true } catch { return false }
  }

  function marcarDia() {
    const hoje = obterDia(Date.now()), antes = lerAnotacoes()
    if (antes?.ultimoDia === hoje) return
    const primeiroDia = antes ? antes.primeiroDia : inicio?.novo ? hoje : null
    if (!anotar({ ...antes, primeiroDia, ultimoDia: hoje })) return
    soma.primeiraDoDia = true
    if (!antes && primeiroDia) soma.novo = true
    const dias = primeiroDia ? contarDiasEntre(primeiroDia, hoje) : 0
    soma.retornos.push(...DIAS_DE_RETORNO.filter(dia => dia === dias))
  }
  function marcarTutorial() {
    if (!progresso) return
    const { partida, passos } = progresso, anotacoes = lerAnotacoes()
    if (!anotacoes) return
    // Só o primeiro personagem deste aparelho, e desde o começo: quem já sabe jogar distorceria o resultado.
    if (!anotacoes.tutorial) {
      if (passos === 0 && anotar({ ...anotacoes, tutorial: { partida, passo: 0 } })) soma.tutorial.push(0)
      return
    }
    const { passo } = anotacoes.tutorial
    if (anotacoes.tutorial.partida !== partida || passos <= passo || !anotar({ ...anotacoes, tutorial: { partida, passo: passos } })) return
    for (let concluido = passo + 1; concluido <= passos; concluido++) soma.tutorial.push(concluido)
  }

  function somarTempo() {
    const agora = Date.now()
    if (tela && desde !== null) soma = juntar(soma, { ...criarSoma(), telas: { [tela]: [Math.min(Math.max(agora - desde, 0), MAIOR_TRECHO_EM_MS) / 1000, 0] } })
    desde = document.visibilityState === 'visible' ? agora : null
  }

  async function enviar(saindo: boolean) {
    if (!inicio) return
    somarTempo()
    marcarDia()
    if (paradoNoDia === obterDia(Date.now())) return
    const enviada = soma
    soma = criarSoma()
    ultimoEnvio = Date.now()
    saiu = saindo
    const telas = Object.fromEntries(Object.entries(enviada.telas).map(([nome, [segundos, aberturas]]) => [nome, [Math.round(segundos), aberturas]]))
    const envio: EnvioDaMedicao = { ...enviada, telas, visita, tela: saindo ? null : tela, aparelho: ambiente.aparelho(), conta: inicio.conta, versao: VERSAO_DO_JOGO }
    try {
      const resposta = await ambiente.buscar(`${ambiente.servidor()}/api/medicao`, { method: 'POST', credentials: 'omit', cache: 'no-store', keepalive: true,
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(envio) })
      if (resposta.status >= 500) throw new Error('Servidor fora do ar.')
      if (resposta.ok && (await resposta.json() as { parar?: boolean }).parar) paradoNoDia = obterDia(Date.now())
    } catch { soma = juntar(enviada, soma) }
  }

  function aoPassarOTempo() {
    if (document.visibilityState === 'visible' && (saiu || Date.now() - ultimoEnvio >= INTERVALO_DO_ENVIO_EM_MS)) void enviar(false)
  }
  function aoMudarVisibilidade() {
    if (document.visibilityState === 'visible') { desde = Date.now(); return }
    somarTempo()
    if (Date.now() - ultimoEnvio >= MINIMO_AO_SAIR_EM_MS || temMarcos(soma)) void enviar(true)
  }

  const medidor = {
    estaLigado,
    /** A pessoa entrou no jogo. Antes disso nada é contado. */
    iniciar(novoInicio: Inicio) {
      const jaMedia = inicio !== null
      inicio = novoInicio
      if (!ambiente.publicado() || !estaLigado()) { medidor.parar(false); inicio = novoInicio; return }
      if (jaMedia && desligarOuvintes) return
      if (!jaChegou) { jaChegou = true; soma.chegou = true }
      desde = document.visibilityState === 'visible' ? Date.now() : null
      if (tela) soma = juntar(soma, { ...criarSoma(), telas: { [tela]: [0, 1] } })
      marcarDia()
      marcarTutorial()
      const relogio = window.setInterval(aoPassarOTempo, PASSO_DO_RELOGIO_EM_MS)
      document.addEventListener('visibilitychange', aoMudarVisibilidade)
      desligarOuvintes = () => { window.clearInterval(relogio); document.removeEventListener('visibilitychange', aoMudarVisibilidade); desligarOuvintes = null }
    },
    verTela(nova: TelaMedida) {
      if (nova === tela) return
      if (desligarOuvintes) {
        somarTempo()
        soma = juntar(soma, { ...criarSoma(), telas: { [nova]: [0, 1] } })
      }
      tela = nova
    },
    verTutorial(partida: string, passos: number) {
      progresso = { partida, passos }
      if (desligarOuvintes) marcarTutorial()
    },
    /** Conta que houve um erro e em qual tela. A mensagem do erro não sai do aparelho. */
    contarErro() {
      if (desligarOuvintes && tela) soma = juntar(soma, { ...criarSoma(), erros: { [tela]: 1 } })
    },
    /** A pessoa voltou à tela de entrada. */
    parar(avisar = true) {
      if (avisar && desligarOuvintes) void enviar(true)
      desligarOuvintes?.()
      inicio = null
      desde = null
      saiu = true
      if (avisar) { tela = null; progresso = null }
    },
    escolher(ligada: boolean) {
      try {
        const armazenamento = ambiente.armazenamento()
        armazenamento.setItem(CHAVE_DA_ESCOLHA, ligada ? 'ligada' : 'desligada')
        if (!ligada) armazenamento.removeItem(CHAVE_DAS_ANOTACOES)
      } catch { /* Sem armazenamento, a contagem já fica desligada. */ }
      if (!ligada) soma = criarSoma()
      if (inicio) medidor.iniciar({ ...inicio, novo: false })
    },
  }
  return medidor
}
export type Medidor = ReturnType<typeof criarMedidor>

const ENDERECO_PUBLICADO = 'https://paralaxe.felipe-peres.workers.dev'

export const medidor = criarMedidor({
  armazenamento: () => window.localStorage,
  buscar: (...pedido) => fetch(...pedido),
  publicado: () => window.location.protocol === 'https:',
  aparelho: () => estaNoAplicativo() ? 'aplicativo' : window.matchMedia('(pointer: coarse)').matches ? 'celular' : 'computador',
  // No aplicativo o jogo vem do próprio celular, então o servidor precisa do endereço inteiro.
  servidor: () => estaNoAplicativo() ? ENDERECO_PUBLICADO : '',
  pedeSigilo: () => 'globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true,
})
