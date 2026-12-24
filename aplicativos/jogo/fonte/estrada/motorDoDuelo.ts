/**
 * @file Cena do duelo em um canvas: herói e lobo frente a frente, golpes, clarões e números.
 * Só apresenta o que o registro da luta já decidiu. Com movimento reduzido, os lutadores trocam de pose
 * sem avançar, tremer nem piscar, e os números continuam aparecendo.
 */
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { lerAcontecimento, type Gesto, type Lado, type TomDoTexto } from './acontecimentos'
import type { OuvinteDaLuta } from '@/vida/masmorra/useLuta'
import { FUNDO_DA_ESTRADA, HEROIS, LOBO, type Folha } from './lutadores'

export const LARGURA_DO_PALCO = 800
export const ALTURA_DO_PALCO = 448
const CHAO = 400
const LUGAR = { heroi: 232, lobo: 556 } as const
const CORES: Record<TomDoTexto, string> = {
  dano: '#ffe9b8', critico: '#ffb52e', sofrido: '#ff9584', cura: '#8fe08b', guarda: '#8ff5e6', aviso: '#ffb84d', calmo: '#e4dccb',
}
/** Milissegundos na velocidade 1. O acerto acontece no meio do avanço. */
const GOLPE = 460
const ACERTO = 170
const DANO = 260
const TEXTO = 950
const GUARDA = 620
const QUEDA = 900

interface Acao { tipo: 'parado' | 'golpe' | 'guarda' | 'preparo' | 'queda'; inicio: number; duracao: number; forte?: boolean }
interface Efeito { tipo: 'corte' | 'flecha' | 'magia' | 'brilho' | 'escudo'; em: Lado; inicio: number; duracao: number }
interface Texto { texto: string; em: Lado; cor: string; inicio: number; tamanho: number; desvio: number }

export interface ControleDaEstrada {
  preparar: () => void
  acontecer: OuvinteDaLuta['acontecer']
  encerrar: OuvinteDaLuta['encerrar']
  destruir: () => void
}

function carregar(arquivo: string) {
  const imagem = new Image()
  imagem.src = encodeURI(arquivo)
  return imagem
}
const pronta = (imagem: HTMLImageElement | undefined): imagem is HTMLImageElement => Boolean(imagem?.complete && imagem.naturalWidth)
const limitar = (valor: number) => Math.min(1, Math.max(0, valor))
/** Vai rápido até o alvo, segura um instante e volta. */
const avancar = (p: number) => p < 0.36 ? (p / 0.36) ** 2 : p < 0.55 ? 1 : 1 - ((p - 0.55) / 0.45) ** 2

export function criarPalcoDaEstrada(tela: HTMLCanvasElement, classe: IdDaClasseDoPersonagem, reduzido: boolean): ControleDaEstrada {
  const parado: ControleDaEstrada = { preparar() {}, acontecer() {}, encerrar() {}, destruir() {} }
  const lapis = tela.getContext('2d')
  const recorte = document.createElement('canvas')
  const tinta = recorte.getContext('2d')
  if (!lapis || !tinta) return parado
  const contexto = lapis
  const pincel = tinta
  const heroi = HEROIS[classe]
  const fundo = carregar(FUNDO_DA_ESTRADA)
  const lobo = carregar(LOBO.arquivo)
  const folhas = new Map<Folha, HTMLImageElement>()
  for (const folha of [heroi.parado, heroi.golpe, heroi.dano, heroi.guarda, heroi.queda]) if (folha) folhas.set(folha, carregar(folha.arquivo))
  const fonte = getComputedStyle(tela).fontFamily || 'sans-serif'

  const acoes: Record<Lado, Acao> = { heroi: { tipo: 'parado', inicio: 0, duracao: 0 }, lobo: { tipo: 'parado', inicio: 0, duracao: 0 } }
  const feridos: Record<Lado, { inicio: number; duracao: number }> = { heroi: { inicio: -1e9, duracao: 1 }, lobo: { inicio: -1e9, duracao: 1 } }
  let efeitos: Efeito[] = []
  let textos: Texto[] = []
  let tremor = { inicio: -1e9, duracao: 1, forca: 0 }
  let entrada = { inicio: performance.now(), duracao: 600 }
  let vida: number | null = null
  let quadro = 0
  let encerrada = false

  function escrever(em: Lado, texto: string, tom: TomDoTexto, inicio: number, tamanho = 40) {
    // Dois textos seguidos no mesmo lado sobem em colunas diferentes.
    const vizinhos = textos.filter(t => t.em === em && inicio - t.inicio < TEXTO / 2).length
    textos.push({ texto, em, cor: CORES[tom], inicio, tamanho, desvio: vizinhos % 2 ? 54 : 0 })
  }
  function ferir(lado: Lado, inicio: number, velocidade: number, forte: boolean) {
    feridos[lado] = { inicio, duracao: DANO / velocidade }
    if (!reduzido) tremor = { inicio, duracao: (forte ? 260 : 140) / velocidade, forca: forte ? 9 : 4 }
  }

  function fazer(gesto: Gesto, velocidade: number, agora: number) {
    const acerto = reduzido ? agora : agora + ACERTO / velocidade
    if (gesto.tipo === 'golpe') {
      const outro = gesto.de === 'heroi' ? 'lobo' : 'heroi'
      acoes[gesto.de] = { tipo: 'golpe', inicio: agora, duracao: GOLPE / velocidade, forte: gesto.forte }
      if (gesto.de === 'heroi') efeitos.push(heroi.alcance === 'perto'
        ? { tipo: 'corte', em: 'lobo', inicio: acerto, duracao: 190 / velocidade }
        : { tipo: heroi.alcance, em: 'lobo', inicio: agora, duracao: (ACERTO + 40) / velocidade })
      if (gesto.acertou) ferir(outro, acerto, velocidade, gesto.forte)
    } else if (gesto.tipo === 'aviso') acoes.lobo = { tipo: 'preparo', inicio: agora, duracao: Number.POSITIVE_INFINITY }
    else if (gesto.tipo === 'interrompido') { acoes.lobo = { tipo: 'parado', inicio: agora, duracao: 0 }; ferir('lobo', acerto, velocidade, false) }
    else if (gesto.tipo === 'guarda') {
      acoes.heroi = { tipo: 'guarda', inicio: agora, duracao: GUARDA / velocidade }
      efeitos.push({ tipo: 'escudo', em: 'heroi', inicio: agora, duracao: (gesto.perfeita ? 700 : 450) / velocidade })
    } else if (gesto.tipo === 'brilho') efeitos.push({ tipo: 'brilho', em: gesto.em, inicio: agora, duracao: 600 / velocidade })
    else escrever(gesto.em, gesto.texto, gesto.tom, acerto, gesto.tom === 'critico' ? 56 : gesto.tom === 'calmo' ? 32 : 44)
  }

  /** Recorta um quadro, clareia se preciso e desenha com os pés no chão. */
  function desenharQuadro(imagem: HTMLImageElement, q: number, largura: number, altura: number, opcoes: {
    x: number; y: number; centro: number; pes: number; escala: number; espelhar?: boolean; tombado?: boolean; estica?: number; cor?: string | null
  }) {
    const { x, y, centro, pes, escala, espelhar, tombado, estica = 1, cor } = opcoes
    recorte.width = largura
    recorte.height = altura
    pincel.drawImage(imagem, q * largura, 0, largura, altura, 0, 0, largura, altura)
    if (cor) { pincel.globalCompositeOperation = 'source-atop'; pincel.fillStyle = cor; pincel.fillRect(0, 0, largura, altura); pincel.globalCompositeOperation = 'source-over' }
    contexto.save()
    contexto.translate(Math.round(x), Math.round(y))
    contexto.scale((espelhar ? -1 : 1) * escala / Math.sqrt(estica), (tombado ? -1 : 1) * escala * estica)
    contexto.drawImage(recorte, -centro, tombado ? -LOBO.topoDoSalto : -pes)
    contexto.restore()
  }

  function sombra(x: number, raio: number, alto: number) {
    contexto.fillStyle = `rgba(28, 15, 26, ${0.42 - Math.min(0.22, alto / 400)})`
    contexto.beginPath()
    contexto.ellipse(x, CHAO - 2, raio, 11, 0, 0, Math.PI * 2)
    contexto.fill()
  }

  function desenharLutadores(agora: number) {
    const passo = agora / 1000
    const chegada = reduzido ? 0 : 1 - limitar((agora - entrada.inicio) / entrada.duracao)
    const clarao = (lado: Lado) => {
      const p = (agora - feridos[lado].inicio) / feridos[lado].duracao
      return p < 0 || p >= 1 ? null : reduzido ? 'rgba(208, 96, 90, .45)' : p < 0.4 ? 'rgba(255, 244, 230, .9)' : 'rgba(208, 96, 90, .45)'
    }
    for (const lado of ['heroi', 'lobo'] as const) if (acoes[lado].tipo !== 'queda' && agora >= acoes[lado].inicio + acoes[lado].duracao) acoes[lado] = { tipo: 'parado', inicio: agora, duracao: Number.POSITIVE_INFINITY }

    // Lobo
    const doLobo = acoes.lobo
    const pLobo = limitar((agora - doLobo.inicio) / (doLobo.tipo === 'queda' ? QUEDA : doLobo.duracao))
    const feridoLobo = clarao('lobo')
    let xLobo = LUGAR.lobo + chegada * 260
    let alto = 0
    let pose: number = chegada > 0 ? LOBO.corrida[Math.floor(passo * 12) % 5]! : LOBO.parado
    if (doLobo.tipo === 'preparo') { pose = LOBO.preparo; if (!reduzido) xLobo += 20 + Math.sin(passo * 34) * 2 }
    else if (doLobo.tipo === 'golpe') {
      pose = LOBO.salto
      if (!reduzido) { const a = avancar(pLobo); xLobo -= a * 210; alto = Math.sin(Math.min(1, pLobo / 0.6) * Math.PI) * (doLobo.forte ? 74 : 34); if (pLobo > 0.55) pose = LOBO.corrida[Math.floor(passo * 14) % 5]! }
    } else if (doLobo.tipo === 'queda') pose = LOBO.salto
    else if (feridoLobo) pose = LOBO.dano
    if (feridoLobo && !reduzido) xLobo += 18
    const tombou = doLobo.tipo === 'queda' && (reduzido || pLobo > 0.35)
    if (doLobo.tipo === 'queda' && !reduzido) { xLobo += pLobo * 26; alto = Math.sin(Math.min(1, pLobo / 0.7) * Math.PI) * 46 }

    // Herói
    const doHeroi = acoes.heroi
    const pHeroi = limitar((agora - doHeroi.inicio) / (doHeroi.tipo === 'queda' ? QUEDA : doHeroi.duracao))
    const feridoHeroi = clarao('heroi')
    let xHeroi = LUGAR.heroi - chegada * 200
    let folha = heroi.parado
    let q = reduzido ? 0 : Math.floor(passo * 7) % folha.quadros
    let estica = 1
    if (doHeroi.tipo === 'golpe') {
      if (heroi.golpe) { folha = heroi.golpe; q = Math.min(folha.quadros - 1, Math.floor((reduzido ? 0.6 : pHeroi) * folha.quadros)) }
      if (!reduzido) { const a = avancar(pHeroi); xHeroi += a * (heroi.alcance === 'perto' ? 200 : 22); if (!heroi.golpe) estica = 1 - a * 0.06 }
    } else if (doHeroi.tipo === 'queda') {
      if (heroi.queda) { folha = heroi.queda; q = reduzido ? folha.quadros - 1 : Math.min(folha.quadros - 1, Math.floor(pHeroi * folha.quadros)) }
    } else if (feridoHeroi && heroi.dano) { folha = heroi.dano; q = folha.quadros - 1 }
    else if (doHeroi.tipo === 'guarda') { if (heroi.guarda) { folha = heroi.guarda; q = 1 } else estica = 0.96 }
    else if (!heroi.golpe && !reduzido) estica = 1 + Math.sin(passo * 3) * 0.008
    if (feridoHeroi && !reduzido) xHeroi -= 14

    sombra(xHeroi, 52, 0)
    sombra(xLobo + 4, 78, alto)
    const caido = doHeroi.tipo === 'queda' && !heroi.queda
    const imagem = folhas.get(folha)
    const imagemDoLobo = pronta(lobo) ? lobo : null
    const desenharLobo = () => {
      if (imagemDoLobo) desenharQuadro(imagemDoLobo, pose, LOBO.largura, LOBO.altura, {
        x: xLobo, y: CHAO - alto + (pose === LOBO.parado && !reduzido ? Math.round(Math.sin(passo * 4)) * 2 : 0), centro: 33, pes: 44, escala: LOBO.escala, tombado: tombou,
        cor: feridoLobo ?? (tombou ? 'rgba(27, 20, 32, .5)' : null),
      })
    }
    if (doLobo.tipo !== 'golpe') desenharLobo()
    if (pronta(imagem)) {
      contexto.save()
      if (caido) { const giro = reduzido ? 1 : pHeroi; contexto.translate(xHeroi, CHAO); contexto.rotate(-Math.PI / 2 * giro); contexto.translate(-xHeroi, -CHAO) }
      desenharQuadro(imagem, q, heroi.largura, heroi.altura, { x: xHeroi, y: CHAO, centro: heroi.centro, pes: heroi.pes, escala: heroi.escala, estica, cor: feridoHeroi, ...(heroi.espelhado ? { espelhar: true } : {}) })
      contexto.restore()
    }
    if (doLobo.tipo === 'golpe') desenharLobo()
    if (doLobo.tipo === 'preparo') escreverAgora('!', xLobo - 116, 226, CORES.aviso, reduzido ? 64 : 64 + Math.sin(passo * 16) * 8)
  }

  function escreverAgora(texto: string, x: number, y: number, cor: string, tamanho: number) {
    contexto.font = `800 ${Math.round(tamanho)}px ${fonte}`
    contexto.textAlign = 'center'
    contexto.lineJoin = 'round'
    contexto.lineWidth = Math.max(8, tamanho / 4)
    contexto.strokeStyle = '#24121c'
    contexto.strokeText(texto, x, y)
    contexto.fillStyle = cor
    contexto.fillText(texto, x, y)
  }

  function desenharEfeito({ tipo, em, inicio, duracao }: Efeito, agora: number) {
    const p = (agora - inicio) / duracao
    if (p < 0) return
    const x = LUGAR[em]
    contexto.save()
    contexto.globalAlpha = 1 - p ** 2
    if (tipo === 'corte') {
      contexto.strokeStyle = '#fff3cf'; contexto.lineWidth = 10 * (1 - p) + 3; contexto.lineCap = 'round'
      contexto.beginPath(); contexto.arc(x - 90, CHAO - 90, 76, -1.3, -1.3 + 2.5 * (reduzido ? 1 : limitar(p * 1.8))); contexto.stroke()
    } else if (tipo === 'flecha' || tipo === 'magia') {
      const aonde = LUGAR.heroi + 60 + (LUGAR.lobo - 70 - LUGAR.heroi - 60) * (reduzido ? 1 : p); const y = CHAO - 84
      contexto.globalAlpha = 1
      if (tipo === 'flecha') { contexto.fillStyle = '#24121c'; contexto.fillRect(aonde - 48, y - 6, 60, 12); contexto.fillStyle = '#e9c58a'; contexto.fillRect(aonde - 44, y - 2, 44, 4); contexto.fillStyle = '#dfe6f0'; contexto.fillRect(aonde, y - 4, 10, 8) }
      else { const cor = classe === 'acolito' ? '255, 226, 140' : '143, 214, 255'; const luz = contexto.createRadialGradient(aonde, y, 4, aonde, y, 34); luz.addColorStop(0, '#fff'); luz.addColorStop(0.4, `rgba(${cor}, .95)`); luz.addColorStop(1, `rgba(${cor}, 0)`); contexto.fillStyle = luz; contexto.fillRect(aonde - 34, y - 34, 68, 68) }
    } else {
      const cor = tipo === 'escudo' ? '143, 245, 230' : '143, 224, 139'
      contexto.strokeStyle = `rgba(${cor}, .95)`; contexto.lineWidth = 7
      contexto.beginPath()
      if (tipo === 'escudo') contexto.arc(x + 26, CHAO - 76, 84 + (reduzido ? 0 : p * 26), -1.2, 1.2)
      else contexto.ellipse(x, CHAO - 10 - (reduzido ? 0 : p * 130), 66, 16, 0, 0, Math.PI * 2)
      contexto.stroke()
    }
    contexto.restore()
  }

  function desenhar(agora: number) {
    quadro = requestAnimationFrame(desenhar)
    contexto.imageSmoothingEnabled = false
    const t = (agora - tremor.inicio) / tremor.duracao
    const treme = t >= 0 && t < 1 ? Math.round(Math.sin(t * 24) * tremor.forca * (1 - t)) : 0
    contexto.clearRect(0, 0, LARGURA_DO_PALCO, ALTURA_DO_PALCO)
    contexto.save()
    contexto.translate(treme, 0)
    // O fundo sobra dos lados para o tremor não abrir uma fresta.
    if (pronta(fundo)) contexto.drawImage(fundo, -12, -7, LARGURA_DO_PALCO + 24, ALTURA_DO_PALCO + 14)
    desenharLutadores(agora)
    efeitos = efeitos.filter(e => agora < e.inicio + e.duracao)
    for (const efeito of efeitos) desenharEfeito(efeito, agora)
    contexto.restore()
    textos = textos.filter(texto => agora < texto.inicio + TEXTO)
    for (const texto of textos) {
      const p = (agora - texto.inicio) / TEXTO
      if (p < 0) continue
      contexto.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4
      escreverAgora(texto.texto, LUGAR[texto.em] + texto.desvio, 208 - (reduzido ? 0 : p * 62), texto.cor, texto.tamanho)
      contexto.globalAlpha = 1
    }
    if (encerrada) escreverAgora(acoes.lobo.tipo === 'queda' ? 'Vitória!' : acoes.heroi.tipo === 'queda' ? 'Derrota' : 'Fim da luta', LARGURA_DO_PALCO / 2, 130, acoes.lobo.tipo === 'queda' ? CORES.critico : CORES.sofrido, 76)
  }
  quadro = requestAnimationFrame(desenhar)

  return {
    preparar() {
      acoes.heroi = { tipo: 'parado', inicio: 0, duracao: 0 }
      acoes.lobo = { tipo: 'parado', inicio: 0, duracao: 0 }
      efeitos = []
      textos = []
      vida = null
      encerrada = false
      entrada = { inicio: performance.now(), duracao: 600 }
    },
    acontecer(linha, velocidade) {
      const agora = performance.now()
      for (const gesto of lerAcontecimento(linha, vida)) fazer(gesto, velocidade, agora)
      if (linha.estado) vida = linha.estado.vida
    },
    encerrar({ desfecho }) {
      const agora = performance.now()
      encerrada = true
      if (desfecho === 'vitoria') acoes.lobo = { tipo: 'queda', inicio: agora, duracao: QUEDA }
      else if (desfecho === 'derrota') acoes.heroi = { tipo: 'queda', inicio: agora, duracao: QUEDA }
    },
    destruir() { cancelAnimationFrame(quadro) },
  }
}
