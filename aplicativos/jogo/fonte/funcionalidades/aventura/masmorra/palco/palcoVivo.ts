/**
 * @file Sala jogável em Phaser. Mostra o que o domínio já decidiu e avisa quais alvos o jogador tocou;
 * não calcula dano, saque nem rotas. Tudo o que se toca aqui também existe em botões na página.
 */
import type Phaser from 'phaser'
import { obterLugarDoInimigo, type EntradaDoRegistroDeCombate, type IdDaClasseDoPersonagem, type PontoDeBusca, type ResultadoDeCombate } from '@paralaxe/dominio'
import { lerNomeDaSituacao } from '@/compartilhado/apresentacao/acontecimentos'
import { MAGIAS, obterMagia, QUADRO_DA_MAGIA, type Magia } from '@/compartilhado/apresentacao/magias'
import { buscarCaminho, type Casa } from '@/terceiros/rot-js/buscaDeCaminho'
import {
  CASA, casaAoLado, criarPassagem, LINHA_DO_PROTETOR, LINHAS_DE_INIMIGOS, obterFolhaDoInimigo, PONTOS_DE_BUSCA, quadrosDosObjetos as Q, TEMAS_DAS_SALAS,
  type DisposicaoDaSala,
} from './disposicaoDaSala'

export type AlvoDoPalco = { tipo: 'foco' } | { tipo: 'busca'; ponto: PontoDeBusca } | { tipo: 'porta'; id: string }
export interface ConfiguracaoDaSala {
  id: string
  disposicao: DisposicaoDaSala
  classe: IdDaClasseDoPersonagem
  idDoInimigo: string | null
  resolvida: boolean
  protetorMorto: boolean
  portasTrancadas: readonly string[]
  alagada: boolean
  comMira: boolean
}
/** Mudanças visíveis ao resolver a sala. */
export interface DesfechoDaSala { ponto: PontoDeBusca | null; texto: string | null; bom: boolean; diferencaDeVida: number; alagada: boolean }
export interface ControleDoPalco {
  montar: (configuracao: ConfiguracaoDaSala) => void
  resolver: (desfecho: DesfechoDaSala) => void
  marcarPorta: (id: string | null) => void
  protetorCaiu: () => void
  iniciarLuta: () => void
  acontecer: (entrada: EntradaDoRegistroDeCombate, velocidade: number) => void
  ameacar: (perto: boolean) => void
  encerrarLuta: (resultado: ResultadoDeCombate) => void
}

const ESCALA = 4
const PASTA = '/arte/masmorra/'
const CLASSES: readonly IdDaClasseDoPersonagem[] = ['guerreiro', 'cacador', 'mago', 'acolito', 'ladino', 'errante']
const CORES = { dano: '#ffd9a8', critico: '#ffb52e', sofrido: '#ff7b6b', cura: '#8fe39a', calmo: '#c8d6e6', guarda: '#8ff5e6' }
/** Linha da Mira na folha dos heróis, depois das seis classes. */
const BASE_DA_MIRA = CLASSES.length * 16
/** Na luta ela fica atrás do herói, mais ao fundo. */
const POSTO_DA_MIRA = { x: 68, y: 86 }
const centro = (casa: Casa) => ({ x: casa.x * CASA + CASA / 2, y: (casa.y + 1) * CASA })
const PORTAO: Casa = { x: 7, y: 7 }

export function carregarPalco(cena: Phaser.Scene) {
  for (const tema of TEMAS_DAS_SALAS) cena.load.image(`sala-${tema}`, `${PASTA}sala-${tema}.png`)
  cena.load.spritesheet('herois', `${PASTA}herois.png`, { frameWidth: 32, frameHeight: 32 })
  cena.load.spritesheet('inimigos', `${PASTA}inimigos.png`, { frameWidth: 48, frameHeight: 48 })
  cena.load.spritesheet('inimigos-mosteiro', `${PASTA}inimigos-mosteiro.png`, { frameWidth: 48, frameHeight: 48 })
  cena.load.spritesheet('comporta', `${PASTA}comporta.png`, { frameWidth: 32, frameHeight: 32 })
  cena.load.spritesheet('agua', `${PASTA}agua.png`, { frameWidth: 240, frameHeight: 104 })
  cena.load.spritesheet('objetos', `${PASTA}objetos.png`, { frameWidth: 16, frameHeight: 16 })
  for (const [magia, { arquivo, largura, altura }] of Object.entries(MAGIAS)) cena.load.spritesheet(`magia-${magia}`, arquivo, { frameWidth: largura, frameHeight: altura })
}

export function criarPalcoVivo(cena: Phaser.Scene, aoTocar: (alvo: AlvoDoPalco) => void, reduzido: boolean): ControleDoPalco {
  const camera = cena.cameras.main
  camera.setZoom(ESCALA).centerOn(120, 72)
  const fonte = getComputedStyle(document.body).fontFamily
  let sala: ConfiguracaoDaSala | null = null
  let heroi!: Phaser.GameObjects.Sprite
  let mira: Phaser.GameObjects.Sprite | null = null
  let foco: Phaser.GameObjects.Sprite | null = null
  let linhaDoHeroi = 0
  let linhaDoInimigo = 0
  let casaDoHeroi: Casa = PORTAO
  let passavel: (x: number, y: number) => boolean = () => false
  let pontos: Phaser.GameObjects.Sprite[] = []
  let portas = new Map<string, Phaser.GameObjects.Sprite>()
  let estacas: Phaser.GameObjects.Sprite[] = []
  let marcas: Phaser.GameObjects.GameObject[] = []
  let marcaDaPorta: Phaser.GameObjects.Sprite | null = null
  let alerta: Phaser.GameObjects.Text | null = null
  let agua: Phaser.GameObjects.Sprite | null = null
  let emLuta = false
  /** A queda já começou: retornos de pose ainda agendados não podem levantar quem caiu. */
  let caiu = false
  let ultimaVida: number | null = null
  let caminhada = 0

  const quadroDoHeroi = (q: number) => linhaDoHeroi * 16 + q
  const quadroDoInimigo = (q: number) => linhaDoInimigo * 16 + q

  function repetir(sprite: Phaser.GameObjects.Sprite, quadros: readonly number[], porSegundo: number, vezes = -1) {
    const textura = sprite.texture.key
    const chave = `${textura}:${quadros.join('-')}:${porSegundo}:${vezes}`
    if (!cena.anims.exists(chave)) cena.anims.create({ key: chave, frames: quadros.map(frame => ({ key: textura, frame })), frameRate: porSegundo, repeat: vezes })
    sprite.play(chave)
  }
  const mostrar = (sprite: Phaser.GameObjects.Sprite, quadro: number) => { sprite.anims.stop(); sprite.setFrame(quadro) }
  const parar = (sprite: Phaser.GameObjects.Sprite, base: number) => {
    if (reduzido) mostrar(sprite, base)
    else repetir(sprite, [0, 1, 2, 3].map(q => base + q), 4)
  }
  /** Linha da segunda fase, quando o inimigo da sala é um chefe. */
  function obterLinhaDaSegundaFase() {
    const id = sala?.idDoInimigo
    const fases = id ? obterLugarDoInimigo(id).chefe.fases : []
    return id && id === fases[0] ? LINHAS_DE_INIMIGOS[fases[1]!] ?? null : null
  }
  /** Dentro da água, os pés somem; o recorte acompanha a troca de quadros. */
  function molhar(sprite: Phaser.GameObjects.Sprite, pes: number) {
    if (agua) sprite.setCrop(0, 0, sprite.width, sprite.height - pes)
    else sprite.setCrop()
  }
  const animar = (opcoes: Phaser.Types.Tweens.TweenBuilderConfig) => cena.tweens.add(opcoes)
  const depois = (ms: number, acao: () => void) => cena.time.delayedCall(reduzido ? 0 : ms, acao)
  const tremer = (forca: number, ms = 120) => { if (!reduzido) camera.shake(ms, forca) }

  function escrever(x: number, y: number, texto: string, cor: string, tamanho = 8) {
    const item = cena.add.text(x, y, texto, { fontFamily: fonte, fontSize: `${tamanho * ESCALA}px`, fontStyle: 'bold', color: cor, stroke: '#140f1c', strokeThickness: 7 })
      .setOrigin(0.5).setScale(1 / ESCALA).setDepth(900)
    animar({ targets: item, y: y - (reduzido ? 0 : 16), alpha: { from: 1, to: 0 }, duration: 1000, ease: 'Quad.easeIn', onComplete: () => item.destroy() })
  }

  function faiscas(x: number, y: number, cor: number, quantidade = 8) {
    if (reduzido) return
    for (let i = 0; i < quantidade; i++) {
      const angulo = (i / quantidade) * Math.PI * 2 + 0.4
      const ponto = cena.add.rectangle(x, y, 2, 2, cor).setDepth(800)
      animar({ targets: ponto, x: x + Math.cos(angulo) * (10 + i % 3 * 5), y: y + Math.sin(angulo) * (8 + i % 2 * 6), alpha: 0, duration: 320 + i % 3 * 90, ease: 'Quad.easeOut', onComplete: () => ponto.destroy() })
    }
  }

  function marcar(x: number, y: number) {
    const marca = cena.add.sprite(x, y, 'objetos', Q.mira).setDepth(700).setAlpha(0.85)
    if (!reduzido) animar({ targets: marca, scale: { from: 1.25, to: 1.5 }, alpha: { from: 0.9, to: 0.4 }, duration: 700, yoyo: true, repeat: -1 })
    else marca.setScale(1.3)
    marcas.push(marca)
    return marca
  }
  const limparMarcas = () => { for (const marca of marcas) { cena.tweens.killTweensOf(marca); marca.destroy() } marcas = []; marcaDaPorta = null }

  /** Ela acompanha o herói de perto, sem disputar a mesma casa. */
  function acompanhar(destino: Casa, duracao: number) {
    if (!mira) return
    const quem = mira
    const { x, y } = centro(destino)
    const para = { x: x + (x > 32 ? -13 : 13), y: y - 3 }
    cena.tweens.killTweensOf(quem)
    if (reduzido) { quem.setPosition(para.x, para.y).setDepth(para.y); return }
    if (Math.abs(para.x - quem.x) > 2) quem.setFlipX(para.x < quem.x)
    repetir(quem, [4, 5, 6, 7].map(q => BASE_DA_MIRA + q), 10)
    animar({ targets: quem, ...para, duration: duracao, onUpdate: () => quem.setDepth(quem.y), onComplete: () => { quem.setFlipX(false); parar(quem, BASE_DA_MIRA) } })
  }

  /** Caminha casa a casa; um novo toque substitui o destino anterior. */
  function andar(destino: Casa, aoChegar?: () => void) {
    const vez = ++caminhada
    const caminho = buscarCaminho(casaDoHeroi, destino, passavel).slice(1)
    if (!caminho.length) { if (destino.x === casaDoHeroi.x && destino.y === casaDoHeroi.y) aoChegar?.(); return }
    acompanhar(destino, caminho.length * 125 + 120)
    if (reduzido) {
      casaDoHeroi = destino
      heroi.setPosition(centro(destino).x, centro(destino).y).setDepth(centro(destino).y)
      aoChegar?.()
      return
    }
    cena.tweens.killTweensOf(heroi)
    repetir(heroi, [4, 5, 6, 7].map(quadroDoHeroi), 10)
    const passo = () => {
      if (vez !== caminhada) return
      const casa = caminho.shift()
      if (!casa) { parar(heroi, quadroDoHeroi(0)); aoChegar?.(); return }
      const para = centro(casa)
      if (casa.x !== casaDoHeroi.x) heroi.setFlipX(casa.x < casaDoHeroi.x)
      casaDoHeroi = casa
      animar({ targets: heroi, x: para.x, y: para.y, duration: 125, onUpdate: () => heroi.setDepth(heroi.y), onComplete: passo })
    }
    passo()
  }

  const casaDaPorta = (id: string): Casa => ({ x: sala!.disposicao.portas.find(p => p.id === id)?.x ?? 7, y: 2 })

  function alvosVisiveis(): Array<{ alvo: AlvoDoPalco; x: number; y: number; casa: Casa | null }> {
    if (!sala || emLuta) return []
    const lista: ReturnType<typeof alvosVisiveis> = sala.disposicao.portas.map(porta => (
      { alvo: { tipo: 'porta', id: porta.id }, x: porta.x * CASA + 8, y: 18, casa: { x: porta.x, y: 2 } }))
    if (sala.resolvida) return lista
    if (foco && sala.disposicao.foco !== 'armadilha') lista.push({ alvo: { tipo: 'foco' }, x: foco.x, y: foco.y - 12, casa: casaAoLado({ x: 7, y: 4 }, casaDoHeroi, passavel) })
    if (sala.disposicao.temBusca) PONTOS_DE_BUSCA.forEach(({ casa }, i) => lista.push({ alvo: { tipo: 'busca', ponto: i as PontoDeBusca }, x: centro(casa).x, y: centro(casa).y - 8, casa: casaAoLado(casa, casaDoHeroi, passavel) }))
    return lista
  }

  const alvoEm = (x: number, y: number) => alvosVisiveis().map(item => ({ item, d: Math.hypot(item.x - x, item.y - y) })).filter(({ d }) => d <= 17).sort((a, b) => a.d - b.d)[0]?.item
  /** Em toque, as coordenadas de mundo do ponteiro só são atualizadas depois; por isso são calculadas aqui. */
  const pontoNaSala = (p: Phaser.Input.Pointer) => camera.getWorldPoint(p.x, p.y)
  cena.input.on('pointermove', (p: Phaser.Input.Pointer) => cena.input.setDefaultCursor(alvoEm(pontoNaSala(p).x, pontoNaSala(p).y) ? 'pointer' : 'default'))
  cena.input.on('pointerup', (p: Phaser.Input.Pointer) => {
    if (!sala || emLuta || p.getDistance() > 24) return
    const { x, y } = pontoNaSala(p)
    const alvo = alvoEm(x, y)
    if (alvo) {
      const id = sala.id
      const tocar = () => { if (sala?.id === id && !emLuta) aoTocar(alvo.alvo) }
      if (alvo.casa && buscarCaminho(casaDoHeroi, alvo.casa, passavel).length) andar(alvo.casa, tocar)
      else tocar()
      return
    }
    const casa = { x: Math.floor(x / CASA), y: Math.floor(y / CASA) }
    if (!passavel(casa.x, casa.y)) return
    const marcaDoPasso = cena.add.sprite(centro(casa).x, centro(casa).y - 8, 'objetos', Q.mira).setAlpha(0.7).setDepth(1)
    animar({ targets: marcaDoPasso, alpha: 0, scale: 0.6, duration: 450, onComplete: () => marcaDoPasso.destroy() })
    andar(casa)
  })

  function abrirPortas() {
    if (!sala) return
    for (const [id, porta] of portas) {
      const trancada = sala.portasTrancadas.includes(id)
      porta.setFrame(trancada ? Q.portaTrancada : Q.portaAberta)
      if (!trancada) marcar(porta.x, 18)
    }
  }

  function posicionarParaLuta() {
    casaDoHeroi = { x: 5, y: 5 }
    caminhada++
    cena.tweens.killTweensOf(heroi)
    heroi.setFlipX(false).setDepth(96)
    const chegar = () => parar(heroi, quadroDoHeroi(0))
    if (reduzido) { heroi.setPosition(88, 96); chegar() }
    else { repetir(heroi, [4, 5, 6, 7].map(quadroDoHeroi), 12); animar({ targets: heroi, x: 88, y: 96, duration: 520, onComplete: chegar }) }
    if (mira) {
      const quem = mira
      cena.tweens.killTweensOf(quem)
      quem.setFlipX(false).setDepth(POSTO_DA_MIRA.y)
      if (reduzido) quem.setPosition(POSTO_DA_MIRA.x, POSTO_DA_MIRA.y)
      else { repetir(quem, [4, 5, 6, 7].map(q => BASE_DA_MIRA + q), 12); animar({ targets: quem, ...POSTO_DA_MIRA, duration: 560, onComplete: () => parar(quem, BASE_DA_MIRA) }) }
    }
    if (foco) { foco.setDepth(96); if (reduzido) foco.setPosition(146, 98); else animar({ targets: foco, x: 146, y: 98, duration: 420, ease: 'Quad.easeOut' }) }
    if (reduzido) camera.setZoom(ESCALA * 1.45).centerOn(118, 78)
    else { camera.zoomTo(ESCALA * 1.45, 520, 'Sine.easeInOut'); camera.pan(118, 78, 520, 'Sine.easeInOut') }
  }

  const limparAlerta = () => { if (alerta) { cena.tweens.killTweensOf(alerta); alerta.destroy(); alerta = null } }

  /** Lida na hora de voltar à pose: o chefe pode ter mudado de fase nesse meio-tempo. */
  const baseAtual = (sprite: Phaser.GameObjects.Sprite) => sprite === heroi ? quadroDoHeroi(0) : sprite === mira ? BASE_DA_MIRA : quadroDoInimigo(0)

  /** Golpe em três poses, com o impacto no instante exato do registro. */
  function golpear(sprite: Phaser.GameObjects.Sprite, base: number, sentido: number, velocidade: number) {
    const x = sprite === heroi ? 88 : sprite === mira ? POSTO_DA_MIRA.x : 146
    cena.tweens.killTweensOf(sprite)
    mostrar(sprite, base + 9)
    sprite.setX(x + (reduzido ? 0 : sentido * 9))
    if (!reduzido) animar({ targets: sprite, x, duration: 300 / velocidade, ease: 'Quad.easeOut' })
    cena.time.delayedCall(130 / velocidade, () => { if (sprite.active && emLuta && !caiu) sprite.setFrame(baseAtual(sprite) + 10) })
    cena.time.delayedCall(260 / velocidade, () => { if (sprite.active && emLuta && !caiu) parar(sprite, baseAtual(sprite)) })
  }
  function sofrer(sprite: Phaser.GameObjects.Sprite, base: number, velocidade: number) {
    if (reduzido) return
    mostrar(sprite, base + 12)
    cena.time.delayedCall(90 / velocidade, () => { if (sprite.active && emLuta && !caiu) parar(sprite, baseAtual(sprite)) })
  }
  function lancarProjetil(quadro: number, x = 100, y = 88) {
    if (reduzido) return
    const projetil = cena.add.sprite(x, y, 'objetos', quadro).setDepth(300)
    animar({ targets: projetil, x: 142, y: 88, duration: 90, onComplete: () => projetil.destroy() })
  }

  function mostrarMagia(magia: Magia, x: number, velocidade: number) {
    const { quadros, forte, noChao, escala } = MAGIAS[magia]
    const sprite = cena.add.sprite(x, noChao ? 100 : 80, `magia-${magia}`, forte).setOrigin(0.5, noChao ? 1 : 0.5).setScale(escala).setDepth(600)
    if (reduzido) { animar({ targets: sprite, alpha: { from: 0.8, to: 0 }, duration: 400 / velocidade, onComplete: () => sprite.destroy() }); return }
    repetir(sprite, Array.from({ length: quadros }, (_, q) => q), Math.round(1000 / QUADRO_DA_MAGIA * velocidade), 0)
    sprite.once('animationcomplete', () => sprite.destroy())
  }

  return {
    montar(configuracao) {
      cena.tweens.killAll(); cena.time.removeAllEvents(); cena.children.removeAll(true)
      marcas = []; marcaDaPorta = null; alerta = null; agua = null; emLuta = false; ultimaVida = null; caminhada++
      sala = configuracao
      const { disposicao, resolvida } = sala
      passavel = criarPassagem(disposicao, resolvida)
      linhaDoHeroi = Math.max(0, CLASSES.indexOf(sala.classe))
      camera.resetFX().setZoom(ESCALA).centerOn(120, 72)
      if (!reduzido) camera.fadeIn(260, 8, 8, 18)

      cena.add.image(0, 0, `sala-${disposicao.tema}`).setOrigin(0).setDepth(-10)
      if (sala.alagada) {
        agua = cena.add.sprite(0, 32, 'agua', 0).setOrigin(0).setDepth(1)
        if (!reduzido) repetir(agua, [0, 1, 2, 3], 3)
      }
      for (const x of [38, 202]) {
        const luz = cena.add.circle(x, 16, 20, 0xffa040, 0.12).setDepth(2)
        const tocha = cena.add.sprite(x, 16, 'objetos', Q.tocha[0]).setDepth(3)
        if (!reduzido) { repetir(tocha, Q.tocha, 8); animar({ targets: luz, scale: 1.2, alpha: 0.2, duration: 420, yoyo: true, repeat: -1 }) }
      }
      if (!reduzido) for (let i = 0; i < 12; i++) { // poeira e respingos em suspensão
        const grao = cena.add.rectangle(12 + (i * 83) % 216, 40 + (i * 37) % 90, 1, 1, disposicao.tema === 'patio' || disposicao.tema === 'claustro' || disposicao.tema === 'cripta' || disposicao.tema === 'nave' ? 0x9cc4dc : 0xe0a070, 0.5).setDepth(400)
        animar({ targets: grao, y: grao.y - 14 + (i % 3) * 14, x: grao.x + 8, alpha: 0, duration: 2200 + i * 170, repeat: -1, delay: i * 140 })
      }
      portas = new Map(disposicao.portas.map(porta => [porta.id, cena.add.sprite(porta.x * CASA + 8, 32, 'objetos', Q.portaFechada).setOrigin(0.5, 1).setScale(2).setDepth(4)]))

      pontos = disposicao.temBusca ? PONTOS_DE_BUSCA.map(({ casa, quadro }) => cena.add.sprite(centro(casa).x, centro(casa).y, 'objetos', resolvida ? Q.vasculhado : quadro).setOrigin(0.5, 1).setDepth(centro(casa).y)) : []
      estacas = []
      foco = null
      const meio = centro({ x: 7, y: 4 })
      if (disposicao.foco === 'inimigo' || disposicao.foco === 'protetor') {
        linhaDoInimigo = disposicao.foco === 'protetor' ? LINHA_DO_PROTETOR : LINHAS_DE_INIMIGOS[sala.idDoInimigo ?? ''] ?? 0
        const caido = disposicao.foco === 'inimigo' ? resolvida : sala.protetorMorto
        foco = cena.add.sprite(meio.x, meio.y, obterFolhaDoInimigo(sala.idDoInimigo), quadroDoInimigo(caido ? 15 : 0)).setOrigin(0.5, 1).setDepth(caido ? 5 : meio.y)
        if (disposicao.foco === 'inimigo' && resolvida && obterLinhaDaSegundaFase() !== null) foco.setFrame(obterLinhaDaSegundaFase()! * 16 + 15)
        if (!caido) { parar(foco, quadroDoInimigo(0)); molhar(foco, 3) }
      } else if (disposicao.foco === 'bau' || disposicao.foco === 'altar' || disposicao.foco === 'evento') {
        // O objeto do evento não muda depois da escolha: um soldado caído não vira um baú aberto.
        const quadro = disposicao.foco === 'evento' ? disposicao.quadroDoEvento ?? Q.bauDeCouro : disposicao.foco === 'bau' ? (resolvida ? Q.bauAberto : Q.bauFechado) : (resolvida ? Q.altarUsado : Q.altar)
        foco = disposicao.comporta ? cena.add.sprite(meio.x, meio.y, 'comporta', 0).setOrigin(0.5, 1).setDepth(meio.y)
          : cena.add.sprite(meio.x, meio.y, 'objetos', quadro).setOrigin(0.5, 1).setScale(2).setDepth(meio.y)
        if (disposicao.foco === 'altar' && !resolvida && !reduzido) { const aura = cena.add.circle(meio.x, meio.y - 22, 16, 0x34c8be, 0.16).setDepth(meio.y - 1); animar({ targets: aura, scale: 1.4, alpha: 0.05, duration: 1100, yoyo: true, repeat: -1 }) }
      } else if (disposicao.foco === 'armadilha') {
        for (const y of [4, 5]) for (let x = 1; x <= 13; x++) {
          const estaca = cena.add.sprite(x * CASA, y * CASA, 'objetos', Q.estacas[0]).setOrigin(0).setDepth(6)
          if (!resolvida && !reduzido) repetir(estaca, [4, 4, 4, 5, 6, 6, 6, 7], 5)
          estacas.push(estaca)
        }
      }

      casaDoHeroi = resolvida ? { x: 7, y: disposicao.foco === 'armadilha' ? 3 : 6 } : PORTAO
      const lugar = centro(casaDoHeroi)
      heroi = cena.add.sprite(lugar.x, lugar.y, 'herois', quadroDoHeroi(0)).setOrigin(0.5, 1).setDepth(lugar.y)
      parar(heroi, quadroDoHeroi(0))
      molhar(heroi, 3)
      mira = null
      if (sala.comMira) {
        mira = cena.add.sprite(lugar.x - 13, lugar.y - 3, 'herois', BASE_DA_MIRA).setOrigin(0.5, 1).setDepth(lugar.y - 3)
        parar(mira, BASE_DA_MIRA); molhar(mira, 3)
        if (!resolvida && !reduzido) { mira.setY(156); acompanhar(casaDoHeroi, 460) }
      }
      if (!resolvida && !reduzido) { heroi.setY(150); repetir(heroi, [4, 5, 6, 7].map(quadroDoHeroi), 10); animar({ targets: heroi, y: lugar.y, duration: 380, onComplete: () => parar(heroi, quadroDoHeroi(0)) }) }

      if (resolvida) abrirPortas()
      else for (const { alvo, x, y } of alvosVisiveis()) if (alvo.tipo !== 'porta') marcar(x, y)
    },

    resolver({ ponto, texto, bom, diferencaDeVida, alagada }) {
      if (!sala || sala.resolvida) return
      const { foco: tipo, portas: saidas } = sala.disposicao
      sala = { ...sala, resolvida: true }
      if (agua && !alagada) { // a comporta abriu: a água desce e o piso aparece
        const descendo = agua
        agua = null
        animar({ targets: descendo, alpha: 0, y: reduzido ? 32 : 44, duration: reduzido ? 1 : 1400, ease: 'Sine.easeIn', onComplete: () => { descendo.destroy(); molhar(heroi, 0); if (mira) molhar(mira, 0) } })
        if (sala.disposicao.comporta && foco && !reduzido) repetir(foco, [0, 1, 2, 3], 8, 4)
        tremer(0.003, 900)
      }
      const terminar = () => { passavel = criarPassagem(sala!.disposicao, true); limparMarcas(); abrirPortas() }
      const dizer = (x: number, y: number) => {
        if (texto) escrever(x, y, texto, bom ? CORES.cura : CORES.calmo, 7)
        if (diferencaDeVida < 0) { escrever(heroi.x, heroi.y - 30, String(diferencaDeVida), CORES.sofrido, 9); tremer(0.006) }
      }
      if (tipo === 'inimigo') {
        if (emLuta) { // volta da câmera da luta
          emLuta = false
          if (reduzido) camera.setZoom(ESCALA).centerOn(120, 72)
          else { camera.zoomTo(ESCALA, 400, 'Sine.easeInOut'); camera.pan(120, 72, 400, 'Sine.easeInOut') }
          parar(heroi, quadroDoHeroi(0))
          if (mira) { mira.setAlpha(1); acompanhar(casaDoHeroi, 400) }
        }
        terminar()
      } else if (tipo === 'armadilha') {
        for (const estaca of estacas) mostrar(estaca, diferencaDeVida < 0 ? Q.estacas[2] : Q.estacas[0])
        passavel = criarPassagem(sala.disposicao, true)
        andar({ x: saidas[0]?.x ?? 7, y: 3 }, () => { for (const estaca of estacas) estaca.setFrame(Q.estacas[0]); terminar() })
        depois(260, () => dizer(heroi.x, heroi.y - 38))
      } else {
        limparMarcas()
        const alvo = ponto === null ? foco : pontos[ponto] ?? null
        if (alvo && sala.disposicao.foco !== 'protetor') {
          if (ponto !== null) alvo.setFrame(Q.vasculhado)
          else if (tipo !== 'evento') alvo.setFrame(tipo === 'altar' ? Q.altarUsado : Q.bauAberto)
          faiscas(alvo.x, alvo.y - 12, tipo === 'altar' ? 0x8ff5e6 : 0xffc85a, 12)
          if (tipo === 'altar') faiscas(heroi.x, heroi.y - 12, 0x8fe39a, 10)
          dizer(alvo.x, alvo.y - 26)
        }
        terminar()
      }
    },

    marcarPorta(id) {
      if (marcaDaPorta) { cena.tweens.killTweensOf(marcaDaPorta); marcaDaPorta.destroy(); marcaDaPorta = null }
      const porta = id ? portas.get(id) : null
      if (!id || !porta || !sala?.resolvida) return
      marcaDaPorta = cena.add.sprite(porta.x, 18, 'objetos', Q.mira).setScale(2.2).setTint(0xffb52e).setDepth(701)
      if (casaDoHeroi.x !== casaDaPorta(id).x || casaDoHeroi.y !== 2) andar(casaDaPorta(id))
    },

    protetorCaiu() {
      if (!foco || !sala) return
      sala = { ...sala, protetorMorto: true }
      golpear(heroi, quadroDoHeroi(0), 1, 1)
      if (reduzido) mostrar(foco, quadroDoInimigo(15))
      else repetir(foco, [12, 13, 14, 15].map(quadroDoInimigo), 6, 0)
    },

    iniciarLuta() {
      if (!sala || !foco) return
      emLuta = true; caiu = false; ultimaVida = null
      limparMarcas(); cena.input.setDefaultCursor('default')
      posicionarParaLuta()
    },

    acontecer(entrada, velocidade) {
      if (!emLuta || !foco) return
      const vida = entrada.estado?.vida ?? null
      const cura = vida !== null && ultimaVida !== null ? Math.round(vida - ultimaVida) : 0
      if (vida !== null) ultimaVida = vida
      const magia = obterMagia(entrada)
      if (magia) mostrarMagia(magia, entrada.agente === 'jogador' ? 146 : 88, velocidade)
      const erra = /\berra\.$/.test(entrada.mensagem)
      if (entrada.agente === 'jogador') {
        if (entrada.tipo === 'interromper') { limparAlerta(); escrever(146, 44, 'Interrompido!', CORES.guarda, 8); sofrer(foco, quadroDoInimigo(0), velocidade) }
        else if (entrada.tipo === 'guarda') {
          const perfeita = entrada.mensagem.startsWith('Guarda perfeita')
          const escudo = cena.add.sprite(100, 84, 'objetos', Q.guarda).setDepth(500).setScale(perfeita ? 1.6 : 1)
          animar({ targets: escudo, alpha: 0, scale: perfeita ? 2.6 : 1.3, duration: 600 / velocidade, ease: 'Quad.easeIn', onComplete: () => escudo.destroy() })
          if (perfeita) { escrever(96, 50, 'Perfeita!', CORES.guarda, 11); faiscas(104, 82, 0x8ff5e6, 14); tremer(0.008, 160) }
        } else if (entrada.dano || erra) {
          if (sala?.classe === 'cacador') lancarProjetil(Q.flecha)
          else if (sala?.classe === 'mago') lancarProjetil(Q.magia)
          golpear(heroi, quadroDoHeroi(0), 1, velocidade)
          if (entrada.dano) {
            sofrer(foco, quadroDoInimigo(0), velocidade)
            escrever(146 + (Math.round(entrada.instanteEmSegundos * 10) % 5) * 4 - 8, 52, `${entrada.dano}${entrada.critico ? '!' : ''}`, entrada.critico ? CORES.critico : CORES.dano, entrada.critico ? 13 : 9)
            faiscas(140, 76, entrada.critico ? 0xffb52e : 0xffe0b0, entrada.critico ? 12 : 6)
            if (entrada.critico) tremer(0.006)
          } else escrever(146, 52, 'errou', CORES.calmo, 7)
        } else faiscas(88, 82, 0x8ff5e6, 10)
        if (cura > 0) escrever(88, 54, `+${cura}`, CORES.cura, 9)
      } else if (entrada.agente === 'parceira') {
        if (!mira) return
        if (entrada.tipo === 'postura') { // recua: sai do alcance, sem cair
          const quem = mira
          cena.tweens.killTweensOf(quem); quem.setFlipX(true)
          escrever(POSTO_DA_MIRA.x, 44, 'recuou', CORES.calmo, 8)
          if (reduzido) { quem.setAlpha(0.4); return }
          repetir(quem, [4, 5, 6, 7].map(q => BASE_DA_MIRA + q), 10)
          animar({ targets: quem, x: 36, alpha: 0.4, duration: 700 / velocidade, onComplete: () => parar(quem, BASE_DA_MIRA) })
          return
        }
        lancarProjetil(Q.flecha, 80, 80)
        golpear(mira, BASE_DA_MIRA, 1, velocidade)
        if (entrada.dano) {
          sofrer(foco, quadroDoInimigo(0), velocidade)
          escrever(162, 60, `${entrada.dano}${entrada.critico ? '!' : ''}`, entrada.critico ? CORES.critico : CORES.dano, entrada.critico ? 11 : 8)
          faiscas(140, 76, 0xc8d6e6, entrada.critico ? 10 : 4)
        } else escrever(162, 60, 'errou', CORES.calmo, 6)
      } else if (entrada.agente === 'inimigo') {
        if (entrada.tipo === 'avisoDeAtaque') {
          limparAlerta(); mostrar(foco, quadroDoInimigo(8))
          alerta = cena.add.text(146, 40, '!', { fontFamily: fonte, fontSize: `${16 * ESCALA}px`, fontStyle: 'bold', color: '#ff5f4c', stroke: '#140f1c', strokeThickness: 8 }).setOrigin(0.5).setScale(1 / ESCALA).setDepth(901)
          if (!reduzido) animar({ targets: alerta, scale: 1.35 / ESCALA, duration: 170, yoyo: true, repeat: -1 })
        } else if (entrada.tipo === 'postura') {
          const escudo = cena.add.sprite(134, 82, 'objetos', Q.guarda).setTint(0xc0ccdc).setDepth(500)
          animar({ targets: escudo, alpha: 0, scale: 1.8, duration: 800 / velocidade, onComplete: () => escudo.destroy() })
        } else {
          limparAlerta(); golpear(foco, quadroDoInimigo(0), -1, velocidade)
          if (entrada.alvo === 'parceira') {
            if (entrada.dano && mira) { sofrer(mira, BASE_DA_MIRA, velocidade); faiscas(POSTO_DA_MIRA.x, 76, 0xff7b6b, 6) }
            escrever(POSTO_DA_MIRA.x, 50, entrada.dano ? `-${entrada.dano}` : 'esquivou', entrada.dano ? CORES.sofrido : CORES.calmo, entrada.dano ? 8 : 6)
          } else if (entrada.dano) {
            sofrer(heroi, quadroDoHeroi(0), velocidade); escrever(84, 56, `-${entrada.dano}`, CORES.sofrido, 9); faiscas(92, 82, 0xff7b6b, 7)
            tremer(entrada.tipo === 'habilidade' ? 0.01 : 0.004)
          } else escrever(84, 56, 'esquivou', CORES.calmo, 7)
        }
      } else if (entrada.tipo === 'resultado' && entrada.mensagem.includes('Fase 2')) {
        limparAlerta(); linhaDoInimigo = obterLinhaDaSegundaFase() ?? linhaDoInimigo
        parar(foco, quadroDoInimigo(0)); escrever(146, 44, /Fase 2 — (.+?)\.?$/.exec(entrada.mensagem)?.[1] ?? 'Fase 2', CORES.sofrido, 11); faiscas(146, 72, 0xff5f4c, 18)
        if (!reduzido) { camera.flash(260, 236, 70, 56); tremer(0.014, 420) }
      } else if (entrada.tipo === 'situacao' && entrada.alvo === 'inimigo') {
        escrever(146, 40, entrada.dano ? `${entrada.dano}` : lerNomeDaSituacao(entrada.mensagem), entrada.dano ? CORES.dano : CORES.guarda, 8)
        faiscas(140, 76, 0x9be36b, 8)
      } else if (entrada.tipo === 'situacao' && entrada.dano) escrever(84, 62, `-${entrada.dano}`, CORES.sofrido, 7)
    },

    ameacar(perto) {
      if (emLuta && foco && perto && foco.anims.isPlaying) mostrar(foco, quadroDoInimigo(8))
    },

    encerrarLuta(resultado) {
      if (!foco) return
      limparAlerta()
      caiu = true
      const venceu = resultado.desfecho === 'vitoria'
      const caido = venceu ? foco : heroi
      if (venceu) { linhaDoInimigo = obterLinhaDaSegundaFase() ?? linhaDoInimigo; foco.setCrop() } // quem cai fica por cima da água
      const base = venceu ? quadroDoInimigo(0) : quadroDoHeroi(0)
      cena.tweens.killTweensOf([heroi, foco])
      if (mira) { cena.tweens.killTweensOf(mira); mira.setPosition(POSTO_DA_MIRA.x, POSTO_DA_MIRA.y).setFlipX(false); parar(mira, BASE_DA_MIRA) }
      cena.time.removeAllEvents()
      heroi.setX(88); foco.setX(146)
      if (reduzido) mostrar(caido, base + 15)
      else repetir(caido, [12, 13, 14, 15].map(q => base + q), 7, 0)
      parar(venceu ? heroi : foco, venceu ? quadroDoHeroi(0) : quadroDoInimigo(0))
      escrever(118, 38, venceu ? 'Vitória!' : 'Derrota', venceu ? CORES.critico : CORES.sofrido, 14)
      if (venceu) faiscas(146, 80, 0xffb52e, 18)
    },
  }
}
