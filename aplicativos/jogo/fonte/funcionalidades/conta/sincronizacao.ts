/**
 * @file Mantém os personagens deste navegador iguais aos da conta. O navegador continua sendo o save principal:
 * sem internet o jogo segue, e o envio acontece depois. Quando os dois lados avançam, quem decide é o jogador.
 */
import type { PartidaLocal } from '@paralaxe/dominio'
import type { RepositorioDePartidasLocais } from '@paralaxe/interface'
import type { Armazenamento } from './contaGoogle'
import { FalhaDaConta, type MotivoDaFalha, type PartidaDoServidor, type ServidorDaConta } from './servidorDaConta'

export const CHAVE_DOS_VINCULOS = 'paralaxe.partidas-na-conta'
const INTERVALO_ENTRE_ENVIOS_EM_MS = 60_000
/** Vínculo de quem escolheu manter o personagem só neste navegador. */
const SO_NESTE_NAVEGADOR = ''

/** `excluida`: saiu deste navegador e ainda precisa sair da conta. */
interface Vinculo { conta: string; versao: number; marca: string; excluida?: boolean }
type Vinculos = Record<string, Vinculo>
export interface PartidaDaConta { versao: number; partida: PartidaLocal }
export interface Conflito { local: PartidaLocal; remota: PartidaDaConta }
export type SituacaoDaConta = 'em-dia' | 'enviando' | Exclude<MotivoDaFalha, 'recusado'> | 'recusado'
export interface Conversores {
  serializarBackup: (partidas: readonly PartidaLocal[], geradoEm: string) => string
  lerBackup: (conteudo: string) => PartidaLocal[]
}

const ordenar = (valor: unknown): unknown => Array.isArray(valor) ? valor.map(ordenar)
  : valor && typeof valor === 'object' ? Object.fromEntries(Object.entries(valor).sort(([a], [b]) => a < b ? -1 : 1).map(([chave, item]) => [chave, ordenar(item)])) : valor

/** Impressão digital do conteúdo, para saber se algo mudou desde o último envio. Não é proteção. */
export function marcar(partida: PartidaLocal): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57]
  for (const letra of JSON.stringify(ordenar(partida))) {
    const codigo = letra.codePointAt(0)!
    a = Math.imul(a ^ codigo, 2654435761)
    b = Math.imul(b ^ codigo, 1597334677)
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36)
}

/** Compara os dois lados sem mudar nenhum. As ilegíveis foram salvas por uma versão mais nova do jogo e ficam de fora. */
export function planejar(conta: string, locais: readonly PartidaLocal[], remotas: readonly PartidaDaConta[], vinculos: Vinculos, ilegiveis: ReadonlySet<string> = new Set()) {
  const plano = { baixar: [] as PartidaDaConta[], enviar: [] as PartidaLocal[], iguais: [] as PartidaDaConta[], conflitos: [] as Conflito[], semConta: [] as PartidaLocal[] }
  const daConta = new Map(remotas.map(item => [item.partida.idDaPartida, item]))
  for (const remota of remotas) {
    const { idDaPartida } = remota.partida
    const local = locais.find(item => item.idDaPartida === idDaPartida)
    const vinculo = vinculos[idDaPartida]?.conta === conta ? vinculos[idDaPartida] : undefined
    if (!local) { plano.baixar.push(remota); continue }
    const marca = marcar(local)
    const localMudou = marca !== vinculo?.marca
    const remotaMudou = remota.versao !== vinculo?.versao
    if (marca === marcar(remota.partida)) plano.iguais.push(remota)
    else if (localMudou && remotaMudou) plano.conflitos.push({ local, remota })
    else if (remotaMudou) plano.baixar.push(remota)
    else plano.enviar.push(local)
  }
  for (const local of locais) {
    if (local.depuracao || daConta.has(local.idDaPartida) || ilegiveis.has(local.idDaPartida)) continue
    const vinculo = vinculos[local.idDaPartida]
    if (!vinculo || (vinculo.conta === conta && vinculo.versao > 0)) plano.semConta.push(local)
    else if (vinculo.conta === conta) plano.enviar.push(local)
  }
  return plano
}

function lerVinculosDe(armazenamento: () => Armazenamento): Vinculos {
  try {
    const dados: unknown = JSON.parse(armazenamento().getItem(CHAVE_DOS_VINCULOS) ?? '{}')
    return dados && typeof dados === 'object' && !Array.isArray(dados) ? dados as Vinculos : {}
  } catch { return {} }
}
/** ID da conta que guarda (ou vai guardar) uma cópia do personagem; vazio quando ele só existe neste navegador. */
export function obterContaDoPersonagem(id: string, armazenamento: () => Armazenamento) {
  return lerVinculosDe(armazenamento)[id]?.conta ?? SO_NESTE_NAVEGADOR
}

export type Sincronizador = ReturnType<typeof criarSincronizador>

export function criarSincronizador({ conta, repositorio, servidor, armazenamento, serializarBackup, lerBackup, intervalo = INTERVALO_ENTRE_ENVIOS_EM_MS }: Conversores & {
  conta: string; repositorio: RepositorioDePartidasLocais; servidor: ServidorDaConta; armazenamento: () => Armazenamento; intervalo?: number
}) {
  let situacao: SituacaoDaConta = 'em-dia'
  let relogio: ReturnType<typeof setTimeout> | null = null
  let envio: Promise<void> = Promise.resolve()
  const pendentes = new Set<string>()
  const emConflito = new Set<string>()
  const ilegiveis = new Set<string>()
  let encerrado = false
  const ouvintes = new Set<() => void>()

  const lerVinculos = () => lerVinculosDe(armazenamento)
  function vincular(id: string, vinculo: Vinculo) {
    try { armazenamento().setItem(CHAVE_DOS_VINCULOS, JSON.stringify({ ...lerVinculos(), [id]: vinculo })) } catch { /* Será comparado de novo na próxima entrada. */ }
  }
  function desvincular(id: string) {
    const { [id]: _, ...restantes } = lerVinculos()
    armazenamento().setItem(CHAVE_DOS_VINCULOS, JSON.stringify(restantes))
  }
  function mudarSituacao(nova: SituacaoDaConta) {
    if (nova === situacao) return
    situacao = nova
    for (const avisar of ouvintes) avisar()
  }
  /** Lê do navegador antes de marcar: a leitura pode completar campos que não estavam na memória. */
  async function enviarUma(id: string, versaoBase = lerVinculos()[id]?.versao ?? 0) {
    const partida = await repositorio.obter(id)
    if (!partida) return
    const versao = await servidor.guardar(id, versaoBase, JSON.stringify(JSON.parse(serializarBackup([partida], partida.atualizadoEm))))
    vincular(id, { conta, versao, marca: marcar(partida) })
  }
  async function baixarUma({ partida, versao }: PartidaDaConta) {
    await repositorio.salvar(partida)
    const salva = await repositorio.obter(partida.idDaPartida)
    vincular(partida.idDaPartida, { conta, versao, marca: marcar(salva ?? partida) })
  }
  /**
   * Termina na conta as exclusões feitas sem conexão. Se o personagem avançou em outro aparelho depois disso,
   * ou voltou por uma cópia restaurada, ele fica. Devolve os que ainda não saíram, para não serem baixados de novo.
   */
  async function concluirExclusoes(guardadas?: readonly PartidaDoServidor[]) {
    const faltam = new Set<string>()
    const pedidas = Object.entries(lerVinculos()).filter(([, vinculo]) => vinculo.excluida && vinculo.conta === conta)
    if (!pedidas.length) return faltam
    const naConta = guardadas ?? await servidor.listar()
    for (const [id, { versao }] of pedidas) {
      if (await repositorio.obter(id)) continue
      if (naConta.some(item => item.id === id && item.versao === versao)) {
        faltam.add(id)
        try { await servidor.excluir(id) } catch { continue }
      }
      desvincular(id)
    }
    return faltam
  }
  /** Sai primeiro do navegador. Sem conexão, a saída da conta fica anotada para depois. */
  async function excluir(id: string) {
    const anotado = lerVinculos()[id]
    const naConta = !encerrado && anotado?.conta === conta
    if (naConta) vincular(id, { ...anotado, excluida: true })
    try { await repositorio.excluir(id) }
    catch (falha) {
      if (naConta) vincular(id, anotado)
      throw falha
    }
    pendentes.delete(id)
    emConflito.delete(id)
    if (!naConta) return
    try { await servidor.excluir(id); desvincular(id) }
    catch (falha) { mudarSituacao(falha instanceof FalhaDaConta ? falha.motivo : 'recusado') }
  }
  async function enviarPendentes() {
    if (relogio) clearTimeout(relogio)
    relogio = null
    if (encerrado) return
    // Uma exclusão que falhar de novo continua anotada e não segura os envios.
    try { await concluirExclusoes() } catch { /* Próxima tentativa no próximo envio. */ }
    const ids = [...pendentes].filter(id => !emConflito.has(id))
    if (!ids.length) return
    mudarSituacao('enviando')
    let resultado: SituacaoDaConta = 'em-dia'
    for (const id of ids) {
      pendentes.delete(id)
      try { await enviarUma(id) }
      catch (falha) {
        resultado = falha instanceof FalhaDaConta ? falha.motivo : 'recusado'
        if (resultado === 'conflito') emConflito.add(id)
        else pendentes.add(id)
        if (resultado === 'sem-sessao' || resultado === 'sem-conexao' || resultado === 'indisponivel') break
      }
    }
    mudarSituacao(emConflito.size ? 'conflito' : resultado)
    if (pendentes.size && resultado !== 'sem-sessao') agendar()
  }
  const enviarAgora = () => { envio = envio.then(enviarPendentes, enviarPendentes); return envio }
  function agendar() { relogio ??= setTimeout(() => { relogio = null; void enviarAgora() }, intervalo) }

  /** Personagem criado com a conta aberta já nasce nela; os que existiam antes só vão com autorização. */
  async function acompanhar(partidas: readonly PartidaLocal[], gravar: () => Promise<void>) {
    if (encerrado) return gravar()
    const novas: string[] = []
    for (const { idDaPartida: id, depuracao } of partidas) if (!depuracao && !lerVinculos()[id] && !await repositorio.obter(id)) novas.push(id)
    await gravar()
    for (const id of novas) vincular(id, { conta, versao: 0, marca: '' })
    const vinculos = lerVinculos()
    for (const { idDaPartida: id, depuracao } of partidas) if (!depuracao && vinculos[id]?.conta === conta && !emConflito.has(id) && !ilegiveis.has(id)) pendentes.add(id)
    if (pendentes.size && situacao !== 'sem-sessao') agendar()
  }

  return {
    /** Baixa e envia o que não deixa dúvida; devolve o que depende do jogador. */
    async preparar(): Promise<{ conflitos: Conflito[]; semConta: PartidaLocal[] }> {
      let guardadas
      try { guardadas = await servidor.listar() }
      catch (falha) {
        mudarSituacao(falha instanceof FalhaDaConta ? falha.motivo : 'recusado')
        throw falha
      }
      const excluidas = await concluirExclusoes(guardadas)
      const remotas = guardadas.filter(({ id }) => !excluidas.has(id)).flatMap(({ id, versao, conteudo }) => {
        try {
          const partida = lerBackup(conteudo).find(item => item.idDaPartida === id)
          if (partida) return [{ versao, partida }]
        } catch { /* Cai na lista de ilegíveis. */ }
        ilegiveis.add(id)
        return []
      })
      const plano = planejar(conta, await repositorio.listar(), remotas, lerVinculos(), ilegiveis)
      for (const { partida, versao } of plano.iguais) vincular(partida.idDaPartida, { conta, versao, marca: marcar(partida) })
      for (const remota of plano.baixar) await baixarUma(remota)
      for (const { idDaPartida } of plano.enviar) pendentes.add(idDaPartida)
      void enviarAgora()
      return { conflitos: plano.conflitos, semConta: plano.semConta }
    },
    async resolver({ local, remota }: Conflito, manter: 'navegador' | 'conta') {
      if (manter === 'conta') await baixarUma(remota)
      else await enviarUma(local.idDaPartida, remota.versao)
    },
    async levarParaConta(partidas: readonly PartidaLocal[]) {
      for (const { idDaPartida } of partidas) {
        vincular(idDaPartida, { conta, versao: 0, marca: '' })
        pendentes.add(idDaPartida)
      }
      await enviarAgora()
    },
    manterNoNavegador(partidas: readonly PartidaLocal[]) {
      for (const { idDaPartida } of partidas) vincular(idDaPartida, { conta: SO_NESTE_NAVEGADOR, versao: 0, marca: '' })
    },
    async listarSoDoNavegador() {
      const vinculos = lerVinculos()
      return (await repositorio.listar()).filter(({ idDaPartida, depuracao }) => !depuracao && (vinculos[idDaPartida]?.conta ?? SO_NESTE_NAVEGADOR) === SO_NESTE_NAVEGADOR)
    },
    repositorio: {
      ...repositorio,
      salvar: partida => acompanhar([partida], () => repositorio.salvar(partida)),
      // Entra na fila dos envios: um envio em curso não pode devolver à conta o que acabou de sair.
      excluir: id => {
        const saida = envio.then(() => excluir(id), () => excluir(id))
        envio = saida.catch(() => { /* Quem pediu recebe a falha. */ })
        return saida
      },
      salvarVarias: partidas => acompanhar(partidas, async () => {
        if (repositorio.salvarVarias) return repositorio.salvarVarias(partidas)
        for (const partida of partidas) await repositorio.salvar(partida)
      }),
    } satisfies RepositorioDePartidasLocais,
    enviarAgora,
    /** Pedido do jogador: envia tudo que mudou e confere a conta mesmo sem nada pendente. */
    async sincronizarAgora() {
      const vinculos = lerVinculos()
      for (const partida of await repositorio.listar()) {
        const vinculo = vinculos[partida.idDaPartida]
        if (!partida.depuracao && vinculo?.conta === conta && !ilegiveis.has(partida.idDaPartida) && vinculo.marca !== marcar(partida)) pendentes.add(partida.idDaPartida)
      }
      const haviaPendentes = [...pendentes].some(id => !emConflito.has(id))
      await enviarAgora()
      if (haviaPendentes || emConflito.size) return
      try { await servidor.verificar(); mudarSituacao('em-dia') }
      catch (falha) { mudarSituacao(falha instanceof FalhaDaConta ? falha.motivo : 'recusado') }
    },
    /** Último envio; depois disso, salvar volta a ser só do navegador. */
    async encerrar() { await enviarAgora(); encerrado = true; if (relogio) clearTimeout(relogio) },
    obterSituacao: () => situacao,
    ouvir(avisar: () => void) { ouvintes.add(avisar); return () => { ouvintes.delete(avisar) } },
    /** Envia ao sair da aba e quando a internet volta. */
    ligar() {
      const aoOcultar = () => { if (document.visibilityState === 'hidden') void enviarAgora() }
      const aoVoltar = () => { void enviarAgora() }
      document.addEventListener('visibilitychange', aoOcultar)
      window.addEventListener('online', aoVoltar)
      return () => {
        document.removeEventListener('visibilitychange', aoOcultar)
        window.removeEventListener('online', aoVoltar)
        if (relogio) clearTimeout(relogio)
        relogio = null
      }
    },
  }
}
