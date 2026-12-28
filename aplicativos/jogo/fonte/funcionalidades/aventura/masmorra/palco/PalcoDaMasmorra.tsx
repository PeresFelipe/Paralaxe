/** @file Liga a cena em Phaser ao React: carrega, troca de sala, repassa toques e permite tentar de novo se falhar. */
import { useEffect, useRef, useState, type RefObject } from 'react'
import type { DefinicaoDeSalaDaMasmorra, ExpedicaoNaMasmorra, IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import type Phaser from 'phaser'
import { Button } from '@/compartilhado/componentes/interface'
import { criarOpcoesDoPalco } from './configurarPalcoDaMasmorra'
import type { ResultadoDaAcaoDaMasmorra } from '@/funcionalidades/aventura/masmorra/acoesDaMasmorra'
import { disporSala, salaEstaAlagada } from './disposicaoDaSala'
import type { AlvoDoPalco, ControleDoPalco } from './palcoVivo'
import Dedo from '@/funcionalidades/aventura/masmorra/treino/Dedo'
import { useMovimentoReduzido } from '@/compartilhado/animacao/useMovimentoReduzido'
import estilos from './CenaDaMasmorra.module.css'

export interface PropriedadesDoPalco {
  sala: DefinicaoDeSalaDaMasmorra
  expedicao: ExpedicaoNaMasmorra
  /** Mira luta ao lado do herói nesta expedição. */
  comMira: boolean
  classe: IdDaClasseDoPersonagem
  portasTrancadas: readonly string[]
  portaSelecionada: string | null
  ultimaResposta: RefObject<ResultadoDaAcaoDaMasmorra | null>
  controle: RefObject<ControleDoPalco | null>
  aoTocar: (alvo: AlvoDoPalco) => void
  /** Falso quando a pessoa joga pelos botões: a cena só ilustra. */
  tocavel: boolean
  /** Onde o treino aponta, em porcentagem da cena. */
  indicacao?: { x: number; y: number } | null
  aoFalhar?: (falhou: boolean) => void
}

export default function PalcoDaMasmorra({ sala, expedicao, comMira, classe, portasTrancadas, portaSelecionada, ultimaResposta, controle, aoTocar, tocavel, indicacao, aoFalhar }: PropriedadesDoPalco) {
  const palco = useRef<HTMLDivElement>(null)
  const [estado, definirEstado] = useState<'carregando' | 'pronta' | 'falhou'>('carregando')
  const [tentativa, definirTentativa] = useState(0)
  const reduzido = useMovimentoReduzido()
  const resolvida = expedicao.idsDasSalasResolvidas.includes(sala.id)
  const alagada = salaEstaAlagada(sala.id, expedicao.agua, resolvida)
  const protetorMorto = expedicao.decisaoSobreOProtetor === 'morto'
  const tocar = useRef(aoTocar)
  useEffect(() => { tocar.current = aoTocar })
  const avisarFalha = useRef(aoFalhar)
  useEffect(() => { avisarFalha.current = aoFalhar })
  useEffect(() => { avisarFalha.current?.(estado === 'falhou') }, [estado])
  const anterior = useRef<{ id: string; resolvida: boolean; protetorMorto: boolean; vida: number; comMira: boolean } | null>(null)

  // Um único motor atende a expedição inteira; trocar de sala apenas remonta a cena.
  useEffect(() => {
    const parent = palco.current
    if (!parent) return
    definirEstado('carregando')
    let cancelado = false
    let jogo: Phaser.Game | undefined
    // O motor só remede o canvas quando ele muda de tamanho; um aviso acima da cena também o desloca.
    const remedir = () => jogo?.scale?.updateBounds()
    const eventos = ['mousedown', 'mousemove', 'touchstart', 'touchmove'] as const
    for (const evento of eventos) parent.addEventListener(evento, remedir, { capture: true, passive: true })
    // Sem isto, o toque que muda de tela também aperta o botão que surgir sob o dedo.
    const conterClique = (evento: TouchEvent) => { if (evento.cancelable) evento.preventDefault() }
    parent.addEventListener('touchend', conterClique, { passive: false })
    const falhar = () => { if (!cancelado) definirEstado('falhou') }

    void Promise.all([import('phaser'), import('./palcoVivo')]).then(([{ default: motor }, { carregarPalco, criarPalcoVivo }]) => {
      if (cancelado) return
      jogo = new motor.Game({
        ...criarOpcoesDoPalco(motor, parent),
        backgroundColor: '#141820',
        scene: {
          preload(this: Phaser.Scene) { this.load.once('loaderror', falhar); carregarPalco(this) },
          create(this: Phaser.Scene) {
            if (cancelado) return
            try {
              controle.current = criarPalcoVivo(this, alvo => tocar.current(alvo), reduzido)
              anterior.current = null
              definirEstado(atual => atual === 'falhou' ? atual : 'pronta')
            } catch { falhar() }
          },
        },
      })
    }).catch(falhar)

    return () => {
      cancelado = true
      for (const evento of eventos) parent.removeEventListener(evento, remedir, { capture: true })
      parent.removeEventListener('touchend', conterClique)
      controle.current = null
      jogo?.destroy(true)
    }
  }, [tentativa, reduzido, controle])

  useEffect(() => {
    const cena = controle.current
    if (estado !== 'pronta' || !cena) return
    const antes = anterior.current
    anterior.current = { id: sala.id, resolvida, protetorMorto, vida: expedicao.recursos.vida, comMira }
    if (antes?.id !== sala.id || antes.comMira !== comMira) {
      cena.montar({ id: sala.id, disposicao: disporSala(sala), classe, idDoInimigo: sala.idDaDefinicaoDoInimigo ?? null, resolvida, protetorMorto, portasTrancadas, alagada, comMira })
      return
    }
    if (protetorMorto && !antes.protetorMorto) cena.protetorCaiu()
    if (resolvida && !antes.resolvida) cena.resolver({
      ...(ultimaResposta.current?.descoberta ?? { ponto: null, texto: null, bom: true }),
      diferencaDeVida: Math.round(expedicao.recursos.vida - antes.vida), alagada,
    })
  }, [estado, sala, expedicao, classe, resolvida, protetorMorto, portasTrancadas, alagada, comMira, controle, ultimaResposta, reduzido])

  useEffect(() => { if (estado === 'pronta') controle.current?.marcarPorta(portaSelecionada) }, [estado, portaSelecionada, resolvida, controle])

  return <div className={estilos.palcoOriginal}>
    <div
      ref={palco}
      className={estilos.canvas}
      data-estado={estado}
      data-tocavel={tocavel}
      aria-hidden={estado !== 'pronta'}
      role="img"
      aria-label={tocavel ? `Sala jogável: ${sala.nome}. Toque nas portas, nos objetos e nos inimigos.` : `Ilustração da sala: ${sala.nome}. As ações estão nos botões abaixo.`}
    />
    {estado === 'pronta' && indicacao ? <Dedo {...indicacao} /> : null}
    {estado !== 'pronta' && <div className={estilos.estadoPalco}>
      {estado === 'carregando' ? <p role="status">Carregando cena da masmorra…</p> : <div role="alert">
        <p>Não foi possível abrir a cena 2D. As ações da sala continuam disponíveis; você pode tentar carregar a cena novamente.</p>
        <Button variant="secondary" className={estilos.tentarNovamente} onClick={() => {
          definirEstado('carregando')
          definirTentativa(valor => valor + 1)
        }}>Tentar novamente</Button>
      </div>}
    </div>}
  </div>
}
