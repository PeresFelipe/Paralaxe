/**
 * @file Cena do duelo em um canvas: herói e criatura frente a frente, golpes, clarões e números.
 * Só apresenta o que o registro da luta já decidiu. Com movimento reduzido, os lutadores trocam de pose
 * sem avançar, tremer nem piscar, e os números continuam aparecendo.
 */
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { lerAcontecimento, type Gesto, type Lado, type TomDoTexto } from '@/compartilhado/apresentacao/acontecimentos'
import { MAGIAS, obterMagia, QUADRO_DA_MAGIA, type Magia } from '@/compartilhado/apresentacao/magias'
import type { OuvinteDaLuta } from '@/funcionalidades/aventura/masmorra/luta/useLuta'
import type { DesenhoDaCriatura } from '@/funcionalidades/aventura/caminhos/criaturas'
import { HEROIS, type Folha } from './lutadores'

export const LARGURA_DO_PALCO = 800
export const ALTURA_DO_PALCO = 448
const CHAO = 400
/** Meio da cena e distância padrão entre os lutadores, na medida de 800 x 448 em que o fundo foi desenhado. */
const CENTRO = 394
const DISTANCIA = 324
/** Quanto da cena precisa caber na tela. Em pé, os dois lutam mais perto para aparecerem maiores. */
const ENQUADRE = {
  emPe: { largura: 480, altura: 560, distancia: 244 },
  deitado: { largura: 640, altura: 600, distancia: DISTANCIA },
} as const
const ESCALA_DO_INIMIGO = 4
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
const ESCALA_DA_MAGIA = 3

interface Acao { tipo: 'parado' | 'golpe' | 'guarda' | 'preparo' | 'queda'; inicio: number; duracao: number; forte?: boolean }
interface Efeito { tipo: 'corte' | 'flecha' | 'magia' | 'brilho' | 'escudo'; em: Lado; inicio: number; duracao: number }
interface MagiaEmCena { magia: Magia; em: Lado; inicio: number; duracao: number }
interface Texto { texto: string; em: Lado; cor: string; inicio: number; tamanho: number; desvio: number }

export interface ControleDoDuelo {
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

export function criarPalcoDoDuelo(tela: HTMLCanvasElement, classe: IdDaClasseDoPersonagem, criatura: DesenhoDaCriatura, arquivoDoFundo: string, reduzido: boolean): ControleDoDuelo {
  const parado: ControleDoDuelo = { preparar() {}, acontecer() {}, encerrar() {}, destruir() {} }
  const lapis = tela.getContext('2d')
  const recorte = document.createElement('canvas')
  const tinta = recorte.getContext('2d')
  if (!lapis || !tinta) return parado
  const contexto = lapis
  const pincel = tinta
  const heroi = HEROIS[classe]
  const fundo = carregar(arquivoDoFundo)
  const folhaDoInimigo = carregar(criatura.arquivo)
  const alturaDoInimigo = (criatura.pes - criatura.topo) * ESCALA_DO_INIMIGO
  const meio = Math.min(140, alturaDoInimigo / 2)
  const folhas = new Map<Folha, HTMLImageElement>()
  for (const folha of [heroi.parado, heroi.golpe, heroi.dano, heroi.guarda, heroi.queda]) if (folha) folhas.set(folha, carregar(folha.arquivo))
  const lugar: Record<Lado, number> = { heroi: CENTRO - DISTANCIA / 2, inimigo: CENTRO + DISTANCIA / 2 }
  /** `escala` leva da cena para os pontos do canvas; `x` e `y` são o canto da cena que aparece. */
  let camera = { escala: 1, x: 0, y: 0, largura: LARGURA_DO_PALCO, altura: ALTURA_DO_PALCO, fundo: 1 }

  /** Altura em que os pés estão na tela; caminha até o lugar certo quando os comandos dão vez ao resultado. */
  let pes = 0
  let topo = 0

  /** Preenche a tela inteira e apoia os pés logo acima do painel de comandos. */
  function enquadrar() {
    const [largura, altura] = [tela.clientWidth, tela.clientHeight]
    if (!largura || !altura) return
    const enquadre = largura < altura ? ENQUADRE.emPe : ENQUADRE.deitado
    const escala = Math.min(largura / enquadre.largura, altura / enquadre.altura)
    const arena = tela.closest('[data-arena]')
    const comandos = arena?.querySelector<HTMLElement>('[data-painel-da-luta]')?.offsetHeight ?? altura * 0.3
    const destino = Math.min(altura * 0.74, Math.max(altura * 0.42, altura - comandos - 28))
    pes = !pes || reduzido || Math.abs(destino - pes) < 1 ? destino : pes + (destino - pes) * 0.16
    topo = (arena?.querySelector<HTMLElement>('[data-topo-da-luta]')?.offsetHeight ?? 0) / escala
    lugar.heroi = CENTRO - enquadre.distancia / 2
    lugar.inimigo = CENTRO + enquadre.distancia / 2
    const nitidez = Math.min(2, window.devicePixelRatio || 1)
    const [pontosX, pontosY] = [Math.round(largura * nitidez), Math.round(altura * nitidez)]
    // Mudar o tamanho apaga o canvas; só quando for preciso.
    if (tela.width !== pontosX) tela.width = pontosX
    if (tela.height !== pontosY) tela.height = pontosY
    const vista = { largura: largura / escala, altura: altura / escala, y: CHAO - pes / escala }
    // O fundo cresce até cobrir os lados e o alto; o que falta embaixo é o próprio chão, espelhado.
    camera = { escala: escala * nitidez, x: CENTRO - vista.largura / 2, ...vista, fundo: Math.max(1, (vista.largura + 40) / LARGURA_DO_PALCO, (CHAO - vista.y) / CHAO) }
  }
  function desenharFundo() {
    const [w, h] = [LARGURA_DO_PALCO * camera.fundo, ALTURA_DO_PALCO * camera.fundo]
    const [x, y] = [CENTRO - w / 2, CHAO - CHAO * camera.fundo]
    contexto.drawImage(fundo, x, y, w, h)
    if (y + h >= camera.y + camera.altura) return
    contexto.save()
    contexto.translate(0, 2 * (y + h) - 1)
    contexto.scale(1, -1)
    contexto.drawImage(fundo, x, y, w, h)
    contexto.restore()
  }
  enquadrar()

  const fonte = getComputedStyle(tela).fontFamily || 'sans-serif'

  const acoes: Record<Lado, Acao> = { heroi: { tipo: 'parado', inicio: 0, duracao: 0 }, inimigo: { tipo: 'parado', inicio: 0, duracao: 0 } }
  const feridos: Record<Lado, { inicio: number; duracao: number }> = { heroi: { inicio: -1e9, duracao: 1 }, inimigo: { inicio: -1e9, duracao: 1 } }
  let efeitos: Efeito[] = []
  let magias: MagiaEmCena[] = []
  let textos: Texto[] = []
  const desenhosDasMagias = Object.fromEntries(Object.entries(MAGIAS).map(([magia, { arquivo }]) => [magia, carregar(arquivo)])) as Record<Magia, HTMLImageElement>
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
      const outro = gesto.de === 'heroi' ? 'inimigo' : 'heroi'
      acoes[gesto.de] = { tipo: 'golpe', inicio: agora, duracao: GOLPE / velocidade, forte: gesto.forte }
      if (gesto.de === 'heroi') efeitos.push(heroi.alcance === 'perto'
        ? { tipo: 'corte', em: 'inimigo', inicio: acerto, duracao: 190 / velocidade }
        : { tipo: heroi.alcance, em: 'inimigo', inicio: agora, duracao: (ACERTO + 40) / velocidade })
      else if (criatura.alcance !== 'perto') efeitos.push({ tipo: criatura.alcance, em: 'heroi', inicio: agora, duracao: (ACERTO + 40) / velocidade })
      if (gesto.acertou) ferir(outro, acerto, velocidade, gesto.forte)
    } else if (gesto.tipo === 'aviso') acoes.inimigo = { tipo: 'preparo', inicio: agora, duracao: Number.POSITIVE_INFINITY }
    else if (gesto.tipo === 'interrompido') { acoes.inimigo = { tipo: 'parado', inicio: agora, duracao: 0 }; ferir('inimigo', acerto, velocidade, false) }
    else if (gesto.tipo === 'guarda') {
      acoes.heroi = { tipo: 'guarda', inicio: agora, duracao: GUARDA / velocidade }
      efeitos.push({ tipo: 'escudo', em: 'heroi', inicio: agora, duracao: (gesto.perfeita ? 700 : 450) / velocidade })
    } else if (gesto.tipo === 'brilho') efeitos.push({ tipo: 'brilho', em: gesto.em, inicio: agora, duracao: 600 / velocidade })
    else escrever(gesto.em, gesto.texto, gesto.tom, acerto, gesto.tom === 'critico' ? 56 : gesto.tom === 'calmo' ? 32 : 44)
  }

  /** Recorta um quadro, clareia se preciso e desenha com os pés no chão. */
  function desenharQuadro(imagem: HTMLImageElement, q: number, largura: number, altura: number, opcoes: {
    x: number; y: number; centro: number; pes: number; escala: number; espelhar?: boolean; topoAoTombar?: number | undefined; estica?: number; cor?: string | null
  }) {
    const { x, y, centro, pes, escala, espelhar, topoAoTombar, estica = 1, cor } = opcoes
    recorte.width = largura
    recorte.height = altura
    pincel.drawImage(imagem, q * largura, 0, largura, altura, 0, 0, largura, altura)
    if (cor) { pincel.globalCompositeOperation = 'source-atop'; pincel.fillStyle = cor; pincel.fillRect(0, 0, largura, altura); pincel.globalCompositeOperation = 'source-over' }
    contexto.save()
    contexto.translate(Math.round(x), Math.round(y))
    contexto.scale((espelhar ? -1 : 1) * escala / Math.sqrt(estica), (topoAoTombar === undefined ? 1 : -1) * escala * estica)
    contexto.drawImage(recorte, -centro, topoAoTombar === undefined ? -pes : -topoAoTombar)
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
    const perto = (lugar.inimigo - lugar.heroi) / DISTANCIA
    const chegada = reduzido ? 0 : 1 - limitar((agora - entrada.inicio) / entrada.duracao)
    const clarao = (lado: Lado) => {
      const p = (agora - feridos[lado].inicio) / feridos[lado].duracao
      return p < 0 || p >= 1 ? null : reduzido ? 'rgba(208, 96, 90, .45)' : p < 0.4 ? 'rgba(255, 244, 230, .9)' : 'rgba(208, 96, 90, .45)'
    }
    for (const lado of ['heroi', 'inimigo'] as const) if (acoes[lado].tipo !== 'queda' && agora >= acoes[lado].inicio + acoes[lado].duracao) acoes[lado] = { tipo: 'parado', inicio: agora, duracao: Number.POSITIVE_INFINITY }

    // Criatura
    const doInimigo = acoes.inimigo
    const pInimigo = limitar((agora - doInimigo.inicio) / (doInimigo.tipo === 'queda' ? QUEDA : doInimigo.duracao))
    const feridoInimigo = clarao('inimigo')
    const deLonge = criatura.alcance !== 'perto'
    const quadroDe = (quadros: readonly number[], p: number) => quadros[Math.min(quadros.length - 1, Math.floor(p * quadros.length))]!
    let xInimigo = lugar.inimigo + chegada * 260
    let alto = criatura.voo * ESCALA_DO_INIMIGO + (criatura.voo && !reduzido ? Math.sin(passo * 3) * 6 : 0)
    let pose = chegada > 0 ? criatura.andar[Math.floor(passo * 12) % criatura.andar.length]! : criatura.parado[reduzido ? 0 : Math.floor(passo * 5) % criatura.parado.length]!
    if (doInimigo.tipo === 'preparo') { pose = criatura.preparo; if (!reduzido) xInimigo += 20 + Math.sin(passo * 34) * 2 }
    else if (doInimigo.tipo === 'golpe') {
      pose = reduzido ? quadroDe(criatura.golpe, 0.5) : quadroDe(criatura.golpe, pInimigo)
      if (!reduzido) {
        xInimigo -= avancar(pInimigo) * (deLonge ? 26 : 210 * perto)
        if (!deLonge) alto += Math.sin(Math.min(1, pInimigo / 0.6) * Math.PI) * (doInimigo.forte ? 74 : 34)
      }
    } else if (doInimigo.tipo === 'queda') pose = quadroDe(criatura.queda, reduzido ? 1 : pInimigo)
    else if (feridoInimigo) pose = criatura.dano
    if (feridoInimigo && !reduzido) xInimigo += 18
    const caiu = doInimigo.tipo === 'queda'
    const tombou = caiu && criatura.topoAoTombar !== undefined && (reduzido || pInimigo > 0.35)
    if (caiu) {
      if (criatura.voo) alto *= 1 - pInimigo
      if (!reduzido) { xInimigo += pInimigo * 26; if (criatura.topoAoTombar !== undefined) alto = Math.sin(Math.min(1, pInimigo / 0.7) * Math.PI) * 46 }
    }

    // Herói
    const doHeroi = acoes.heroi
    const pHeroi = limitar((agora - doHeroi.inicio) / (doHeroi.tipo === 'queda' ? QUEDA : doHeroi.duracao))
    const feridoHeroi = clarao('heroi')
    let xHeroi = lugar.heroi - chegada * 200
    let folha = heroi.parado
    let q = reduzido ? 0 : Math.floor(passo * 7) % folha.quadros
    let estica = 1
    if (doHeroi.tipo === 'golpe') {
      if (heroi.golpe) { folha = heroi.golpe; q = Math.min(folha.quadros - 1, Math.floor((reduzido ? 0.6 : pHeroi) * folha.quadros)) }
      if (!reduzido) { const a = avancar(pHeroi); xHeroi += a * (heroi.alcance === 'perto' ? 200 * perto : 22); if (!heroi.golpe) estica = 1 - a * 0.06 }
    } else if (doHeroi.tipo === 'queda') {
      if (heroi.queda) { folha = heroi.queda; q = reduzido ? folha.quadros - 1 : Math.min(folha.quadros - 1, Math.floor(pHeroi * folha.quadros)) }
    } else if (feridoHeroi && heroi.dano) { folha = heroi.dano; q = folha.quadros - 1 }
    else if (doHeroi.tipo === 'guarda') { if (heroi.guarda) { folha = heroi.guarda; q = 1 } else estica = 0.96 }
    else if (!heroi.golpe && !reduzido) estica = 1 + Math.sin(passo * 3) * 0.008
    if (feridoHeroi && !reduzido) xHeroi -= 14

    sombra(xHeroi, 52, 0)
    sombra(xInimigo + 4, Math.round(criatura.largura * 1.2), alto)
    const caido = doHeroi.tipo === 'queda' && !heroi.queda
    const imagem = folhas.get(folha)
    const desenharInimigo = () => {
      if (!pronta(folhaDoInimigo)) return
      desenharQuadro(folhaDoInimigo, pose, criatura.largura, criatura.altura, {
        x: xInimigo, y: CHAO - alto + (criatura.parado.length === 1 && pose === criatura.parado[0] && !reduzido ? Math.round(Math.sin(passo * 4)) * 2 : 0),
        centro: criatura.largura / 2, pes: criatura.pes, escala: ESCALA_DO_INIMIGO, espelhar: criatura.olhaPara === 'direita',
        topoAoTombar: tombou ? criatura.topoAoTombar : undefined, cor: feridoInimigo ?? (tombou ? 'rgba(27, 20, 32, .5)' : null),
      })
    }
    if (doInimigo.tipo !== 'golpe') desenharInimigo()
    if (pronta(imagem)) {
      contexto.save()
      if (caido) { const giro = reduzido ? 1 : pHeroi; contexto.translate(xHeroi, CHAO); contexto.rotate(-Math.PI / 2 * giro); contexto.translate(-xHeroi, -CHAO) }
      desenharQuadro(imagem, q, heroi.largura, heroi.altura, { x: xHeroi, y: CHAO, centro: heroi.centro, pes: heroi.pes, escala: heroi.escala, estica, cor: feridoHeroi, ...(heroi.espelhado ? { espelhar: true } : {}) })
      contexto.restore()
    }
    if (doInimigo.tipo === 'golpe') desenharInimigo()
    if (doInimigo.tipo === 'preparo') escreverAgora('!', xInimigo - Math.max(84, criatura.largura * 1.7), Math.max(150, CHAO - alto - alturaDoInimigo + 40), CORES.aviso, reduzido ? 64 : 64 + Math.sin(passo * 16) * 8)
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
    const x = lugar[em]
    contexto.save()
    contexto.globalAlpha = 1 - p ** 2
    if (tipo === 'corte') {
      contexto.strokeStyle = '#fff3cf'; contexto.lineWidth = 10 * (1 - p) + 3; contexto.lineCap = 'round'
      contexto.beginPath(); contexto.arc(x - 90, CHAO - Math.max(56, meio), 76, -1.3, -1.3 + 2.5 * (reduzido ? 1 : limitar(p * 1.8))); contexto.stroke()
    } else if (tipo === 'flecha' || tipo === 'magia') {
      const [de, ate] = em === 'inimigo' ? [lugar.heroi + 60, lugar.inimigo - 70] : [lugar.inimigo - 60, lugar.heroi + 40]
      const aonde = de + (ate - de) * (reduzido ? 1 : p); const y = CHAO - 84
      contexto.globalAlpha = 1
      if (tipo === 'flecha') { contexto.fillStyle = '#24121c'; contexto.fillRect(aonde - 48, y - 6, 60, 12); contexto.fillStyle = '#e9c58a'; contexto.fillRect(aonde - 44, y - 2, 44, 4); contexto.fillStyle = '#dfe6f0'; contexto.fillRect(aonde, y - 4, 10, 8) }
      else { const cor = em === 'heroi' ? criatura.corDaMagia ?? '255, 158, 74' : classe === 'acolito' ? '255, 226, 140' : '143, 214, 255'; const luz = contexto.createRadialGradient(aonde, y, 4, aonde, y, 34); luz.addColorStop(0, '#fff'); luz.addColorStop(0.4, `rgba(${cor}, .95)`); luz.addColorStop(1, `rgba(${cor}, 0)`); contexto.fillStyle = luz; contexto.fillRect(aonde - 34, y - 34, 68, 68) }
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

  function desenharMagia({ magia, em, inicio, duracao }: MagiaEmCena, agora: number) {
    const p = (agora - inicio) / duracao
    const imagem = desenhosDasMagias[magia]
    if (p < 0 || !pronta(imagem)) return
    const { largura, altura, quadros, forte, noChao, escala } = MAGIAS[magia]
    const [w, h] = [largura * escala * ESCALA_DA_MAGIA, altura * escala * ESCALA_DA_MAGIA]
    const q = reduzido ? forte : Math.min(quadros - 1, Math.floor(p * quadros))
    contexto.globalAlpha = reduzido ? 0.8 * (1 - p) : 1
    contexto.drawImage(imagem, q * largura, 0, largura, altura, Math.round(lugar[em] - w / 2), Math.round(noChao ? CHAO + 6 - h : CHAO - 84 - h / 2), w, h)
    contexto.globalAlpha = 1
  }

  function desenhar(agora: number) {
    quadro = requestAnimationFrame(desenhar)
    enquadrar()
    contexto.imageSmoothingEnabled = false
    const t = (agora - tremor.inicio) / tremor.duracao
    const treme = t >= 0 && t < 1 ? Math.round(Math.sin(t * 24) * tremor.forca * (1 - t)) : 0
    contexto.setTransform(camera.escala, 0, 0, camera.escala, -camera.x * camera.escala, -camera.y * camera.escala)
    contexto.clearRect(camera.x, camera.y, camera.largura, camera.altura)
    contexto.save()
    contexto.translate(treme, 0)
    if (pronta(fundo)) desenharFundo()
    desenharLutadores(agora)
    efeitos = efeitos.filter(e => agora < e.inicio + e.duracao)
    for (const efeito of efeitos) desenharEfeito(efeito, agora)
    magias = magias.filter(m => agora < m.inicio + m.duracao)
    for (const magia of magias) desenharMagia(magia, agora)
    contexto.restore()
    textos = textos.filter(texto => agora < texto.inicio + TEXTO)
    for (const texto of textos) {
      const p = (agora - texto.inicio) / TEXTO
      if (p < 0) continue
      contexto.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4
      escreverAgora(texto.texto, lugar[texto.em] + texto.desvio, Math.max(208, camera.y + topo + 112) - (reduzido ? 0 : p * 62), texto.cor, texto.tamanho)
      contexto.globalAlpha = 1
    }
    if (encerrada) escreverAgora(acoes.inimigo.tipo === 'queda' ? 'Vitória!' : acoes.heroi.tipo === 'queda' ? 'Derrota' : 'Fim da luta', CENTRO, Math.max(130, camera.y + topo + 74), acoes.inimigo.tipo === 'queda' ? CORES.critico : CORES.sofrido, 76)
  }
  quadro = requestAnimationFrame(desenhar)

  return {
    preparar() {
      acoes.heroi = { tipo: 'parado', inicio: 0, duracao: 0 }
      acoes.inimigo = { tipo: 'parado', inicio: 0, duracao: 0 }
      efeitos = []
      magias = []
      textos = []
      vida = null
      encerrada = false
      entrada = { inicio: performance.now(), duracao: 600 }
    },
    acontecer(linha, velocidade) {
      const agora = performance.now()
      for (const gesto of lerAcontecimento(linha, vida)) fazer(gesto, velocidade, agora)
      const magia = obterMagia(linha)
      if (magia) magias.push({ magia, em: linha.agente === 'jogador' ? 'inimigo' : 'heroi', inicio: reduzido ? agora : agora + ACERTO / velocidade, duracao: MAGIAS[magia].quadros * QUADRO_DA_MAGIA / velocidade })
      if (linha.estado) vida = linha.estado.vida
    },
    encerrar({ desfecho }) {
      const agora = performance.now()
      encerrada = true
      if (desfecho === 'vitoria') acoes.inimigo = { tipo: 'queda', inicio: agora, duracao: QUEDA }
      else if (desfecho === 'derrota') acoes.heroi = { tipo: 'queda', inicio: agora, duracao: QUEDA }
    },
    destruir() { cancelAnimationFrame(quadro) },
  }
}
