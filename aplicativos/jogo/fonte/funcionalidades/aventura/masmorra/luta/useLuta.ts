/**
 * @file Relógio da luta em exibição. A simulação já está pronta; cada decisão a refaz a partir do instante
 * atual, sem mudar o que passou. O resultado só é gravado no fim e continua disponível se a gravação falhar.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { obterSomDoAcontecimento } from '@/compartilhado/som/sons'
import { tocar } from '@/compartilhado/som/tocador'
import type { EntradaDoRegistroDeCombate, IntervencaoDeCombate, ResultadoDeCombate } from '@paralaxe/dominio'

export type VelocidadeDaLuta = 1 | 2 | 4
export interface OuvinteDaLuta {
  acontecer: (entrada: EntradaDoRegistroDeCombate, velocidade: VelocidadeDaLuta) => void
  encerrar: (resultado: ResultadoDeCombate) => void
}
/** Aproximação dos lutadores antes do primeiro golpe e pausa para a queda, em segundos reais. */
const ENTRADA = 0.7
const DESFECHO = 1.3

export function useLuta({ simular, gravar, ouvinte }: {
  simular: (intervencoes: readonly IntervencaoDeCombate[]) => ResultadoDeCombate
  gravar: (intervencoes: readonly IntervencaoDeCombate[]) => Promise<void>
  ouvinte: OuvinteDaLuta
}) {
  const [resultado, definirResultado] = useState<ResultadoDeCombate | null>(null)
  const [instante, definirInstante] = useState(0)
  const [velocidade, definirVelocidade] = useState<VelocidadeDaLuta>(1)
  const [fase, definirFase] = useState<'parada' | 'lutando' | 'salvando' | 'falha'>('parada')
  const intervencoes = useRef<IntervencaoDeCombate[]>([])
  const relogio = useRef({ instante: 0, vistas: 0, fim: 0 })
  const atual = useRef({ resultado, velocidade, gravar, ouvinte })
  useEffect(() => { atual.current = { resultado, velocidade, gravar, ouvinte } })

  const salvar = useCallback(async () => {
    definirFase('salvando')
    try {
      await atual.current.gravar(intervencoes.current)
      definirFase('parada')
      definirResultado(null)
    } catch { definirFase('falha') }
  }, [])

  useEffect(() => {
    if (fase !== 'lutando') return
    let quadro = 0
    let anterior = performance.now()
    let desenhado = 0
    const avancar = (agora: number) => {
      const luta = atual.current.resultado
      // Aba em segundo plano para o relógio: a luta espera o jogador voltar.
      const segundos = Math.min(0.1, (agora - anterior) / 1000)
      anterior = agora
      const r = relogio.current
      if (luta) {
        r.instante = Math.min(luta.duracaoEmSegundos, r.instante + segundos * atual.current.velocidade)
        const acabou = r.instante >= luta.duracaoEmSegundos
        // A duração é arredondada: no fim, mostra também o golpe que ficou milésimos depois dela.
        while (r.vistas < luta.registro.length && (acabou || luta.registro[r.vistas]!.instanteEmSegundos <= r.instante)) {
          const entrada = luta.registro[r.vistas]!
          atual.current.ouvinte.acontecer(entrada, atual.current.velocidade)
          const som = obterSomDoAcontecimento(entrada)
          if (som) tocar(som)
          r.vistas++
        }
        if (acabou && r.fim === 0) {
          atual.current.ouvinte.encerrar(luta)
          tocar(luta.desfecho === 'vitoria' ? 'vitoria' : 'derrota')
        }
        if (acabou) r.fim += segundos
        if (agora - desenhado > 50 || acabou) { desenhado = agora; definirInstante(r.instante) }
        if (r.fim >= DESFECHO) { void salvar(); return }
      }
      quadro = requestAnimationFrame(avancar)
    }
    quadro = requestAnimationFrame(avancar)
    return () => cancelAnimationFrame(quadro)
  }, [fase, salvar])

  const iniciar = useCallback(() => {
    intervencoes.current = []
    relogio.current = { instante: -ENTRADA, vistas: 0, fim: 0 }
    definirInstante(-ENTRADA)
    definirResultado(simular([]))
    definirFase('lutando')
  }, [simular])

  const intervir = useCallback((tipo: IntervencaoDeCombate['tipo'], espaco?: 0 | 1) => {
    const luta = atual.current.resultado
    const { instante: agora } = relogio.current
    if (!luta || agora < 0 || agora >= luta.duracaoEmSegundos) return
    intervencoes.current = [...intervencoes.current, { instanteEmSegundos: agora, tipo, ...(espaco === undefined ? {} : { espaco }) }]
    const nova = simular(intervencoes.current)
    atual.current.resultado = nova
    definirResultado(nova)
  }, [simular])

  const pular = useCallback(() => {
    const luta = atual.current.resultado
    if (luta) relogio.current = { instante: luta.duracaoEmSegundos, vistas: luta.registro.length, fim: 0 }
  }, [])

  return { ativa: fase !== 'parada', fase, resultado, instante, velocidade, definirVelocidade, iniciar, intervir, pular, salvar }
}
export type Luta = ReturnType<typeof useLuta>
