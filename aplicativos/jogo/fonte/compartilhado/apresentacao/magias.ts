/** @file Magias animadas das lutas: qual desenho cada golpe pede. Desenhos de Ansimuz (CC0). */
import { HABILIDADES_DE_COMBATE, INIMIGOS } from '@paralaxe/conteudo'
import type { DefinicaoDeHabilidadeDeCombate, DefinicaoDeInimigo, EntradaDoRegistroDeCombate } from '@paralaxe/dominio'

export type Magia = 'fogo' | 'gelo' | 'arcano' | 'sagrado'
/** `forte` é o quadro mais cheio, mostrado sozinho com movimento reduzido. `noChao`: cai até os pés; senão, estoura no corpo. */
export const MAGIAS: Record<Magia, { arquivo: string; largura: number; altura: number; quadros: number; forte: number; noChao: boolean; escala: number }> = {
  fogo: { arquivo: '/arte/efeitos/magias/fogo.png', largura: 64, altura: 64, quadros: 7, forte: 4, noChao: false, escala: 1 },
  gelo: { arquivo: '/arte/efeitos/magias/gelo.png', largura: 32, altura: 32, quadros: 7, forte: 3, noChao: false, escala: 1.5 },
  arcano: { arquivo: '/arte/efeitos/magias/arcano.png', largura: 64, altura: 88, quadros: 11, forte: 7, noChao: true, escala: 1 },
  sagrado: { arquivo: '/arte/efeitos/magias/sagrado.png', largura: 64, altura: 128, quadros: 10, forte: 6, noChao: true, escala: 1 },
}
/** Milissegundos por quadro na velocidade 1. */
export const QUADRO_DA_MAGIA = 50

const eMagia = (tipo: string | undefined): tipo is Magia => tipo !== undefined && tipo in MAGIAS
const comecaCom = (mensagem: string) => ({ nome }: { nome: string }) => mensagem.startsWith(`${nome} `)

/** Só golpes que acertaram, pelo nome no começo da frase, como o resto da cena. */
export function obterMagia({ agente, tipo, dano, mensagem }: EntradaDoRegistroDeCombate): Magia | null {
  if (!dano || (tipo !== 'habilidade' && tipo !== 'basico')) return null
  let tipoDeDano: string | undefined
  if (agente === 'jogador') {
    const tecnicas: readonly DefinicaoDeHabilidadeDeCombate[] = HABILIDADES_DE_COMBATE
    tipoDeDano = tecnicas.find(comecaCom(mensagem))?.dano?.tipoDeDano
  } else if (agente === 'inimigo' && tipo === 'habilidade') {
    const inimigos: readonly DefinicaoDeInimigo[] = INIMIGOS
    const inimigo = inimigos.find(comecaCom(mensagem))
    // Sem tipo próprio, a habilidade segue o ataque básico do inimigo, como no cálculo do dano.
    tipoDeDano = inimigo?.habilidades.find(({ nome }) => mensagem.startsWith(`${inimigo.nome} usa ${nome} `))?.tipoDeDano ?? inimigo?.tipoDeDanoBasico
  }
  return eMagia(tipoDeDano) ? tipoDeDano : null
}
