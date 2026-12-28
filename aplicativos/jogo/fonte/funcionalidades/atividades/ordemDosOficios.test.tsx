import { ATIVIDADES_OCIOSAS_INICIAIS, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, RECEITAS_INICIAIS_DE_FABRICACAO } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import TelaDeAtividades from './TelaDeAtividades'
import { ITENS_POR_PARTE } from '@/compartilhado/componentes/ListaEmPartes/ListaEmPartes'

const nova = criarPartidaLocal({
  idDaPartida: 'ordem', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: 'teste', nomeDoPersonagem: 'Teste',
  classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]!,
})

function nomesNaTela(partida: PartidaLocal, profissaoSelecionada: ComponentProps<typeof TelaDeAtividades>['profissaoSelecionada']) {
  const propriedades = { partida, profissaoSelecionada, aberto: true, ultimoResultadoDoTrabalho: null } as ComponentProps<typeof TelaDeAtividades>
  const tela = renderToStaticMarkup(<TelaDeAtividades {...propriedades} />)
  return [...tela.slice(tela.indexOf('Buscar rec')).matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(([, nome]) => nome)
}

describe('ordem das opções do ofício', () => {
  it('traz primeiro o material que falta para a receita seguida, mesmo bloqueado', () => {
    const material = ATIVIDADES_OCIOSAS_INICIAIS.filter(({ idDaProfissao }) => idDaProfissao === 'mineracao').find(atividade =>
      atividade.nivelExigidoDaProfissao > 1 && RECEITAS_INICIAIS_DE_FABRICACAO.some(({ ingredientes }) => ingredientes.some(({ idDaDefinicao }) => idDaDefinicao === atividade.idDaDefinicaoDoItemProduzido)))!
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(({ ingredientes }) => ingredientes.some(({ idDaDefinicao }) => idDaDefinicao === material.idDaDefinicaoDoItemProduzido))!
    expect(nomesNaTela(nova, 'mineracao')).not.toContain(material.nomeDoResultado)

    const seguindo = { ...nova, jornada: { ...nova.jornada, meta: { idDaDefinicaoDaReceita: receita.id, selecionadoEm: nova.criadoEm, concluidoEm: null } } }
    expect(nomesNaTela(seguindo, 'mineracao')[0]).toBe(material.nomeDoResultado)
  })

  it('no nível máximo, começa pelo mais avançado e para na primeira parte', () => {
    const avancada = { ...nova, profissoes: { ...nova.profissoes, forja: { ...nova.profissoes.forja, nivel: 99, prestigio: 3 } } }
    const nomes = nomesNaTela(avancada, 'forja')
    expect(nomes).toHaveLength(ITENS_POR_PARTE)
    const receita = RECEITAS_INICIAIS_DE_FABRICACAO.find(({ nome }) => nome === nomes[0])!
    expect(receita).toHaveProperty('prestigioExigido', 3)
  })
})
