/** @file A Capela deixa trocar de equipamento sem perder o descanso, e só ela. */
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { iniciarExpedicao } from '@/funcionalidades/aventura/masmorra/acoesDaMasmorra'
import PreparoNaCapela from './PreparoNaCapela'
import { equiparNaCapela } from './trocaNaCapela'

const agora = '2026-12-26T12:00:00.000Z'
function naSala(sala: string, resolvida: boolean): PartidaLocal {
  const nova = criarPartidaLocal({ idDaPartida: 'capela', criadoEm: agora, versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
    classeDoPersonagem: CLASSES_DE_PERSONAGEM.find(classe => classe.id === 'guerreiro')!, presente: PRESENTES_INICIAIS.find(presente => presente.id === 'nenhum')! })
  const { partida } = iniciarExpedicao('facil', 1)({ ...nova, combate: { ...nova.combate, loboDerrotado: true }, masmorra: { ...nova.masmorra, contratoAceito: true },
    personagem: { ...nova.personagem, itensDeEquipamento: [...nova.personagem.itensDeEquipamento, { idDaInstancia: 'eq-coroa', idDaDefinicao: 'caminho.coroa-viscosa', nivelDeReforco: 0 }] } }, agora)
  const expedicaoAtiva = partida.masmorra.expedicaoAtiva!
  return { ...partida, masmorra: { ...partida.masmorra, expedicaoAtiva: { ...expedicaoAtiva, idDaSalaAtual: sala, idsDasSalasResolvidas: resolvida ? [sala] : [] } } }
}

it('troca a peça na Capela já usada e mantém as barras cheias no novo tamanho', () => {
  const antes = naSala('sala.recuperacao', true)
  const depois = equiparNaCapela(antes, 'eq-coroa', agora)
  const { recursos } = depois.masmorra.expedicaoAtiva!
  expect(depois.personagem.equipamento.cabeca).toBe('eq-coroa')
  expect(recursos).not.toEqual(antes.masmorra.expedicaoAtiva!.recursos)
  expect([recursos.vida, recursos.mana, recursos.folego]).toEqual([recursos.vidaMaxima, recursos.manaMaxima, recursos.folegoMaximo])
})

it('recusa a troca antes do descanso e nas outras salas', () => {
  for (const partida of [naSala('sala.recuperacao', false), naSala('sala.cosantoir', true)]) expect(() => equiparNaCapela(partida, 'eq-coroa', agora)).toThrow('Capela')
})

it('oferece as três partes do preparo', () => {
  const html = renderToStaticMarkup(<PreparoNaCapela partida={naSala('sala.recuperacao', true)} aoAlterarPartida={async () => naSala('sala.recuperacao', true)} />)
  for (const parte of ['Equipamento', 'Técnicas', 'Comidas e poções']) expect(html).toContain(parte)
})
