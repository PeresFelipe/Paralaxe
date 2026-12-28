import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CILL_BHAITE_FACIL, CLASSES_DE_PERSONAGEM, DUN_LIATH_FACIL, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarIncursaoAutomatica, iniciarMasmorra, type DefinicaoDeMasmorra, type IdDoLugar, type ExpedicaoNaMasmorra, type PartidaLocal } from '@paralaxe/dominio'
import type { FormaDeJogar } from './entrada/formaDeJogar'
import BancadaDaMasmorra from './BancadaDaMasmorra'
import CartaoDaVolta from './CartaoDaVolta'
import { disporSala, obterFolhaDoInimigo, salaEstaAlagada, TEMAS_DAS_SALAS } from './palco/disposicaoDaSala'
import { extrairExpedicao, iniciarExpedicao } from './acoesDaMasmorra'
import { nomearItem } from './sala/achados'

const agora = '2026-12-25T12:00:00.000Z'
const nova = criarPartidaLocal({ idDaPartida: 'bancada', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const comContrato: PartidaLocal = { ...nova, combate: { ...nova.combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, contratoAceito: true } }
const conquistada: PartidaLocal = { ...comContrato, masmorra: { ...comContrato.masmorra, dunLiathFacilConquistado: true } }
const emViagem = iniciarMasmorra(comContrato, DUN_LIATH_FACIL, 7, agora)
const naSala = (idDaSalaAtual: string, extra: Partial<ExpedicaoNaMasmorra> = {}): PartidaLocal => ({
  ...emViagem, masmorra: { ...emViagem.masmorra, expedicaoAtiva: { ...emViagem.masmorra.expedicaoAtiva!, idDaSalaAtual, ...extra } },
})
const mostrar = (partida: PartidaLocal, forma: FormaDeJogar = 'botoes', lugar: IdDoLugar = 'dun-liath') => renderToStaticMarkup(
  <BancadaDaMasmorra lugar={lugar} partida={partida} forma={forma} prepararRisco={async () => partida} aoAlterarPartida={async alterar => alterar(partida)} />)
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

describe('Cill Bháite', () => {
  const noMosteiro = (idDaSalaAtual: string, extra: Partial<ExpedicaoNaMasmorra> = {}): PartidaLocal => {
    const dentro = iniciarMasmorra(conquistada, CILL_BHAITE_FACIL, 7, agora)
    return { ...dentro, masmorra: { ...dentro.masmorra, expedicaoAtiva: { ...dentro.masmorra.expedicaoAtiva!, idDaSalaAtual, ...extra } } }
  }
  it('só abre depois de Dún Liath no Fácil, mesmo que o navegador lembre dela', () => {
    expect(mostrar(comContrato, 'botoes', 'cill-bhaite')).toContain('>Dún Liath</h2>')
    const html = mostrar(conquistada, 'botoes', 'cill-bhaite')
    expect(html).toContain('>Cill Bháite</h2>')
    expect(html).toContain('A água decide o caminho')
    expect(html).toContain('Hábito do Copista')
    expect(html).not.toContain('Incursão')
    expect(() => iniciarExpedicao('facil', 1, 'cill-bhaite')(comContrato, agora)).toThrow()
    expect(iniciarExpedicao('facil', 1, 'cill-bhaite')(conquistada, agora).partida.masmorra.expedicaoAtiva?.idDaSalaAtual).toBe('sala.mosteiro.portaria')
  })
  it('a comporta pede uma escolha, e a água fecha o outro caminho', () => {
    const antes = mostrar(noMosteiro('sala.mosteiro.claustro'))
    expect(antes).toContain('Baixar a água')
    expect(antes).toContain('Nadar até a galeria')
    expect(antes).not.toContain('Seguir em frente')
    const resolvida = { idsDasSalasResolvidas: ['sala.mosteiro.portaria', 'sala.mosteiro.claustro'] }
    const seca = mostrar(noMosteiro('sala.mosteiro.claustro', { ...resolvida, agua: 'baixa' }))
    expect(seca).toContain('Sem água, não dá para alcançar.')
    expect(seca).not.toContain('Está embaixo da água.')
    expect(mostrar(noMosteiro('sala.mosteiro.claustro', { ...resolvida, agua: 'alta' }))).toContain('Está embaixo da água.')
  })
  it('a bolsa mostra o nome de tudo o que cai nas masmorras, nunca o identificador', () => {
    for (const { idDaDefinicao } of [CILL_BHAITE_FACIL, DUN_LIATH_FACIL].flatMap((mapa: DefinicaoDeMasmorra) => mapa.salas).flatMap(sala => sala.premio?.itens ?? [])) {
      expect(nomearItem(idDaDefinicao), idDaDefinicao).not.toBe(idDaDefinicao)
    }
    const html = mostrar(noMosteiro('sala.mosteiro.claustro', { bolsaDaExpedicao: [{ idDaDefinicao: 'item.mosteiro.bronze', quantidade: 2 }] }))
    expect(html).toContain('Bronze de Sino')
    expect(html).not.toContain('item.mosteiro.bronze<')
    expect(html).not.toContain('A fortificação muda')
  })
  it('não pede o contrato de Dún Liath', () => {
    const semContrato = { ...conquistada, masmorra: { ...conquistada.masmorra, contratoAceito: false, contratoConcluido: false } }
    expect(iniciarExpedicao('facil', 1, 'cill-bhaite')(semContrato, agora).partida.masmorra.expedicaoAtiva).toBeTruthy()
    expect(() => iniciarExpedicao('facil', 1)(semContrato, agora)).toThrow('Contrato')
  })
  it('na torre, deixa voltar com o saque ou enfrentar o Sineiro', () => {
    const html = mostrar(noMosteiro('sala.mosteiro.escada', { idsDasSalasResolvidas: ['sala.mosteiro.escada'], extracaoSeguraDisponivel: true }))
    expect(html).toContain('Enfrentar o Sineiro')
    expect(html).toContain('Voltar com o que achou')
    expect(mostrar(noMosteiro('sala.mosteiro.campanario', { concluido: true, idsDasSalasResolvidas: ['sala.mosteiro.campanario'] }))).toContain('O Sineiro caiu.')
  })
  it('cada sala tem cenário próprio, inimigo na folha certa e água só onde ela chega', () => {
    for (const sala of CILL_BHAITE_FACIL.salas) {
      expect(TEMAS_DAS_SALAS.slice(7), sala.id).toContain(disporSala(sala).tema)
      if ('idDaDefinicaoDoInimigo' in sala) expect(obterFolhaDoInimigo(sala.idDaDefinicaoDoInimigo)).toBe('inimigos-mosteiro')
    }
    expect(salaEstaAlagada('sala.mosteiro.claustro', undefined, false)).toBe(true)
    expect(salaEstaAlagada('sala.mosteiro.claustro', 'baixa', true)).toBe(false)
    expect(salaEstaAlagada('sala.mosteiro.comportas', 'baixa', false)).toBe(true)
    expect(salaEstaAlagada('sala.patio', undefined, false)).toBe(false)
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
