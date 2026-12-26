import { describe, expect, it } from 'vitest'
import { ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, CONSUMIVEIS_DE_COMBATE, PRESENTES_INICIAIS, PROJETOS_DA_CIDADE, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { criarPartidaLocal, EVENTOS_DA_MASMORRA } from '@paralaxe/dominio'
import { lerQuantidade } from '@/inventario/EscolhaDeQuantidade'
import { descreverEfeito, obterOrigemCurta, obterOrigens, obterUsos } from './informacoesDosItens'

const partida = criarPartidaLocal({ idDaPartida: 'itens', criadoEm: '2026-12-24T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Aedan',
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })

describe('informações dos itens', () => {
  it('diz o efeito de toda comida e poção', () => {
    for (const { id } of CONSUMIVEIS_DE_COMBATE) expect(descreverEfeito(id), id).toMatch(/^\+\d+ (Vida|Mana|Fôlego)/)
    expect(descreverEfeito('item.comida.conserva-sairdin')).toBe('+50 Vida · +30 Fôlego')
    expect(descreverEfeito('material.cloch')).toBeNull()
  })
  it('todo item pedido por receita, obra ou evento tem onde conseguir', () => {
    const ids = new Set([
      ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap(({ ingredientes }) => ingredientes.map(item => item.idDaDefinicao)),
      ...PROJETOS_DA_CIDADE.flatMap(({ materiais }) => materiais.map(item => item.idDaDefinicao)),
      ...EVENTOS_DA_MASMORRA.flatMap(({ escolhas }) => escolhas.flatMap(({ itens }) => (itens ?? []).map(item => item.idDaDefinicao))),
      ...ATIVIDADES_OCIOSAS_INICIAIS.map(item => item.idDaDefinicaoDoItemProduzido),
      ...PRESENTES_INICIAIS.flatMap(({ concessoes }) => concessoes.flatMap(item => item.tipo === 'item' ? [item.idDaDefinicao] : [])),
    ])
    for (const id of ids) expect(obterOrigens(id), id).not.toEqual([])
    expect(obterOrigens('material.cloch')).toEqual(['Mineração, nível 1'])
    expect(obterOrigens('item.consumivel.campo-preparacao')[0]).toBe('Mercado, por 15 moedas')
  })
  it('resume de onde vem tudo o que uma obra pede', () => {
    for (const { idDaDefinicao: id } of PROJETOS_DA_CIDADE.flatMap(({ materiais }) => materiais)) expect(obterOrigemCurta(id), id).not.toBeNull()
    expect(['material.copar', 'item.espolio.osso', 'item.dun-liath.viga'].map(obterOrigemCurta)).toEqual(['Mineração 20', 'Castelo Vazio', 'Dún Liath'])
  })
  it('cita até três receitas e só as obras que faltam', () => {
    const usos = obterUsos('material.giuis', partida)
    expect(usos.at(-2)).toMatch(/^mais \d+ receitas$/)
    expect(usos.at(-1)).toMatch(/^\d+ obras da cidade$/)
    const distritos = Object.fromEntries(Object.keys(partida.legado.distritos).map(id => [id, 4])) as typeof partida.legado.distritos
    expect(obterUsos('material.giuis', { ...partida, legado: { ...partida.legado, distritos } }).join()).not.toContain('obra')
  })
  it('só aceita quantidades inteiras que o jogador tem', () => {
    expect(['1', ' 7 ', '10'].map(texto => lerQuantidade(texto, 10))).toEqual([1, 7, 10])
    for (const texto of ['', '0', '11', '-1', '1.5', '1e1', 'abc']) expect(lerQuantidade(texto, 10), texto).toBeNull()
  })
})
