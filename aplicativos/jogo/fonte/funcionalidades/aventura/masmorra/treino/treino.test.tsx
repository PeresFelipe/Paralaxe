import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal } from '@paralaxe/dominio'
import { resolverSala, seguirCaminho } from '@/funcionalidades/aventura/masmorra/acoesDaMasmorra'
import EscolhaDaForma from '@/funcionalidades/aventura/masmorra/entrada/EscolhaDaForma'
import { marcarTreino, viuTreino, type FormaDeJogar } from '@/funcionalidades/aventura/masmorra/entrada/formaDeJogar'
import { criarPartidaDeTreino, obterPassoDoTreino, terminouOTreino } from './treino'
import TreinoDaMasmorra from './TreinoDaMasmorra'

const agora = '2026-12-24T12:00:00.000Z'
const criar = (indice = 0) => criarPartidaLocal({ idDaPartida: 'treino', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[indice]!, presente: PRESENTES_INICIAIS[0]! })

describe('treino da masmorra', () => {
  it.each(CLASSES_DE_PERSONAGEM.map((classe, indice) => [classe.id, indice] as const))('%s vence no nível 1 e chega ao fim', (_, indice) => {
    const inicio = criarPartidaDeTreino(criar(indice), agora)
    const naLuta = seguirCaminho('treino.luta')(resolverSala({ pontoVasculhado: 0 })(inicio, agora).partida, agora).partida
    const { partida, combate } = resolverSala()(naLuta, agora)
    expect(combate?.desfecho).toBe('vitoria')
    expect(terminouOTreino(partida)).toBe(false)
    expect(terminouOTreino(seguirCaminho('treino.direita')(partida, agora).partida)).toBe(true)
  })
  it.each([0, 1, 2] as const)('sempre há algo no lugar %i', ponto => {
    const { descoberta } = resolverSala({ pontoVasculhado: ponto })(criarPartidaDeTreino(criar(), agora), agora)
    expect(descoberta?.bom).toBe(true)
  })
  it('não altera a partida original', () => {
    const original = criar()
    const copia = structuredClone(original)
    resolverSala({ pontoVasculhado: 0 })(criarPartidaDeTreino(original, agora), agora)
    expect(original).toEqual(copia)
  })
  it('ensina a mesma sequência com instruções próprias para cada forma', () => {
    const passos = (forma: FormaDeJogar) => ([['treino.busca', false, false], ['treino.busca', true, false], ['treino.luta', false, false], ['treino.luta', false, true], ['treino.luta', true, false]] as const)
      .map(([idDaSala, resolvida, lutando]) => obterPassoDoTreino({ idDaSala, resolvida, lutando, rotaSelecionada: null, forma }))
    const [toque, botoes] = [passos('toque'), passos('botoes')]
    expect(toque.map(passo => passo.numero)).toEqual([1, 2, 3, 3, 4])
    expect(botoes.map(passo => passo.alvo)).toEqual(toque.map(passo => passo.alvo))
    expect(toque.filter((passo, indice) => passo.texto === botoes[indice]!.texto).map(passo => passo.alvo)).toEqual(['guarda'])
  })
})

describe('uma forma de jogar por vez', () => {
  const renderizar = (forma: FormaDeJogar) => renderToStaticMarkup(
    <TreinoDaMasmorra partida={criar()} forma={forma} aoTerminar={() => {}} aoTrocar={() => {}} />)
  it('mostra os botões da sala só para quem joga por eles', () => {
    expect(renderizar('botoes')).toContain('Vasculhar barril</')
    expect(renderizar('botoes')).toContain('data-tocavel="false"')
    expect(renderizar('toque')).not.toContain('Vasculhar barril</')
    expect(renderizar('toque')).toContain('data-tocavel="true"')
  })
  it('só deixa voltar da escolha quem já tinha uma forma', () => {
    const tela = (atual: FormaDeJogar | null) => renderToStaticMarkup(<EscolhaDaForma atual={atual} aoEscolher={() => {}} aoVoltar={() => {}} />)
    expect(tela(null)).not.toContain('Voltar')
    expect(tela('toque')).toContain('Voltar')
  })
  it('lembra o treino de cada forma em separado', () => {
    expect(viuTreino(marcarTreino('nenhum', 'toque'), 'botoes')).toBe(false)
    expect(marcarTreino('toque', 'botoes')).toBe('todos')
    expect(marcarTreino('todos', 'toque')).toBe('todos')
  })
})
