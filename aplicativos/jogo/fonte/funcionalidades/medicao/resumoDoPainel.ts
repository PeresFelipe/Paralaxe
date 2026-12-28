/** @file Transforma os totais por dia nos números que o painel mostra. */
import { DIAS_DE_RETORNO, ehTelaMedida, NOMES_DAS_TELAS, PASSOS_DO_TUTORIAL, somarDias, type DadosDoPainel, type DiaDaMedicao, type DiaDeRetorno } from './contratoDaMedicao'

export const PERIODOS = [7, 30] as const
export type Periodo = (typeof PERIODOS)[number]
export interface Fatia { nome: string; total: number; parte: number }

const NOMES_DOS_APARELHOS: Record<string, string> = { celular: 'Celular ou tablet', computador: 'Computador', aplicativo: 'Aplicativo Android' }
const NOMES_DOS_PASSOS = ['Começaram', 'Mineraram', 'Equiparam uma carta', 'Fizeram o primeiro item', 'Venceram o Lobo']
export const nomearTela = (tela: string) => ehTelaMedida(tela) ? NOMES_DAS_TELAS[tela] : tela
const somar = (numeros: readonly number[]) => numeros.reduce((total, numero) => total + numero, 0)
const dividir = (parte: number, todo: number) => todo > 0 ? parte / todo : 0

function juntarGrupo(dias: readonly DiaDaMedicao[], ler: (dia: DiaDaMedicao) => Record<string, number>) {
  const soma: Record<string, number> = {}
  for (const dia of dias) for (const [chave, numero] of Object.entries(ler(dia))) soma[chave] = (soma[chave] ?? 0) + numero
  return soma
}
function repartir(grupo: Record<string, number>, nomear: (chave: string) => string): Fatia[] {
  const total = somar(Object.values(grupo))
  return Object.entries(grupo).map(([chave, numero]) => ({ nome: nomear(chave), total: numero, parte: dividir(numero, total) })).toSorted((a, b) => b.total - a.total)
}

/** Dos novos de cada dia, quantos abriram o jogo exatamente N dias depois. Só entram dias em que já deu tempo de voltar. */
function medirRetorno({ dias, hoje }: DadosDoPainel, depois: DiaDeRetorno, periodo: Periodo) {
  let novos = 0, voltaram = 0
  for (let atras = 0; atras < periodo; atras++) {
    const volta = somarDias(hoje, -atras)
    novos += dias[somarDias(volta, -depois)]?.novos ?? 0
    voltaram += dias[volta]?.retornos[depois] ?? 0
  }
  return { depois, novos, voltaram: Math.min(voltaram, novos), parte: dividir(Math.min(voltaram, novos), novos) }
}

export function resumirPainel(dados: DadosDoPainel, periodo: Periodo) {
  const porDia = Array.from({ length: periodo }, (_, posicao) => {
    const data = somarDias(dados.hoje, posicao - periodo + 1), dia = dados.dias[data]
    return { data, pessoas: dia?.pessoas ?? 0, visitas: dia?.visitas ?? 0, novos: dia?.novos ?? 0 }
  })
  const dias = porDia.flatMap(({ data }) => dados.dias[data] ?? [])
  const visitas = somar(dias.map(dia => dia.visitas))
  const telas: Record<string, [number, number]> = {}
  for (const dia of dias) for (const [tela, [segundos, aberturas]] of Object.entries(dia.telas)) {
    const atual = telas[tela] ?? [0, 0]
    telas[tela] = [atual[0] + segundos, atual[1] + aberturas]
  }
  const segundos = somar(Object.values(telas).map(([tempo]) => tempo))
  const passos = juntarGrupo(dias, dia => dia.tutorial)
  const comecaram = passos[0] ?? 0
  const comConta = somar(dias.map(dia => dia.comConta))
  return {
    porDia, hoje: porDia.at(-1)!, visitas, segundos, tempoPorVisita: dividir(segundos, visitas),
    online: Object.entries(dados.online.telas).map(([tela, total]) => ({ nome: nomearTela(tela), total })).toSorted((a, b) => b.total - a.total),
    telas: Object.entries(telas).map(([tela, [tempo, aberturas]]) => ({ nome: nomearTela(tela), segundos: tempo, aberturas, media: dividir(tempo, aberturas), parte: dividir(tempo, segundos) }))
      .toSorted((a, b) => b.segundos - a.segundos),
    tutorial: PASSOS_DO_TUTORIAL.map(passo => ({ nome: NOMES_DOS_PASSOS[passo]!, total: passos[passo] ?? 0, parte: Math.min(dividir(passos[passo] ?? 0, comecaram), 1) })),
    retorno: DIAS_DE_RETORNO.map(depois => medirRetorno(dados, depois, periodo)),
    aparelhos: repartir(juntarGrupo(dias, dia => dia.aparelhos), aparelho => NOMES_DOS_APARELHOS[aparelho] ?? aparelho),
    entrada: repartir(visitas ? { conta: comConta, convidado: visitas - comConta } : {}, tipo => tipo === 'conta' ? 'Conta Google' : 'Convidado'),
    versoes: repartir(juntarGrupo(dias, dia => dia.versoes), versao => `Versão ${versao}`),
    erros: repartir(juntarGrupo(dias, dia => dia.erros), nomearTela),
  }
}

export const mostrarNumero = (numero: number) => numero.toLocaleString('pt-BR')
export const mostrarParte = (parte: number) => parte.toLocaleString('pt-BR', { style: 'percent', maximumFractionDigits: 0 })
export const mostrarData = (data: string) => `${data.slice(8, 10)}/${data.slice(5, 7)}`
export function mostrarTempo(segundos: number) {
  const inteiros = Math.round(segundos)
  if (inteiros < 60) return `${inteiros} s`
  const minutos = Math.round(inteiros / 60)
  if (minutos < 60) return `${minutos} min`
  return minutos % 60 ? `${mostrarNumero(Math.floor(minutos / 60))} h ${minutos % 60} min` : `${mostrarNumero(minutos / 60)} h`
}
