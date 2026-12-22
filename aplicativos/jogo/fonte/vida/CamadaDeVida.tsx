/**
 * @file Camada decorativa única do aplicativo: partículas, luz do ponteiro, inclinação dos cartões
 * e profundidade das cenas. Não captura cliques nem foco e se desliga com movimento reduzido.
 */
import { useEffect, useRef } from 'react'
import { usePreferenciaDeMovimentoReduzido } from '@/configuracoes/TelaDeConfiguracoes/preferenciaMovimentoReduzido'
import { EVENTO_DE_EFEITO, type PedidoDeEfeito, type TipoDeEfeito } from './eventosDeVida'
import { iniciarMotorDeParticulas } from './motorDeParticulas'
import { useMovimentoReduzido } from './useMovimentoReduzido'

const ALVOS_INCLINAVEIS = '.item-cartao, .aventura-cartao, button[data-variant="location"], button[data-variant="creation"], [data-vivo="inclinar"]'
const ALVOS_COM_PROFUNDIDADE = '.mundo-vivo-ilustracao, .vida-profundidade'
const EFEITO_POR_VARIANTE: Partial<Record<string, TipoDeEfeito>> = { primary: 'faisca', creation: 'magia', location: 'magia' }

export default function CamadaDeVida() {
  // Aplica a escolha salva já na abertura, e não só depois de visitar Configurações.
  usePreferenciaDeMovimentoReduzido()
  const reduzido = useMovimentoReduzido()
  const telaRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (reduzido || !telaRef.current) return
    const motor = iniciarMotorDeParticulas(telaRef.current)
    if (!motor) return
    let inclinado: HTMLElement | null = null
    let quadro = 0
    let ultimo: PointerEvent | null = null

    function soltarInclinado() {
      if (!inclinado) return
      delete inclinado.dataset.vidaFoco
      for (const nome of ['--vida-rx', '--vida-ry', '--vida-luz-x', '--vida-luz-y']) inclinado.style.removeProperty(nome)
      inclinado = null
    }

    function acompanhar() {
      quadro = 0
      if (!ultimo) return
      const { clientX, clientY, target } = ultimo
      motor?.iluminar(clientX, clientY, true)
      const alvo = target instanceof Element ? target.closest<HTMLElement>(ALVOS_INCLINAVEIS) : null
      if (alvo !== inclinado) soltarInclinado()
      if (alvo) {
        const caixa = alvo.getBoundingClientRect()
        const x = (clientX - caixa.left) / caixa.width
        const y = (clientY - caixa.top) / caixa.height
        inclinado = alvo
        alvo.dataset.vidaFoco = 'sim'
        alvo.style.setProperty('--vida-rx', `${((0.5 - y) * 9).toFixed(2)}deg`)
        alvo.style.setProperty('--vida-ry', `${((x - 0.5) * 9).toFixed(2)}deg`)
        alvo.style.setProperty('--vida-luz-x', `${(x * 100).toFixed(1)}%`)
        alvo.style.setProperty('--vida-luz-y', `${(y * 100).toFixed(1)}%`)
      }
      const desvioX = clientX / window.innerWidth - 0.5
      const desvioY = clientY / window.innerHeight - 0.5
      for (const cena of document.querySelectorAll<HTMLElement>(ALVOS_COM_PROFUNDIDADE)) {
        const camada = Number(cena.dataset.profundidade ?? 1)
        cena.style.translate = `${(desvioX * -14 * camada).toFixed(1)}px ${(desvioY * -9 * camada).toFixed(1)}px`
      }
    }

    function aoMover(evento: PointerEvent) {
      // No toque não existe "passar por cima"; as cenas mantêm apenas o movimento próprio.
      if (evento.pointerType !== 'mouse') return
      ultimo = evento
      if (!quadro) quadro = requestAnimationFrame(acompanhar)
    }
    function aoSair() {
      ultimo = null
      motor?.iluminar(0, 0, false)
      soltarInclinado()
    }
    function aoPressionar(evento: PointerEvent) {
      const botao = evento.target instanceof Element ? evento.target.closest<HTMLButtonElement>('button') : null
      if (!botao || botao.disabled) return
      motor?.soltar({ x: evento.clientX, y: evento.clientY, tipo: EFEITO_POR_VARIANTE[botao.dataset.variant ?? ''] ?? 'toque' })
    }
    function aoPedirEfeito(evento: Event) {
      if (evento instanceof CustomEvent) motor?.soltar(evento.detail as PedidoDeEfeito)
    }

    window.addEventListener('pointermove', aoMover, { passive: true })
    window.addEventListener('pointerdown', aoPressionar, { passive: true })
    window.addEventListener(EVENTO_DE_EFEITO, aoPedirEfeito)
    document.documentElement.addEventListener('pointerleave', aoSair)
    return () => {
      cancelAnimationFrame(quadro)
      soltarInclinado()
      for (const cena of document.querySelectorAll<HTMLElement>(ALVOS_COM_PROFUNDIDADE)) cena.style.removeProperty('translate')
      window.removeEventListener('pointermove', aoMover)
      window.removeEventListener('pointerdown', aoPressionar)
      window.removeEventListener(EVENTO_DE_EFEITO, aoPedirEfeito)
      document.documentElement.removeEventListener('pointerleave', aoSair)
      motor.encerrar()
    }
  }, [reduzido])

  return <canvas ref={telaRef} className="vida-particulas" aria-hidden="true" hidden={reduzido} />
}
