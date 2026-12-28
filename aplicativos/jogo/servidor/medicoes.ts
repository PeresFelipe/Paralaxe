/**
 * @file Contagem de uso do jogo: soma os envios em totais por dia e sabe quem está online agora.
 * Não recebe nem guarda quem é a pessoa. O código da visita é sorteado pelo jogo e apagado minutos depois.
 */
import { APARELHOS, DIAS_DE_RETORNO, ehTelaMedida, obterDia, PASSOS_DO_TUTORIAL, somarDias, VALIDADE_DO_SINAL_EM_MS,
  type DadosDoPainel, type DiaDaMedicao, type EnvioDaMedicao } from '../fonte/funcionalidades/medicao/contratoDaMedicao'
import type { EstadoDoObjeto } from './contratos'
import { responder } from './contaDoJogador'

/** Um quinto da cota grátis diária de pedidos: a contagem para bem antes de atrapalhar o save, que usa a mesma cota. */
export const LIMITE_DE_ENVIOS_POR_DIA = 20_000
export const DIAS_GUARDADOS = 120
const LIMITE_DE_VISITAS_ONLINE = 5_000
const LIMITE_DE_VERSOES_POR_DIA = 20
/** Um envio cobre cinco minutos; o que passar muito disso é relógio parado ou número inventado. */
const LIMITE_DE_SEGUNDOS_POR_ENVIO = 900
const LIMITE_POR_CONTAGEM = 200
const PREFIXO = 'dia:'
const ONLINE = 'online'

type Presenca = Record<string, { tela: string; ate: number }>

const criarDia = (): DiaDaMedicao => ({ envios: 0, visitas: 0, pessoas: 0, novos: 0, comConta: 0, aparelhos: {}, versoes: {}, retornos: {}, tutorial: {}, telas: {}, erros: {} })
const contar = (valor: unknown, limite: number) => Number.isFinite(valor) ? Math.min(Math.max(Math.round(Number(valor)), 0), limite) : 0
const lerNumeros = (valor: unknown, aceitos: readonly number[]) => aceitos.filter(numero => Array.isArray(valor) && valor.includes(numero))
const lerPorTela = (valor: unknown) => valor && typeof valor === 'object' ? Object.entries(valor).flatMap(([tela, dado]) => ehTelaMedida(tela) ? [[tela, dado as unknown] as const] : []) : []

/** Refaz o envio só com o que é conhecido. O endereço é público: nada do que chega é de confiança. */
export function lerEnvio(corpo: Record<string, unknown>): EnvioDaMedicao | null {
  const { visita, tela, aparelho, versao } = corpo
  const conhecido = APARELHOS.find(item => item === aparelho)
  if (typeof visita !== 'string' || !/^[0-9a-f]{16}$/.test(visita) || !conhecido) return null
  if (tela !== null && !ehTelaMedida(tela)) return null
  if (typeof versao !== 'string' || !/^\d{1,3}(\.\d{1,3}){1,2}$/.test(versao)) return null
  let resta = LIMITE_DE_SEGUNDOS_POR_ENVIO
  const telas: EnvioDaMedicao['telas'] = {}
  for (const [nome, dado] of lerPorTela(corpo.telas)) {
    if (!Array.isArray(dado)) continue
    const segundos = contar(dado[0], resta)
    resta -= segundos
    telas[nome] = [segundos, contar(dado[1], LIMITE_POR_CONTAGEM)]
  }
  return {
    visita, tela, aparelho: conhecido, versao, telas, conta: corpo.conta === true,
    chegou: corpo.chegou === true, primeiraDoDia: corpo.primeiraDoDia === true, novo: corpo.novo === true,
    retornos: lerNumeros(corpo.retornos, DIAS_DE_RETORNO), tutorial: lerNumeros(corpo.tutorial, PASSOS_DO_TUTORIAL),
    erros: Object.fromEntries(lerPorTela(corpo.erros).map(([nome, dado]) => [nome, contar(dado, LIMITE_POR_CONTAGEM)])),
  }
}

function somar(dia: DiaDaMedicao, envio: EnvioDaMedicao) {
  const mais = (grupo: Record<string, number>, chave: string | number, quantidade = 1) => { grupo[chave] = (grupo[chave] ?? 0) + quantidade }
  dia.envios++
  if (envio.chegou) {
    dia.visitas++
    if (envio.conta) dia.comConta++
    mais(dia.aparelhos, envio.aparelho)
    if (envio.versao in dia.versoes || Object.keys(dia.versoes).length < LIMITE_DE_VERSOES_POR_DIA) mais(dia.versoes, envio.versao)
  }
  if (envio.primeiraDoDia) dia.pessoas++
  if (envio.novo) dia.novos++
  for (const retorno of envio.retornos) mais(dia.retornos, retorno)
  for (const passo of envio.tutorial) mais(dia.tutorial, passo)
  for (const [tela, [segundos, aberturas]] of Object.entries(envio.telas)) {
    const atual = dia.telas[tela] ?? [0, 0]
    dia.telas[tela] = [atual[0] + segundos, atual[1] + aberturas]
  }
  for (const [tela, erros] of Object.entries(envio.erros)) if (erros) mais(dia.erros, tela, erros)
}

const manterRecentes = (presenca: Presenca): Presenca => Object.fromEntries(Object.entries(presenca).filter(([, { ate }]) => ate > Date.now()))

export class MedicoesDoJogo {
  private readonly dados: EstadoDoObjeto['storage']
  constructor(estado: EstadoDoObjeto) { this.dados = estado.storage }

  /** Só o servidor chega aqui, depois de conferir o envio ou a permissão de ver o painel. */
  async fetch(pedido: Request): Promise<Response> {
    return pedido.method === 'POST' ? this.receber(await pedido.json() as EnvioDaMedicao) : responder(await this.reunir())
  }

  private async receber(envio: EnvioDaMedicao) {
    const hoje = obterDia(Date.now())
    const guardado = await this.dados.get<DiaDaMedicao>(PREFIXO + hoje)
    if (guardado && guardado.envios >= LIMITE_DE_ENVIOS_POR_DIA) return responder({ parar: true })
    if (!guardado) await this.esquecerAntigos(hoje)
    const dia = guardado ?? criarDia()
    somar(dia, envio)
    await this.dados.put(PREFIXO + hoje, dia)

    const presenca = manterRecentes(await this.dados.get<Presenca>(ONLINE) ?? {})
    delete presenca[envio.visita]
    if (envio.tela && Object.keys(presenca).length < LIMITE_DE_VISITAS_ONLINE) presenca[envio.visita] = { tela: envio.tela, ate: Date.now() + VALIDADE_DO_SINAL_EM_MS }
    await this.guardarPresenca(presenca)
    return responder({ parar: false })
  }

  /** Sem novos envios, o alarme apaga os códigos de visita que venceram. */
  async alarm() { await this.guardarPresenca(manterRecentes(await this.dados.get<Presenca>(ONLINE) ?? {})) }

  private async guardarPresenca(presenca: Presenca) {
    if (!Object.keys(presenca).length) { await this.dados.delete(ONLINE); return }
    await this.dados.put(ONLINE, presenca)
    if (await this.dados.getAlarm() === null) await this.dados.setAlarm(Date.now() + VALIDADE_DO_SINAL_EM_MS)
  }

  private async esquecerAntigos(hoje: string) {
    const limite = PREFIXO + somarDias(hoje, -DIAS_GUARDADOS)
    for (const chave of (await this.dados.list({ prefix: PREFIXO })).keys()) if (chave < limite) await this.dados.delete(chave)
  }

  private async reunir(): Promise<DadosDoPainel> {
    const hoje = obterDia(Date.now())
    const guardados = await this.dados.list<DiaDaMedicao>({ prefix: PREFIXO })
    const presentes = Object.values(manterRecentes(await this.dados.get<Presenca>(ONLINE) ?? {}))
    const telas: Record<string, number> = {}
    for (const { tela } of presentes) telas[tela] = (telas[tela] ?? 0) + 1
    return {
      hoje, online: { total: presentes.length, telas },
      dias: Object.fromEntries(Array.from(guardados, ([chave, dia]) => [chave.slice(PREFIXO.length), dia])),
      cheio: (guardados.get(PREFIXO + hoje)?.envios ?? 0) >= LIMITE_DE_ENVIOS_POR_DIA,
    }
  }
}
