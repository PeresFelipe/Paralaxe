import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, obterLimiteDeEspacosDoInventario, type PartidaLocal } from '@paralaxe/dominio'
import GradeDoInventario from '@/features/inventario/GradeDoInventario/GradeDoInventario'

const nova = criarPartidaLocal({ idDaPartida: 'bolsa', criadoEm: '2026-12-25T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const materiais = [...new Set(ATIVIDADES_OCIOSAS_INICIAIS.map(({ idDaDefinicaoDoItemProduzido }) => idDaDefinicaoDoItemProduzido))]
const comPilhas = (quantos: number): PartidaLocal => ({ ...nova, personagem: { ...nova.personagem, itensDeEquipamento: [], inventario: materiais.slice(0, quantos).map(idDaDefinicao => ({ idDaDefinicao, quantidade: 5 })) } })
const mostrar = (partida: PartidaLocal, compacto = false) => renderToStaticMarkup(<GradeDoInventario partida={partida} compacto={compacto} />)
const contarItens = (html: string) => html.match(/, quantidade 5/g)?.length ?? 0

describe('bolsa', () => {
  it('vazia, explica em vez de mostrar uma grade sem nada', () => {
    expect(mostrar(comPilhas(0))).toContain('Sua bolsa está vazia')
  })
  it('completa mostra tudo; compacta mostra oito e conta o resto', () => {
    const partida = comPilhas(12)
    expect(contarItens(mostrar(partida))).toBe(12)
    expect(contarItens(mostrar(partida, true))).toBe(8)
    expect(mostrar(partida, true)).toContain('+4 itens na bolsa completa')
  })
  it('só oferece a busca quando há muito para procurar', () => {
    expect(mostrar(comPilhas(12))).not.toContain('Procurar item')
    expect(mostrar(comPilhas(26))).toContain('Procurar item')
  })
  it('informa os espaços e avisa quando enche', () => {
    const limite = obterLimiteDeEspacosDoInventario(nova)
    expect(mostrar(comPilhas(3))).toContain(`3 / ${limite} espaços`)
    const cheia = { ...nova, personagem: { ...nova.personagem, itensDeEquipamento: [], inventario: Array.from({ length: limite }, (_, i) => ({ idDaDefinicao: `material.teste-${i}`, quantidade: 1 })) } }
    expect(mostrar(cheia)).toContain('Bolsa cheia')
  })
})
