/**
 * @file Teste da recompensa exclusiva do serviço da Estrada Baixa.
 * Aplica duas vitórias já calculadas para separar o XP de combate, repetível,
 * do ouro e bônus de experiência concedidos uma única vez.
 */
import { describe, expect, it } from 'vitest'
import { criarPartidaLocal, type DefinicaoDeClasseDoPersonagem, type DefinicaoDePresente } from './personagem'
import type { ResultadoDeCombate } from '../combate/tiposDeCombate'
import { ajustarRecompensaDaEstrada, aplicarResultadoDoCombateNaEstrada } from './introducao'

const classeDoPersonagem: DefinicaoDeClasseDoPersonagem = {
  id: "errante", nome: 'Errante', resumo: 'Teste',
  atributos: { vitalidade: 5, mente: 5, vigor: 5, forca: 5, destreza: 5, inteligencia: 5, fe: 5 },
  equipamentosIniciais: { maoPrincipal: "arma.viagem-lanca" },
  idDaHabilidadeInicial: "habilidade.abertura",
}
const presente: DefinicaoDePresente = { id: "nenhum", nome: 'Nenhum', resumo: 'Teste', concessoes: [] }
const vitoria: ResultadoDeCombate = {
  desfecho: "vitoria", duracaoEmSegundos: 10, vidaDoInimigo: 0, xpConcedido: 35, itensConsumidos: [], registro: [], semente: 10,
  jogador: { vida: 100, vidaMaxima: 160, mana: 80, manaMaxima: 80, folego: 80, folegoMaximo: 100 },
}

/** Cria um estado novo com identidade e horário fixos, isolando as alterações de cada caso. */
function criarPartida() {
  return criarPartidaLocal({
    idDaPartida: "servico-test", criadoEm: '2026-09-10T12:00:00.000Z', versaoDoConteudo: '0.1.0-dev',
    nomeDoPersonagem: 'Ailith', classeDoPersonagem, presente,
  })
}

describe("Serviço — Estrada Baixa", () => {
  it("concede a recompensa do serviço somente na primeira vitória", () => {
    const primeiro = aplicarResultadoDoCombateNaEstrada(criarPartida(), vitoria, '2026-09-10T12:01:00.000Z')
    expect(primeiro.personagem.xp).toBe(60)
    expect(primeiro.personagem.ouro).toBe(40)
    expect(primeiro.combate.loboDerrotado).toBe(true)

    const repetir = aplicarResultadoDoCombateNaEstrada(primeiro, vitoria, '2026-09-10T12:02:00.000Z')
    expect(repetir.personagem.xp).toBe(65)
    expect(repetir.personagem.ouro).toBe(40)
  })

  it("mostra na luta repetida o mesmo valor que será gravado", () => {
    const resultado = { ...vitoria, registro: [{ instanteEmSegundos: 10, agente: 'system' as const, tipo: 'resultado' as const, mensagem: 'Vitória. +35 XP geral.' }] }
    const inicial = criarPartida()
    expect(ajustarRecompensaDaEstrada(inicial, resultado)).toBe(resultado)
    const repetido = { ...inicial, combate: { ...inicial.combate, loboDerrotado: true } }
    const ajustado = ajustarRecompensaDaEstrada(repetido, resultado)
    expect(ajustado.xpConcedido).toBe(5)
    expect(ajustado.registro[0]?.mensagem).toBe('Vitória. +5 XP geral.')
    expect(ajustarRecompensaDaEstrada(repetido, ajustado)).toBe(ajustado)
  })
})
