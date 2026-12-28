/**
 * @file Toca efeitos e música. O navegador só libera som depois do primeiro toque; antes dele nada é baixado.
 * Som é complemento: qualquer falha fica em silêncio e nunca interrompe o jogo.
 */
import { GANHO_DO_VOLUME, guardarVolume, lerVolume, type CanalDeSom, type Volume } from './preferenciasDeSom'
import type { Efeito, Musica } from './sons'
import { vibrar } from '@/compartilhado/vibracao/vibrador'

/** Batidas seguidas do mesmo efeito, como numa luta em velocidade 4, viram uma só. */
const INTERVALO_MINIMO = 0.06
const PASSAGEM = 1.2
/** A música fica por baixo dos efeitos mesmo no mesmo volume. */
const MUSICA_SOBRE_EFEITOS = 0.45

let contexto: AudioContext | null = null
let ganhos: Record<CanalDeSom, GainNode> | null = null
const volumes: Record<CanalDeSom, Volume | null> = { efeitos: null, musica: null }
const amostras = new Map<Efeito, Promise<AudioBuffer | null>>()
const ultimaVez = new Map<Efeito, number>()
const faixas = new Map<Musica, { elemento: HTMLAudioElement; ganho: GainNode; pausa: number }>()
/** A do momento, a que uma tela pediu no lugar dela e a que vale das duas. */
let doMomento: Musica | null = null
let doLugar: Musica | null = null
let pedida: Musica | null = null
/** O jogo e a tela avisam a mudança em momentos próximos; a espera evita tocar a música do meio. */
const ESPERA_DA_TROCA = 200
let trocaMarcada: ReturnType<typeof setTimeout> | undefined

export const obterVolume = (canal: CanalDeSom): Volume => volumes[canal] ??= lerVolume(canal)
const obterGanho = (canal: CanalDeSom) => GANHO_DO_VOLUME[obterVolume(canal)] * (canal === 'musica' ? MUSICA_SOBRE_EFEITOS : 1)

function carregar(audio: AudioContext, efeito: Efeito) {
  let amostra = amostras.get(efeito)
  if (!amostra) {
    amostra = fetch(`/sons/efeitos/${efeito}.mp3`)
      .then(resposta => resposta.ok ? resposta.arrayBuffer() : Promise.reject(new Error(efeito)))
      .then(dados => audio.decodeAudioData(dados))
      .catch(() => { amostras.delete(efeito); return null })
    amostras.set(efeito, amostra)
  }
  return amostra
}

/** Chamado dentro de um toque da pessoa. Também retoma o som que o sistema suspendeu. */
export function liberarSom() {
  if (typeof AudioContext === 'undefined') return
  if (!contexto) {
    contexto = new AudioContext()
    const criar = (canal: CanalDeSom) => { const no = contexto!.createGain(); no.gain.value = obterGanho(canal); no.connect(contexto!.destination); return no }
    ganhos = { efeitos: criar('efeitos'), musica: criar('musica') }
  }
  if (contexto.state !== 'running' && !document.hidden) void contexto.resume().then(atualizarMusica, () => undefined)
  else atualizarMusica()
}

/** Subir de nível costuma vir junto com um aviso de conquista: só a primeira melodia toca. */
const MELODIAS: ReadonlySet<Efeito> = new Set(['vitoria', 'derrota', 'nivel', 'obra', 'conquista'])
const ESPACO_ENTRE_MELODIAS = 0.9
let ultimaMelodia = -ESPACO_ENTRE_MELODIAS

export function tocar(efeito: Efeito) {
  // Vale também com o som desligado: jogar mudo é quando a vibração mais ajuda.
  vibrar(efeito)
  if (!contexto || !ganhos || contexto.state !== 'running' || obterVolume('efeitos') === 'desligado') return
  const agora = contexto.currentTime
  if (agora - (ultimaVez.get(efeito) ?? -1) < INTERVALO_MINIMO) return
  if (MELODIAS.has(efeito)) {
    if (agora - ultimaMelodia < ESPACO_ENTRE_MELODIAS) return
    ultimaMelodia = agora
  }
  ultimaVez.set(efeito, agora)
  const [audio, saida] = [contexto, ganhos.efeitos]
  void carregar(audio, efeito).then(amostra => {
    // Um arquivo que demorou a chegar não toca fora de hora.
    if (!amostra || audio.currentTime - agora > 0.4) return
    const fonte = audio.createBufferSource()
    fonte.buffer = amostra
    // Pequena variação de tom: golpes e trabalho repetidos não soam como máquina.
    if (efeito === 'golpe' || efeito === 'sofrido' || efeito === 'errou' || efeito.startsWith('oficio-')) fonte.playbackRate.value = 0.94 + Math.random() * 0.12
    fonte.connect(saida)
    fonte.start()
  })
}

function criarFaixa(audio: AudioContext, musica: Musica) {
  const elemento = new Audio(`/sons/musicas/${musica}.mp3`)
  elemento.loop = true
  const ganho = audio.createGain()
  ganho.gain.value = 0
  audio.createMediaElementSource(elemento).connect(ganho).connect(ganhos!.musica)
  const faixa = { elemento, ganho, pausa: 0 }
  faixas.set(musica, faixa)
  return faixa
}

function atualizarMusica() {
  if (!contexto || !ganhos) return
  const tocando = document.hidden || obterVolume('musica') === 'desligado' ? null : pedida
  for (const [nome, faixa] of faixas) if (nome !== tocando && !faixa.elemento.paused && !faixa.pausa) {
    faixa.ganho.gain.setTargetAtTime(0, contexto.currentTime, PASSAGEM / 4)
    faixa.pausa = window.setTimeout(() => { faixa.pausa = 0; faixa.elemento.pause() }, document.hidden ? 0 : PASSAGEM * 1000)
  }
  if (!tocando || contexto.state !== 'running') return
  const faixa = faixas.get(tocando) ?? criarFaixa(contexto, tocando)
  window.clearTimeout(faixa.pausa)
  faixa.pausa = 0
  faixa.ganho.gain.setTargetAtTime(1, contexto.currentTime, PASSAGEM / 4)
  if (faixa.elemento.paused) void faixa.elemento.play().catch(() => undefined)
}

function decidirMusica() {
  // Fora de uma partida nada toca, mesmo que uma tela ainda peça.
  const escolhida = doMomento && (doLugar ?? doMomento)
  clearTimeout(trocaMarcada)
  if (pedida === escolhida) return
  trocaMarcada = setTimeout(() => { pedida = escolhida; atualizarMusica() }, ESPERA_DA_TROCA)
}

/** Troca a música com passagem suave; nulo faz silêncio. */
export function tocarMusica(musica: Musica | null) { doMomento = musica; decidirMusica() }

/** Música própria de um lugar, por cima da do momento; nulo devolve a do momento. */
export function definirMusicaDoLugar(musica: Musica | null) { doLugar = musica; decidirMusica() }

export function definirVolume(canal: CanalDeSom, volume: Volume) {
  volumes[canal] = volume
  guardarVolume(canal, volume)
  if (contexto && ganhos) ganhos[canal].gain.setTargetAtTime(obterGanho(canal), contexto.currentTime, 0.03)
  atualizarMusica()
}

/** Com a aba escondida, o jogo se cala; ao voltar, continua. */
export function acompanharVisibilidade() {
  if (!contexto) return
  atualizarMusica()
  if (document.hidden) void contexto.suspend().catch(() => undefined)
  else void contexto.resume().then(atualizarMusica, () => undefined)
}
