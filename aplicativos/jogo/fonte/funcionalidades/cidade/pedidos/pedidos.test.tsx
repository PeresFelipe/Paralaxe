import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { atualizarQuadroDePedidos, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type ModoDoPedido, type PartidaLocal } from '@paralaxe/dominio'
import { obterDestinoPrincipalDoPasso, obterProximoPasso } from '@/funcionalidades/guia/proximoPasso'
import { atualizarProgressoDerivado } from '@/compartilhado/partida/alteracoesDaPartida'
import QuadroDePedidos, { AtalhoDoQuadro } from './QuadroDePedidos'
import { contarPendenciasDoQuadro, obterAvisoDoQuadro, obterDestinoDoPedido } from './pedidos'

const nova = criarPartidaLocal({ idDaPartida: 'pedidos', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const depoisDaEstrada: PartidaLocal = { ...nova, cartas: { ...nova.cartas, pacotesDisponiveis: 0 }, combate: { ...nova.combate, loboDerrotado: true } }
const comQuadro = atualizarQuadroDePedidos(depoisDaEstrada)
const pedido = (partida: PartidaLocal, modo: ModoDoPedido) => partida.pedidos!.pedidos.find(item => item.modo === modo)!
const comItem = (id: string, quantidade: number): PartidaLocal => ({ ...comQuadro, personagem: { ...comQuadro.personagem, inventario: [{ idDaDefinicao: id, quantidade }] } })
const comFeitos = (quantos: number): PartidaLocal => ({ ...comQuadro, pedidos: { ...comQuadro.pedidos!, pedidos: comQuadro.pedidos!.pedidos.map((item, i) => ({ ...item, concluido: i < quantos })) } })
const comida = pedido(comQuadro, 'comida')
const pronta = comItem(comida.alvo, comida.quantidade)
const renderizar = (partida: PartidaLocal) => renderToStaticMarkup(<QuadroDePedidos partida={partida} aoPersistir={async () => partida} aoIr={() => {}} />)

describe('avisos do quadro', () => {
  it('abre junto com a primeira vitória e avisa uma vez', () => {
    const aberta = atualizarProgressoDerivado(depoisDaEstrada)
    expect(aberta.pedidos?.pedidos).toHaveLength(5)
    expect(obterAvisoDoQuadro(depoisDaEstrada, aberta)).toContain('abriu na Cidade')
    expect(obterAvisoDoQuadro(aberta, aberta)).toBeNull()
  })
  it('diz quando dá para entregar, quando um pedido fecha e quando o quadro completa', () => {
    expect(obterAvisoDoQuadro(comQuadro, pronta)).toBe('Você já pode entregar o pedido de Maeve.')
    expect(obterAvisoDoQuadro(comFeitos(1), comFeitos(2))).toBe('Pedido de Conn concluído: +15 moedas.')
    expect(obterAvisoDoQuadro(comFeitos(2), comFeitos(3))).toContain('Quadro completo')
  })
  it('conta no menu as entregas prontas e a escolha do pacote', () => {
    expect([comQuadro, pronta, comFeitos(3)].map(contarPendenciasDoQuadro)).toEqual([0, 1, 1])
  })
})

describe('para onde ir', () => {
  it('leva ao ofício do material que falta e, com ele na bolsa, ao que faz o item', () => {
    expect(obterDestinoDoPedido(comQuadro, comida).destino).toEqual({ tipo: 'oficio', profissao: 'pesca' })
    expect(obterDestinoDoPedido(comItem('material.scadan', 2), comida).destino).toEqual({ tipo: 'oficio', profissao: 'culinaria' })
    expect(obterDestinoDoPedido(pronta, comida).destino).toEqual({ tipo: 'pedidos' })
  })
  it('leva ao caminho onde a criatura vive', () => {
    expect(obterDestinoDoPedido(comQuadro, pedido(comQuadro, 'luta'))).toEqual({ acao: 'Ir para Estrada Baixa', destino: { tipo: 'servico', caminho: 'estrada' } })
  })
})

describe('guia com o quadro aberto', () => {
  const adiantar = (partida: PartidaLocal, nivel = 4): PartidaLocal => ({ ...partida, personagem: { ...partida.personagem, nivel },
    masmorra: { ...nova.masmorra, contratoAceito: true, contratoConcluido: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil'] },
    legado: { ...nova.legado, distritos: { ...nova.legado.distritos, praca: 1 } } })
  it('não atropela o tutorial nem a história', () => {
    expect(obterProximoPasso(comQuadro)?.id).not.toMatch(/pedido|quadro/)
  })
  it('aponta o pedido mais perto de terminar e leva ao quadro quando basta entregar', () => {
    expect(obterProximoPasso(adiantar(comItem(comida.alvo, comida.quantidade - 1)))).toMatchObject({ id: 'pedido-comida', longa: true, texto: expect.stringContaining(`${comida.quantidade - 1} de ${comida.quantidade}`) })
    const passo = obterProximoPasso(adiantar(pronta))!
    expect(passo).toMatchObject({ id: 'entregar-comida', destino: { tipo: 'pedidos' } })
    expect(obterDestinoPrincipalDoPasso(passo)).toBe('cidade')
    expect(obterProximoPasso(adiantar(comFeitos(3)))?.id).toBe('fechar-quadro')
  })
  it('na Aventura, a próxima dificuldade continua à vista de quem já tem nível', () => {
    expect(obterProximoPasso(adiantar(comQuadro, 10), true)?.id).toBe('vencer-normal')
    expect(obterProximoPasso(adiantar(comQuadro, 4), true)?.id).toMatch(/^pedido-/)
  })
})

describe('tela do quadro', () => {
  it('mostra os cinco pedidos e no máximo um botão dourado', () => {
    for (const partida of [comQuadro, pronta, comFeitos(3)]) {
      const html = renderizar(partida)
      for (const nome of ['Maeve', 'Conn', 'Fintan', 'Dara', 'Tadhg']) expect(html).toContain(nome)
      expect(html.match(/data-variant="primary"/g)?.length ?? 0).toBeLessThanOrEqual(1)
    }
    expect(renderizar(pronta)).toContain('Entregar')
  })
  it('oferece os dois pacotes só com o quadro completo', () => {
    expect(renderizar(comQuadro)).not.toContain('Pacote de luta')
    expect(renderizar(comFeitos(3))).toContain('Pacote de luta')
    expect(renderizar(comFeitos(3))).not.toContain('Trocar')
  })
  it('o atalho da Cidade só existe com o quadro aberto', () => {
    expect(renderToStaticMarkup(<AtalhoDoQuadro partida={nova} aoAbrir={() => {}} />)).toBe('')
    expect(renderToStaticMarkup(<AtalhoDoQuadro partida={pronta} aoAbrir={() => {}} />)).toContain('1 para entregar')
  })
})
