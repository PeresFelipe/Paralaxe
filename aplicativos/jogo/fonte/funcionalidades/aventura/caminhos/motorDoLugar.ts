/**
 * @file Cena de um caminho em um canvas: criaturas soltas, objetos que reagem e o herói que anda até onde se toca.
 * Tudo aqui é apresentação; as mesmas escolhas existem em botões fora do canvas.
 * Com movimento reduzido nada anda nem voa: o toque troca o quadro e a seleção na hora.
 */
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { HEROIS } from '@/funcionalidades/aventura/duelo/lutadores'
import { ALTURA_DO_PALCO, LARGURA_DO_PALCO } from '@/funcionalidades/aventura/duelo/motorDoDuelo'
import { obterDesenhoDaCriatura, type DesenhoDaCriatura } from './criaturas'
import { FOLHA_DOS_OBJETOS, OBJETOS, type CenarioDoCaminho, type ObjetoNoLugar } from './lugares'

export interface CriaturaNaCena { id: string; nome: string; chefe: boolean }
export interface ControleDoLugar { selecionar: (id: string) => void; destruir: () => void }

const FRENTE = 436
const ESCALA = 3
const QUADRO_DO_OBJETO = 32
/** Do início ao fim da quebra, e até o objeto voltar inteiro, em milissegundos. */
const QUEBRA = 420
const VOLTA = 7000
const REACAO = 520

interface Bicho { id: string; nome: string; desenho: DesenhoDaCriatura; folha: HTMLImageElement; x: number; y: number; destino: number; destinoY: number; esperaAte: number; direita: boolean; tocadoEm: number; fase: number; passo: number }
interface Objeto extends ObjetoNoLugar { tocadoEm: number; ligado: boolean }
interface Lasca { x: number; y: number; vx: number; vy: number; cor: string; inicio: number; tamanho: number }

function carregar(arquivo: string) { const imagem = new Image(); imagem.src = encodeURI(arquivo); return imagem }
const pronta = (imagem: HTMLImageElement) => imagem.complete && imagem.naturalWidth > 0

export function criarCenaDoLugar(tela: HTMLCanvasElement, { classe, cenario, criaturas, selecionada, reduzido, aoEscolher }: {
  classe: IdDaClasseDoPersonagem; cenario: CenarioDoCaminho; criaturas: readonly CriaturaNaCena[]; selecionada: string; reduzido: boolean; aoEscolher: (id: string) => void
}): ControleDoLugar {
  const lapis = tela.getContext('2d')
  if (!lapis) return { selecionar() {}, destruir() {} }
  const contexto = lapis
  const fundo = carregar(cenario.fundo)
  const folhaDosObjetos = carregar(FOLHA_DOS_OBJETOS)
  const desenhoDoHeroi = HEROIS[classe]
  const folhaDoHeroi = carregar(desenhoDoHeroi.parado.arquivo)
  const fonte = getComputedStyle(tela).fontFamily || 'sans-serif'
  const aleatorio = (de: number, ate: number) => de + Math.random() * (ate - de)
  const faixa = FRENTE - cenario.chao

  const bichos: Bicho[] = criaturas.map(({ id, nome, chefe }, i) => {
    const desenho = obterDesenhoDaCriatura(id)
    // Começam espalhados, para todos poderem ser tocados logo de início; o chefe fica ao fundo, à direita.
    const x = chefe ? 640 : 270 + (i * 330) / Math.max(1, criaturas.length - 1)
    const y = chefe ? cenario.chao + 14 : cenario.chao + faixa * (i % 2 ? 0.95 : 0.35)
    return { id, nome, desenho, folha: carregar(desenho.arquivo), x, y, destino: x, destinoY: y, esperaAte: performance.now() + aleatorio(600, 3500), direita: i % 2 === 0, tocadoEm: -1e9, fase: i * 1.7, passo: chefe ? 26 : 46 }
  })
  const objetos: Objeto[] = cenario.objetos.map(objeto => ({ ...objeto, tocadoEm: -1e9, ligado: false }))
  const heroi = { x: 120, y: cenario.chao + faixa * 0.7, destino: 120, destinoY: cenario.chao + faixa * 0.7, direita: true }
  let lascas: Lasca[] = []
  let fogoAceso = true
  let escolhida = selecionada
  let marca: { x: number; y: number; inicio: number } | null = null
  let quadro = 0
  let anterior = performance.now()

  const limites = (b: Bicho) => {
    const meiaLargura = b.desenho.largura * ESCALA / 2
    return { esquerda: b.x - meiaLargura, direita: b.x + meiaLargura, cima: b.y - (b.desenho.pes - b.desenho.topo + b.desenho.voo) * ESCALA, baixo: b.y }
  }

  function soltarLascas(x: number, y: number, cor: string, agora: number, quantas = 9) {
    if (reduzido) return
    for (let i = 0; i < quantas; i++) lascas.push({ x: x + aleatorio(-26, 26), y: y - aleatorio(20, 74), vx: aleatorio(-90, 90), vy: aleatorio(-190, -40), cor, inicio: agora, tamanho: aleatorio(5, 10) })
  }

  /** O herói se aproxima pelo lado em que já está e nunca sai da cena. */
  function irAteACriatura(b: Bicho) {
    const lado = heroi.x <= b.x ? -1 : 1
    const distancia = b.desenho.largura * ESCALA / 2 + 48
    const alvo = b.x + lado * distancia
    heroi.destino = alvo < 50 || alvo > LARGURA_DO_PALCO - 50 ? b.x - lado * distancia : alvo
    heroi.destinoY = Math.max(cenario.chao, b.y)
  }
  function selecionar(id: string) {
    escolhida = id
    const bicho = bichos.find(b => b.id === id)
    if (bicho) irAteACriatura(bicho)
  }

  function tocarObjeto(objeto: Objeto, agora: number) {
    const { reacao, cor } = OBJETOS[objeto.nome]
    if (reacao === 'quebra' && agora - objeto.tocadoEm < VOLTA) return
    objeto.tocadoEm = agora
    if (reacao === 'abre' || reacao === 'alavanca') objeto.ligado = !objeto.ligado
    if (reacao === 'fogo') objeto.ligado = !objeto.ligado
    if (reacao === 'alavanca') { fogoAceso = !fogoAceso; for (const outro of objetos) if (OBJETOS[outro.nome].reacao === 'fogo') outro.ligado = false }
    if (reacao === 'quebra' || reacao === 'balanca' || (reacao === 'abre' && objeto.ligado)) soltarLascas(objeto.x, objeto.y, cor, agora)
  }

  function achar(x: number, y: number) {
    // De frente para trás: vale o que está por cima. A folga, que ajuda o dedo no celular, só conta
    // quando não há objeto no ponto: sem isso, um bicho parado ao lado tomaria o toque do objeto.
    const folga = 12
    const acharBicho = (margem: number) => bichos.toSorted((a, b) => b.y - a.y).find(b => {
      const l = limites(b)
      return x >= l.esquerda - margem && x <= l.direita + margem && y >= l.cima - margem && y <= l.baixo + margem
    })
    const certeiro = acharBicho(0)
    if (certeiro) return { bicho: certeiro }
    const objeto = objetos.toSorted((a, b) => b.y - a.y).find(o => {
      const meio = QUADRO_DO_OBJETO * OBJETOS[o.nome].escala / 2
      return Math.abs(x - o.x) <= meio && y >= o.y - meio * 2 && y <= o.y + folga
    })
    if (objeto) return { objeto }
    const bicho = acharBicho(folga)
    return bicho ? { bicho } : null
  }
  const lerPonto = (evento: MouseEvent) => {
    const area = tela.getBoundingClientRect()
    return { x: (evento.clientX - area.left) / area.width * LARGURA_DO_PALCO, y: (evento.clientY - area.top) / area.height * ALTURA_DO_PALCO }
  }
  function tocar(evento: MouseEvent) {
    const { x, y } = lerPonto(evento)
    const agora = performance.now()
    const achado = achar(x, y)
    if (achado?.bicho) {
      achado.bicho.tocadoEm = agora
      selecionar(achado.bicho.id)
      aoEscolher(achado.bicho.id)
    } else if (achado?.objeto) tocarObjeto(achado.objeto, agora)
    else {
      heroi.destino = Math.min(LARGURA_DO_PALCO - 50, Math.max(50, x))
      heroi.destinoY = Math.min(FRENTE, Math.max(cenario.chao, y))
      marca = { x: heroi.destino, y: heroi.destinoY, inicio: agora }
    }
  }
  function apontar(evento: MouseEvent) { const { x, y } = lerPonto(evento); tela.style.cursor = achar(x, y) ? 'pointer' : 'default' }
  tela.addEventListener('click', tocar)
  tela.addEventListener('mousemove', apontar)

  function andar(quem: { x: number; y: number; destino: number; destinoY: number; direita: boolean }, velocidade: number, segundos: number) {
    const dx = quem.destino - quem.x
    const dy = quem.destinoY - quem.y
    const falta = Math.hypot(dx, dy)
    if (falta < 1) return false
    const passo = Math.min(falta, velocidade * segundos)
    quem.x += dx / falta * passo
    quem.y += dy / falta * passo
    if (Math.abs(dx) > 4) quem.direita = dx > 0
    return true
  }

  function mover(agora: number, segundos: number) {
    if (reduzido) { heroi.x = heroi.destino; heroi.y = heroi.destinoY } else andar(heroi, 260, segundos)
    for (const b of bichos) {
      if (reduzido) continue
      if (b.id === escolhida) { b.destino = b.x; b.destinoY = b.y; b.direita = heroi.x > b.x; b.esperaAte = agora + 1500; continue }
      if (!andar(b, b.passo, segundos) && agora > b.esperaAte) {
        const margem = b.desenho.largura * ESCALA / 2 + 10
        b.destino = Math.min(LARGURA_DO_PALCO - margem, Math.max(200, b.x + aleatorio(-190, 190)))
        b.destinoY = b.desenho.largura > 32 && b.desenho.altura > 50 ? b.y : aleatorio(cenario.chao, FRENTE)
        b.esperaAte = agora + aleatorio(3500, 8000)
      }
    }
  }

  function sombra(x: number, y: number, raio: number) {
    contexto.fillStyle = 'rgba(28, 15, 26, .35)'
    contexto.beginPath(); contexto.ellipse(x, y - 2, raio, 8, 0, 0, Math.PI * 2); contexto.fill()
  }

  function desenharBicho(b: Bicho, agora: number) {
    if (!pronta(b.folha)) return
    const { desenho: d } = b
    const passo = agora / 1000 + b.fase
    const andando = !reduzido && Math.hypot(b.destino - b.x, b.destinoY - b.y) >= 1
    const desde = agora - b.tocadoEm
    const reagindo = desde < REACAO
    const quadros = andando ? d.andar : d.parado
    const q = reagindo ? d.golpe[Math.min(d.golpe.length - 1, Math.floor(desde / REACAO * d.golpe.length))]! : quadros[reduzido ? 0 : Math.floor(passo * (andando ? 8 : 4)) % quadros.length]!
    const pulo = reagindo && !reduzido ? Math.sin(desde / REACAO * Math.PI) * 26 : 0
    const voo = d.voo * ESCALA + (d.voo && !reduzido ? Math.sin(passo * 3) * 5 : 0)
    sombra(b.x, b.y, d.largura * ESCALA * 0.36)
    contexto.save()
    contexto.translate(Math.round(b.x), Math.round(b.y - pulo - voo))
    contexto.scale((b.direita === (d.olhaPara === 'direita') ? 1 : -1) * ESCALA, ESCALA)
    contexto.drawImage(b.folha, q * d.largura, 0, d.largura, d.altura, -d.largura / 2, -d.pes, d.largura, d.altura)
    contexto.restore()
  }

  function desenharObjeto(o: Objeto, agora: number) {
    if (!pronta(folhaDosObjetos)) return
    const { linha, reacao, escala } = OBJETOS[o.nome]
    const desde = agora - o.tocadoEm
    let q = 0
    let corte = 0
    let giro = 0
    const ciclo = reduzido ? 0 : Math.floor(agora / 140 + o.x) % 4
    if (reacao === 'quebra' && desde < VOLTA) q = reduzido ? 3 : Math.min(3, 1 + Math.floor(desde / QUEBRA * 3))
    else if (reacao === 'abre' || reacao === 'alavanca') {
      const p = reduzido ? 3 : Math.min(3, Math.floor(desde / 90))
      q = o.ligado ? p : 3 - p
    } else if (reacao === 'vento') q = reduzido ? 0 : Math.floor(agora / (desde < 1600 ? 70 : 220)) % 4
    else if (reacao === 'fogo') { if (fogoAceso !== o.ligado) q = ciclo; else corte = o.nome === 'tocha' ? 17 : 19 }
    if (reacao === 'balanca' && desde < REACAO && !reduzido) giro = Math.sin(desde / 40) * 0.09 * (1 - desde / REACAO)
    const lado = QUADRO_DO_OBJETO
    contexto.save()
    contexto.translate(o.x, o.y)
    contexto.rotate(giro)
    contexto.scale(escala, escala)
    contexto.drawImage(folhaDosObjetos, q * lado, linha * lado + corte, lado, lado - corte, -lado / 2, corte - lado + 1, lado, lado - corte)
    contexto.restore()
  }

  function desenharHeroi(agora: number) {
    if (!pronta(folhaDoHeroi)) return
    const d = desenhoDoHeroi
    const andando = !reduzido && Math.hypot(heroi.destino - heroi.x, heroi.destinoY - heroi.y) >= 1
    const q = reduzido ? 0 : Math.floor(agora / 140) % d.parado.quadros
    const escala = d.escala * 0.75
    sombra(heroi.x, heroi.y, 34)
    contexto.save()
    contexto.translate(Math.round(heroi.x), Math.round(heroi.y - (andando ? Math.abs(Math.sin(agora / 90)) * 7 : 0)))
    contexto.scale((heroi.direita === !d.espelhado ? 1 : -1) * escala, escala)
    contexto.drawImage(folhaDoHeroi, q * d.largura, 0, d.largura, d.altura, -d.centro, -d.pes, d.largura, d.altura)
    contexto.restore()
  }

  function escreverNome(b: Bicho, agora: number) {
    const alto = limites(b).cima
    const y = Math.max(74, alto - 26)
    contexto.font = `700 30px ${fonte}`
    contexto.textAlign = 'center'
    contexto.lineJoin = 'round'
    const meia = contexto.measureText(b.nome).width / 2 + 10
    const x = Math.min(LARGURA_DO_PALCO - meia, Math.max(meia, b.x))
    contexto.lineWidth = 9; contexto.strokeStyle = '#24121c'; contexto.strokeText(b.nome, x, y)
    contexto.fillStyle = '#ffe9b8'; contexto.fillText(b.nome, x, y)
    const desce = y + 9 + (reduzido ? 0 : Math.sin(agora / 180) * 3)
    contexto.beginPath(); contexto.moveTo(b.x - 11, desce); contexto.lineTo(b.x + 11, desce); contexto.lineTo(b.x, desce + 12); contexto.closePath()
    contexto.lineWidth = 6; contexto.stroke(); contexto.fill()
  }

  function desenhar(agora: number) {
    quadro = requestAnimationFrame(desenhar)
    const segundos = Math.min(0.1, (agora - anterior) / 1000)
    anterior = agora
    mover(agora, segundos)
    contexto.imageSmoothingEnabled = false
    contexto.clearRect(0, 0, LARGURA_DO_PALCO, ALTURA_DO_PALCO)
    if (pronta(fundo)) contexto.drawImage(fundo, 0, 0, LARGURA_DO_PALCO, ALTURA_DO_PALCO)
    if (marca && agora - marca.inicio < 500) {
      const p = (agora - marca.inicio) / 500
      contexto.strokeStyle = `rgba(255, 233, 184, ${1 - p})`; contexto.lineWidth = 4
      contexto.beginPath(); contexto.ellipse(marca.x, marca.y, 12 + (reduzido ? 12 : p * 20), 5 + (reduzido ? 5 : p * 8), 0, 0, Math.PI * 2); contexto.stroke()
    }
    const camadas = [
      ...objetos.map(o => ({ y: o.y, fazer: () => desenharObjeto(o, agora) })),
      ...bichos.map(b => ({ y: b.y, fazer: () => desenharBicho(b, agora) })),
      { y: heroi.y + 0.5, fazer: () => desenharHeroi(agora) },
    ].toSorted((a, b) => a.y - b.y)
    for (const camada of camadas) camada.fazer()
    lascas = lascas.filter(l => agora - l.inicio < 800)
    for (const l of lascas) {
      const t = (agora - l.inicio) / 1000
      contexto.globalAlpha = 1 - t / 0.8
      contexto.fillStyle = l.cor
      contexto.fillRect(Math.round(l.x + l.vx * t), Math.round(l.y + l.vy * t + 320 * t * t), l.tamanho, l.tamanho)
      contexto.globalAlpha = 1
    }
    const alvo = bichos.find(b => b.id === escolhida)
    if (alvo) escreverNome(alvo, agora)
  }
  selecionar(selecionada)
  quadro = requestAnimationFrame(desenhar)

  return {
    selecionar,
    destruir() {
      cancelAnimationFrame(quadro)
      tela.removeEventListener('click', tocar)
      tela.removeEventListener('mousemove', apontar)
    },
  }
}
