import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, DUN_LIATH_FACIL, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarIncursaoAutomatica, iniciarMasmorra, type ExpedicaoNaMasmorra, type PartidaLocal } from '@paralaxe/dominio'
import type { FormaDeJogar } from './entrada/formaDeJogar'
import BancadaDaMasmorra from './BancadaDaMasmorra'
import CartaoDaVolta from './CartaoDaVolta'
import { extrairExpedicao } from './acoesDaMasmorra'

const agora = '2026-12-25T12:00:00.000Z'
const nova = criarPartidaLocal({ idDaPartida: 'bancada', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const comContrato: PartidaLocal = { ...nova, combate: { ...nova.combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, contratoAceito: true } }
const conquistada: PartidaLocal = { ...comContrato, masmorra: { ...comContrato.masmorra, dunLiathFacilConquistado: true } }
const emViagem = iniciarMasmorra(comContrato, DUN_LIATH_FACIL, 7, agora)
const naSala = (idDaSalaAtual: string, extra: Partial<ExpedicaoNaMasmorra> = {}): PartidaLocal => ({
  ...emViagem, masmorra: { ...emViagem.masmorra, expedicaoAtiva: { ...emViagem.masmorra.expedicaoAtiva!, idDaSalaAtual, ...extra } },
})
const mostrar = (partida: PartidaLocal, forma: FormaDeJogar = 'botoes') => renderToStaticMarkup(
  <BancadaDaMasmorra partida={partida} forma={forma} prepararRisco={async () => partida} aoAlterarPartida={async alterar => alterar(partida)} />)
const contarPrincipais = (html: string) => html.match(/data-variant="primary"/g)?.length ?? 0

describe('entrada de Dún Liath', () => {
  it('pede a luta da Estrada Baixa, depois o contrato, depois a preparação', () => {
    expect(mostrar(nova)).toContain('Vença antes a luta da Estrada Baixa')
    const semContrato = { ...nova, combate: { ...nova.combate, loboDerrotado: true } }
    expect(mostrar(semContrato)).toContain('Aceitar contrato')
    expect(mostrar(comContrato)).toContain('Preparar expedição')
  })
  it('a incursão automática abre com a primeira conquista', () => {
    expect(mostrar(comContrato)).toContain('Abre quando você vencer Dún Liath no Fácil')
    expect(mostrar(conquistada)).toContain('Iniciar Incursão Automática')
  })
  it('durante a incursão, só ela aparece', () => {
    const html = mostrar(iniciarIncursaoAutomatica(conquistada, 'cautelosa', 50, 3, agora))
    expect(html).toContain('Incursão em andamento')
    expect(html).toContain('Cancelar sem recompensas')
    expect(html).not.toContain('Preparar expedição')
  })
})

describe('salas da expedição', () => {
  it('cada tipo de sala oferece a sua ação', () => {
    expect(mostrar(naSala('sala.crubach'))).toContain('Entrar em combate')
    expect(mostrar(naSala('sala.arsenal'))).toContain('Abrir o baú')
    expect(mostrar(naSala('sala.recuperacao'))).toContain('Usar recuperação')
    expect(mostrar(naSala('sala.protetor'))).toContain('O destino do Protetor')
  })
  it('jogando pela cena, os botões da sala dão lugar aos toques', () => {
    expect(mostrar(naSala('sala.crubach'), 'toque')).not.toContain('Entrar em combate')
  })
  it('mostra a bolsa em risco e só libera a retirada quando é segura', () => {
    const saque = { bolsaDaExpedicao: [{ idDaDefinicao: 'item.dun-liath.viga', quantidade: 3 }] }
    expect(mostrar(naSala('sala.muralha', saque))).toContain('×3')
    expect(mostrar(naSala('sala.muralha', saque))).not.toContain('Retirar em segurança')
    expect(mostrar(naSala('sala.muralha', { ...saque, extracaoSeguraDisponivel: true }))).toContain('Retirar em segurança')
    expect(mostrar(naSala('sala.fairtheoir', { extracaoSeguraDisponivel: true }))).not.toContain('Retirar em segurança')
  })
  it('vencido o guardião, o retorno é a única ação principal', () => {
    const html = mostrar(naSala('sala.fairtheoir', { concluido: true, idsDasSalasResolvidas: ['sala.fairtheoir'] }))
    expect(html).toContain('Retornar à Cidade Livre')
    expect(contarPrincipais(html)).toBeLessThanOrEqual(1)
  })
})

describe('volta à cidade', () => {
  it('conta os prêmios da primeira conclusão e o que foi para o Banco com a bolsa cheia', () => {
    const dificil = naSala('sala.fairtheoir', { concluido: true, dificuldade: 'dificil', bolsaDaExpedicao: [{ idDaDefinicao: 'item.fairtheoir-fragmento', quantidade: 1 }] })
    const mostrarVolta = (partida: PartidaLocal) => renderToStaticMarkup(<CartaoDaVolta volta={extrairExpedicao(partida, agora).volta!} aoFechar={() => {}} />)
    const normal = mostrarVolta(dificil)
    expect(normal).toContain('Fragmento de Fairtheoir')
    expect(normal).toMatch(/Prêmio da primeira conclusão: <strong[^>]*>1× Escudo do Último Vigia/)
    expect(normal).not.toContain('Banco')
    const cheia = { ...dificil, personagem: { ...dificil.personagem, inventario: Array.from({ length: 24 }, (_, i) => ({ idDaDefinicao: `material.teste-${i}`, quantidade: 1 })) } }
    expect(mostrarVolta(cheia)).toContain('Foi para o Banco: 1× Fragmento de Fairtheoir, 1× Escudo do Último Vigia.')
  })
})
