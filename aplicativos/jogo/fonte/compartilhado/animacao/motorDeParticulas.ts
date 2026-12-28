/**
 * @file Partículas do Paralaxe em um único canvas sobre a página.
 * Só respondem a uma ação: nada flutua sobre os textos, e o laço para quando não há o que desenhar. Texturas: Kenney Particle Pack (CC0).
 */
import type { PedidoDeEfeito, TipoDeEfeito } from './eventosDeVida'

type Textura = 'faisca' | 'corte' | 'giro' | 'magia' | 'onda'
type Particula = {
  textura: Textura; cor: string; x: number; y: number; vx: number; vy: number; gravidade: number
  idade: number; duracao: number; tamanho: number; crescimento: number; angulo: number; giro: number
}

const TEXTURAS: readonly Textura[] = ['faisca', 'corte', 'giro', 'magia', 'onda']
const OURO = '#ffd98a'
const AMBAR = '#ff9d4a'
const JADE = '#8fe3c0'
const CLARO = '#fff6dd'
const LIMITE_DE_PARTICULAS = 160

function sortear(minimo: number, maximo: number) {
  return minimo + Math.random() * (maximo - minimo)
}

/** Receita de cada efeito, em coordenadas da janela. */
export function criarParticulas({ x, y, tipo }: PedidoDeEfeito): Particula[] {
  const base = { x, y, vx: 0, vy: 0, gravidade: 0, idade: 0, crescimento: 0, angulo: 0, giro: 0 }
  const estouro = (quantidade: number, forca: number, cores: readonly string[], textura: Textura): Particula[] =>
    Array.from({ length: quantidade }, (_, indice) => {
      const direcao = (indice / quantidade) * Math.PI * 2 + sortear(-0.3, 0.3)
      const impulso = forca * sortear(0.45, 1)
      return { ...base, textura, cor: cores[indice % cores.length] ?? OURO, vx: Math.cos(direcao) * impulso,
        vy: Math.sin(direcao) * impulso - forca * 0.25, gravidade: forca * 1.5, duracao: sortear(0.4, 0.85),
        tamanho: sortear(9, 20), angulo: sortear(0, 3), giro: sortear(-4, 4) }
    })
  const onda = (cor: string, tamanho: number): Particula =>
    ({ ...base, textura: 'onda', cor, duracao: 0.45, tamanho: tamanho * 0.3, crescimento: tamanho * 2 })
  const receitas: Record<TipoDeEfeito, () => Particula[]> = {
    toque: () => [onda(OURO, 38), ...estouro(5, 90, [OURO, CLARO], 'faisca')],
    faisca: () => [onda(OURO, 60), ...estouro(14, 190, [OURO, AMBAR, CLARO], 'faisca')],
    magia: () => [
      { ...base, textura: 'giro', cor: JADE, duracao: 0.7, tamanho: 60, crescimento: 90, giro: 7 },
      ...estouro(12, 140, [JADE, CLARO, OURO], 'magia'),
    ],
    corte: () => [
      { ...base, textura: 'corte', cor: CLARO, duracao: 0.32, tamanho: 130, crescimento: 190, angulo: -0.7, giro: 3.4, vx: 60 },
      { ...base, textura: 'corte', cor: OURO, duracao: 0.42, tamanho: 100, crescimento: 210, angulo: 2.3, giro: 3, vx: -40 },
      ...estouro(12, 220, [CLARO, OURO, AMBAR], 'faisca'),
    ],
    conquista: () => [onda(OURO, 150), onda(JADE, 95), ...estouro(34, 340, [OURO, JADE, AMBAR, CLARO], 'faisca')],
  }
  return receitas[tipo]()
}

export function iniciarMotorDeParticulas(tela: HTMLCanvasElement) {
  const contexto = tela.getContext('2d')
  if (!contexto) return null
  const imagens = new Map<Textura, HTMLImageElement>()
  const tingidas = new Map<string, HTMLCanvasElement>()
  for (const nome of TEXTURAS) {
    const imagem = new Image()
    imagem.src = `/arte/efeitos/kenney/${nome}.webp`
    imagens.set(nome, imagem)
  }
  let particulas: Particula[] = []
  let largura = 0
  let altura = 0
  let quadro = 0
  let anterior = 0

  /** A textura é branca; a versão colorida é preparada uma vez por cor e reutilizada. */
  function obterTingida(textura: Textura, cor: string) {
    const chave = textura + cor
    const pronta = tingidas.get(chave)
    if (pronta) return pronta
    const imagem = imagens.get(textura)
    if (!imagem?.complete || !imagem.naturalWidth) return null
    const apoio = document.createElement('canvas')
    apoio.width = imagem.naturalWidth
    apoio.height = imagem.naturalHeight
    const pincel = apoio.getContext('2d')
    if (!pincel) return null
    pincel.drawImage(imagem, 0, 0)
    pincel.globalCompositeOperation = 'source-in'
    pincel.fillStyle = cor
    pincel.fillRect(0, 0, apoio.width, apoio.height)
    tingidas.set(chave, apoio)
    return apoio
  }

  function desenhar(textura: Textura, cor: string, x: number, y: number, tamanho: number, alfa: number, angulo = 0) {
    const imagem = obterTingida(textura, cor)
    if (!imagem || !contexto || alfa <= 0) return
    contexto.save()
    contexto.globalAlpha = Math.min(1, alfa)
    contexto.translate(x, y)
    if (angulo) contexto.rotate(angulo)
    contexto.drawImage(imagem, -tamanho / 2, -tamanho / 2, tamanho, tamanho)
    contexto.restore()
  }

  function ajustar() {
    const densidade = Math.min(window.devicePixelRatio || 1, 1.5)
    largura = window.innerWidth
    altura = window.innerHeight
    tela.width = Math.round(largura * densidade)
    tela.height = Math.round(altura * densidade)
    contexto?.setTransform(densidade, 0, 0, densidade, 0, 0)
  }

  function animar(agora: number) {
    const passo = Math.min(0.05, (agora - anterior) / 1000)
    anterior = agora
    if (!contexto) return
    contexto.clearRect(0, 0, largura, altura)
    contexto.globalCompositeOperation = document.documentElement.dataset.tema === 'claro' ? 'source-over' : 'lighter'
    particulas = particulas.filter(particula => {
      particula.idade += passo
      const vida = 1 - particula.idade / particula.duracao
      if (vida <= 0) return false
      particula.vy += particula.gravidade * passo
      particula.x += particula.vx * passo
      particula.y += particula.vy * passo
      particula.tamanho += particula.crescimento * passo
      particula.angulo += particula.giro * passo
      desenhar(particula.textura, particula.cor, particula.x, particula.y, particula.tamanho, vida * 1.2, particula.angulo)
      return true
    })
    quadro = particulas.length ? requestAnimationFrame(animar) : 0
  }

  function continuar() {
    if (quadro || document.hidden || !particulas.length) return
    anterior = performance.now()
    quadro = requestAnimationFrame(animar)
  }

  function alternarVisibilidade() {
    cancelAnimationFrame(quadro)
    quadro = 0
    continuar()
  }

  ajustar()
  window.addEventListener('resize', ajustar)
  document.addEventListener('visibilitychange', alternarVisibilidade)
  return {
    soltar(pedido: PedidoDeEfeito) {
      particulas = [...particulas, ...criarParticulas(pedido)].slice(-LIMITE_DE_PARTICULAS)
      continuar()
    },
    encerrar() {
      cancelAnimationFrame(quadro)
      window.removeEventListener('resize', ajustar)
      document.removeEventListener('visibilitychange', alternarVisibilidade)
      contexto.clearRect(0, 0, largura, altura)
    },
  }
}
