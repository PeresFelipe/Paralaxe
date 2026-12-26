import { describe, expect, it } from 'vitest'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import { criarPartidaLocal, type PartidaLocal } from '@paralaxe/dominio'
import { aceitarContrato, obterDicaAposDerrota } from '@/funcionalidades/aventura/masmorra/acoesDaMasmorra'
import { contarCurasProntas, podePrepararCuras, prepararCuras } from './suprimentos'

const agora = '2026-12-24T12:00:00.000Z'
const CAMPO = 'item.consumivel.campo-preparacao'
const FRASCO = 'item.consumivel.carmesim-frasco'
const nova = criarPartidaLocal({ idDaPartida: 'suprimentos', criadoEm: agora, versaoDoConteudo: 'teste',
  nomeDoPersonagem: 'Aedan', classeDoPersonagem: CLASSES_DE_PERSONAGEM[0]!, presente: PRESENTES_INICIAIS[0]! })
const com = (...pilhas: [string, number][]): PartidaLocal => ({ ...nova, personagem: { ...nova.personagem,
  inventario: pilhas.map(([idDaDefinicao, quantidade]) => ({ idDaDefinicao, quantidade })) } })
const espacos = (partida: PartidaLocal) => partida.combate.preferencias.espacosDeConsumiveis.map(espaco => espaco.idDaDefinicao)

describe('suprimentos', () => {
  it('só conta a cura que está em um espaço de uso', () => {
    const solta = com([CAMPO, 2])
    expect(contarCurasProntas(solta)).toBe(0)
    expect(podePrepararCuras(solta)).toBe(true)
    const pronta = prepararCuras(solta, agora)
    expect(contarCurasProntas(pronta)).toBe(2)
    expect(podePrepararCuras(pronta)).toBe(false)
    expect(pronta.combate.preferencias.espacosDeConsumiveis[0]).toMatchObject({ recursoDeUsoAutomatico: 'vida', porcentagemDoLimiarDeUsoAutomatico: 50 })
  })
  it('usa a cura mais forte primeiro e troca só o espaço esgotado', () => {
    const pronta = prepararCuras(com([CAMPO, 2], [FRASCO, 1]), agora)
    expect(espacos(pronta)).toEqual([FRASCO, CAMPO])
    const gastouOFrasco = { ...pronta, personagem: { ...pronta.personagem, inventario: [{ idDaDefinicao: CAMPO, quantidade: 2 }, { idDaDefinicao: 'item.comida.assado-scadan', quantidade: 1 }] } }
    expect(espacos(prepararCuras(gastouOFrasco, agora))).toEqual(['item.comida.assado-scadan', CAMPO])
  })
  it('entrega as poções do contrato já prontas', () => {
    const { partida } = aceitarContrato({ ...com(), combate: { ...nova.combate, loboDerrotado: true } }, agora)
    expect(contarCurasProntas(partida)).toBe(2)
  })
  it('aconselha uma coisa de cada vez depois da derrota', () => {
    expect(obterDicaAposDerrota(com())).toContain('4 curas prontas')
    const pronta = prepararCuras(com([CAMPO, 4]), agora)
    expect(obterDicaAposDerrota({ ...pronta, personagem: { ...pronta.personagem, pontosDeAtributoDisponiveis: 0 } })).toContain('Erguer guarda')
    expect(obterDicaAposDerrota({ ...pronta, personagem: { ...pronta.personagem, pontosDeAtributoDisponiveis: 2 } })).toContain('pontos de atributo')
  })
})
