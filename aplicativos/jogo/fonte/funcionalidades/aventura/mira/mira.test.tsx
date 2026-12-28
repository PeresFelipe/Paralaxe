/** @vitest-environment happy-dom */
/** @file Conversas com Mira na tela: resposta, reação, lição, recusa na Taverna e barras da luta em dupla. */
import { act, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CENAS_COM_MIRA, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, ID_DE_MIRA, type PartidaLocal } from '@paralaxe/dominio'
import { criarPartidaDeDebug } from '@/aplicativo/partida/partidaDeDebug'
import PainelDeGrupo from '@/funcionalidades/aventura/PainelDeGrupo'
import { BarrasDaLuta } from '@/funcionalidades/aventura/masmorra/luta/PainelDaLuta'
import { obterProximoPasso } from '@/funcionalidades/guia/proximoPasso'
import ConversaComMira from './ConversaComMira'
import MiraNaTaverna from './MiraNaTaverna'

const agora = '2026-12-27T12:00:00.000Z'
let raiz: Root
let lugar: HTMLElement
beforeEach(() => { vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true); lugar = document.createElement('div'); document.body.append(lugar); raiz = createRoot(lugar) })
afterEach(() => { act(() => raiz.unmount()); lugar.remove(); vi.unstubAllGlobals() })
const mostrar = (elemento: ReactElement) => act(async () => raiz.render(elemento))
const texto = () => document.body.textContent
const tocar = (nome: string) => act(async () => {
  const botao = [...document.querySelectorAll('button')].find(({ textContent }) => textContent?.includes(nome))
  if (!botao) throw new Error(`Botão ausente: ${nome}`)
  botao.click()
})
const nova = () => criarPartidaDeDebug(criarPartidaLocal({ idDaPartida: 'mira', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! }), 'mira-debug', agora)
const depoisDoChefe = (): PartidaLocal => ({ ...nova(), grupo: { marcoDeMira: 'chefe-em-dupla', idsDosParceirosAtivos: [ID_DE_MIRA], parceiros: { [ID_DE_MIRA]: { vinculo: 'conhecido', recrutado: false } } } })

describe('conversa', () => {
  it('mostra a reação e a lição antes de gravar, e só grava uma vez', async () => {
    const aoTerminar = vi.fn(() => Promise.resolve())
    await mostrar(<ConversaComMira conversa={CENAS_COM_MIRA.encontro} aoTerminar={aoTerminar} />)
    await tocar('“Até o sino. Combinado.”')
    expect(texto()).toContain('Lutando em dupla')
    expect(aoTerminar).not.toHaveBeenCalled()
    await tocar('Continuar')
    expect(aoTerminar).toHaveBeenCalledTimes(1)
  })
  it('se a gravação falhar, avisa e deixa tentar de novo', async () => {
    const aoTerminar = vi.fn(() => Promise.reject(new Error('Sem espaço.')))
    await mostrar(<ConversaComMira conversa={CENAS_COM_MIRA.rastros} aoTerminar={aoTerminar} />)
    await tocar('seguir')
    expect(document.querySelector('[role=alert]')?.textContent).toBe('Sem espaço.')
  })
})

describe('Taverna e grupo', () => {
  it('o próximo passo leva à Taverna, e pedir tempo mantém a conversa aberta para depois', async () => {
    let partida = depoisDoChefe()
    expect(obterProximoPasso(partida)).toMatchObject({ id: 'mira', destino: { tipo: 'taverna' } })
    const aoPersistir = vi.fn((alterar: (atual: PartidaLocal) => PartidaLocal) => { partida = alterar(partida); return Promise.resolve(partida) })
    await mostrar(<MiraNaTaverna partida={partida} aoPersistir={aoPersistir} />)
    await tocar('Conversar')
    await tocar('Preciso pensar')
    await tocar('Continuar')
    expect(partida.grupo.marcoDeMira).toBe('recrutavel')
    expect(partida.grupo.parceiros[ID_DE_MIRA]?.recrutado).toBe(false)
    await mostrar(<MiraNaTaverna partida={partida} aoPersistir={aoPersistir} />)
    expect(texto()).toContain('Continua na mesa do canto.')
  })
  it('o painel deixa Mira na cidade e a chama de volta', async () => {
    let partida: PartidaLocal = { ...depoisDoChefe(), grupo: { marcoDeMira: 'recrutavel', idsDosParceirosAtivos: [ID_DE_MIRA], parceiros: { [ID_DE_MIRA]: { vinculo: 'aliado', recrutado: true } } } }
    await mostrar(<PainelDeGrupo partida={partida} aoIrParaTaverna={vi.fn()} aoPersistir={alterar => { partida = alterar(partida); return Promise.resolve(partida) }} />)
    await tocar('Deixar na cidade')
    expect(partida.grupo.idsDosParceirosAtivos).toEqual([])
  })
})

it('as barras dizem quem é o alvo e quando Mira recuou', async () => {
  const momento = { vida: 50, mana: 10, folego: 10, vidaDoInimigo: 30, vidaDaParceira: 20, foco: 'parceira' as const, segundaFase: false, aviso: null, segundosAteOGolpe: 1, progressoDoGolpe: 0.5, recargaDaGuarda: 0, podeGuardar: true, ultimaMensagem: null, tomDaMensagem: undefined }
  const comuns = { nome: 'Teste', recursos: { vida: 50, vidaMaxima: 100, mana: 10, manaMaxima: 10, folego: 10, folegoMaximo: 10 }, inimigo: { nome: 'Maor', vidaMaxima: 60 }, parceira: { nome: 'Mira', vida: 40, vidaMaxima: 40 } }
  await mostrar(<BarrasDaLuta {...comuns} momento={momento} />)
  expect(texto()).toContain('Próximo golpe: em Mira')
  await mostrar(<BarrasDaLuta {...comuns} momento={{ ...momento, vidaDaParceira: 0, foco: null }} />)
  expect(texto()).toContain('Mira recuou')
  expect(texto()).not.toContain('Próximo golpe:')
})
