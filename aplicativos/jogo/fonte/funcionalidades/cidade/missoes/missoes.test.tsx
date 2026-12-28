import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { atualizarQuadroDePedidos, CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type EstadoDaMissao, type PartidaLocal } from '@paralaxe/dominio'
import { obterProximoPasso } from '@/funcionalidades/guia/proximoPasso'
import QuadroDePedidos, { AtalhoDoQuadro } from '@/funcionalidades/cidade/pedidos/QuadroDePedidos'
import { contarPendenciasDoQuadro } from '@/funcionalidades/cidade/pedidos/pedidos'
import { obterAvisoDasMissoes } from './missoes'

const nova = criarPartidaLocal({ idDaPartida: 'historias', criadoEm: '2026-12-26T12:00:00.000Z', versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const comQuadros = (quadrosFechados: number): PartidaLocal => atualizarQuadroDePedidos({ ...nova, combate: { ...nova.combate, loboDerrotado: true }, pedidos: { quadrosFechados, trocaUsada: false, pedidos: [] } })
const comMaeve = (estado: EstadoDaMissao, assados = 0): PartidaLocal => ({ ...comQuadros(1), missoes: { 'missao.maeve': estado },
  personagem: { ...nova.personagem, inventario: assados ? [{ idDaDefinicao: 'item.comida.assado-scadan', quantidade: assados }] : [] } })
const renderizar = (partida: PartidaLocal) => renderToStaticMarkup(<QuadroDePedidos partida={partida} aoPersistir={async () => partida} aoIr={() => {}} />)
const tarefa = { concluidos: 0, respostas: ['servir'], base: 0 }

describe('histórias no quadro', () => {
  it('só aparecem depois do primeiro quadro fechado', () => {
    expect(renderizar(comQuadros(0))).not.toContain('Histórias dos moradores')
    expect(renderizar(comQuadros(1))).toContain('Conversar')
  })
  it('mostram a tarefa, o botão de concluir e a lembrança', () => {
    expect(renderizar(comMaeve(tarefa))).toContain('Entregue 10× Scadán Assado')
    expect(renderizar(comMaeve(tarefa, 10))).toContain('Concluir capítulo')
    expect(renderizar(comMaeve({ concluidos: 3, respostas: ['servir', 'seguir', 'dividir'], base: 0 }))).toContain('Relembrar a história de Maeve')
  })
  it('avisam uma vez, contam no menu só com a tarefa pronta e aparecem no atalho e no guia', () => {
    expect(obterAvisoDasMissoes(comQuadros(0), comQuadros(1))).toContain('Maeve quer conversar')
    expect(obterAvisoDasMissoes(comMaeve(tarefa), comMaeve(tarefa, 10))).toContain('A tarefa de Maeve está pronta')
    expect(obterAvisoDasMissoes(comQuadros(1), comMaeve(tarefa, 10))).toBeNull()
    expect(obterAvisoDasMissoes(comMaeve(tarefa, 10), comMaeve({ ...tarefa, concluidos: 1 }))).toBeNull()
    expect(contarPendenciasDoQuadro(comQuadros(1))).toBe(0)
    expect(contarPendenciasDoQuadro(comMaeve(tarefa, 10)) - contarPendenciasDoQuadro({ ...comMaeve(tarefa, 10), missoes: {} })).toBe(1)
    expect(renderToStaticMarkup(<AtalhoDoQuadro partida={comQuadros(1)} aoAbrir={() => {}} />)).toContain('Maeve quer conversar')
    const adiantada = { ...comQuadros(1), masmorra: { ...nova.masmorra, contratoAceito: true, contratoConcluido: true, dunLiathFacilConquistado: true, dificuldadesConcluidas: ['facil' as const] }, legado: { ...nova.legado, distritos: { ...nova.legado.distritos, praca: 1 } } }
    expect(obterProximoPasso(adiantada)).toMatchObject({ id: 'conversar-missao.maeve', destino: { tipo: 'pedidos' } })
  })
})
