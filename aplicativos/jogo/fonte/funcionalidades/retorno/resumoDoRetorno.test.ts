import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS, VERSAO_DO_CONTEUDO, ATIVIDADES_OCIOSAS_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, iniciarAtividadeOciosa } from '@paralaxe/dominio'
import { processarTrabalhoAtual } from '@/aplicativo/partida/partida'
import { obterDetalhesDoRetorno } from './resumoDoRetorno'

function partidaInicial() {
  return criarPartidaLocal({
    idDaPartida: 'resumo-retorno',
    criadoEm: '2026-01-01T00:00:00.000Z',
    versaoDoConteudo: VERSAO_DO_CONTEUDO,
    nomeDoPersonagem: 'Aedan',
    classeDoPersonagem: CLASSES_DE_PERSONAGEM.find(c => c.id === 'guerreiro')!,
    presente: PRESENTES_INICIAIS.find(p => p.id === 'nenhum')!,
  })
}

const [cloch] = ATIVIDADES_OCIOSAS_INICIAIS
const INICIO = '2026-01-01T00:00:00.000Z'

describe('resumo de retorno offline', () => {
  it('usa apenas o saldo efetivamente concedido sem alterar a partida', () => {
    const anterior = iniciarAtividadeOciosa(partidaInicial(), cloch!, INICIO)
    const { partida, textoExibido } = processarTrabalhoAtual(anterior, '2026-01-01T00:00:08.000Z')
    const antes = JSON.stringify(partida)
    const resumo = obterDetalhesDoRetorno(anterior, partida, 8000, textoExibido)
    expect(resumo.ganhos).toEqual([{ tipo: 'item', idDaDefinicao: cloch!.idDaDefinicaoDoItemProduzido, nome: 'Cloch', quantidade: 2 }])
    expect(resumo).toMatchObject({ oficio: 'mineracao', trabalhoAtual: 'Minerando Cloch', gastos: [], avisos: [], nivelDoPersonagem: null })
    expect(resumo.xpTotal).toBe(partida.profissoes.mineracao.xp)
    expect(JSON.stringify(partida)).toBe(antes)
    expect(obterDetalhesDoRetorno(partida, partida, 0, null)).toMatchObject({ ganhos: [], oficios: [], xpTotal: 0 })
  })
  it('soma a experiência de todos os níveis atravessados', () => {
    const anterior = iniciarAtividadeOciosa(partidaInicial(), cloch!, INICIO)
    const { partida, textoExibido } = processarTrabalhoAtual(anterior, '2026-01-01T01:00:00.000Z')
    const resumo = obterDetalhesDoRetorno(anterior, partida, 3_600_000, textoExibido)
    expect(partida.profissoes.mineracao.nivel).toBeGreaterThan(1)
    expect(textoExibido).toContain(`+${resumo.xpTotal} XP`)
    expect(resumo.oficios).toHaveLength(1)
    expect(resumo.oficios[0]).toMatchObject({ nome: 'Mineração', nivelAnterior: 1, nivel: partida.profissoes.mineracao.nivel })
  })
  it('separa peças ganhas de materiais gastos', () => {
    const inicial = partidaInicial()
    const [peca] = inicial.personagem.itensDeEquipamento
    const sem = { ...inicial, personagem: { ...inicial.personagem, itensDeEquipamento: inicial.personagem.itensDeEquipamento.filter(item => item !== peca), inventario: [{ idDaDefinicao: cloch!.idDaDefinicaoDoItemProduzido, quantidade: 5 }] } }
    const com = { ...inicial, personagem: { ...inicial.personagem, inventario: [] } }
    const resumo = obterDetalhesDoRetorno(sem, com, 0, null)
    expect(resumo.ganhos).toEqual([expect.objectContaining({ tipo: 'equipamento', idDaDefinicao: peca!.idDaDefinicao, quantidade: 1 })])
    expect(resumo.gastos).toEqual([expect.objectContaining({ nome: 'Cloch', quantidade: 5 })])
  })
  it('identifica limite offline e qual trabalho parou', () => {
    const inicial = partidaInicial()
    expect(obterDetalhesDoRetorno(inicial, inicial, 100_000_000, null).avisos).toEqual([])
    const ativo = iniciarAtividadeOciosa(inicial, cloch!, INICIO)
    expect(obterDetalhesDoRetorno(ativo, ativo, 100_000_000, null).avisos.join(' ')).toContain('rende por até 8h.')
    expect(obterDetalhesDoRetorno(ativo, inicial, 100_000_000, 'o trabalho parou: bolsa cheia').avisos).toEqual(['O trabalho parou porque a bolsa encheu.'])
    expect(obterDetalhesDoRetorno(ativo, ativo, 0, '2º trabalho parou: bolsa cheia').avisos).toEqual(['Um dos seus trabalhos parou porque a bolsa encheu.'])
  })
})
