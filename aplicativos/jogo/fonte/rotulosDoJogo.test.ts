import { describe, expect, it } from 'vitest'
import { ATIVIDADES_OCIOSAS_INICIAIS, OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { rotulosDosItens } from './rotulosDoJogo'

describe('nomes dos itens', () => {
  it('todo item obtido no jogo tem nome, para a tela nunca mostrar o código', () => {
    const ids = [
      ...ATIVIDADES_OCIOSAS_INICIAIS.map(item => item.idDaDefinicaoDoItemProduzido),
      ...RECEITAS_INICIAIS_DE_FABRICACAO.flatMap(item => item.saida.tipo === 'item' ? [item.saida.idDaDefinicao] : []),
      ...OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.flatMap(item => item.produto.tipo === 'item' ? [item.produto.idDaDefinicao] : []),
      'item.dun-liath.viga', 'item.dun-liath.sucata', 'item.dun-liath.registro-arquivo', 'item.dun-liath.lacre-comandante',
      'item.tratado-fragmento', 'item.fairtheoir-fragmento', 'item.guarnicao-suprimento-registroDeDados', 'item.chave.enferrujada',
    ]
    expect(ids.filter(id => !rotulosDosItens[id])).toEqual([])
  })
})
