/**
 * @file Lições de técnica: nível, atributos e moedas decidem o que se aprende, nunca a classe (GDD §§3, 4 e 18).
 * Aprender guarda a técnica; escolher as quatro em uso continua sendo outra decisão.
 */
import type { ChaveDeAtributo, PartidaLocal } from '../personagem/personagem'

export interface LicaoDeTecnica {
  idDaTecnica: string
  nivel: number
  atributos: Partial<Record<ChaveDeAtributo, number>>
  preco: number
}

export type FaltaDaLicao = { tipo: 'nivel' | 'moedas' | ChaveDeAtributo; exigido: number; atual: number }

/** Só atributos próprios contam: peças emprestam força na luta, não estudo. Vazio quando já dá para aprender. */
export function obterFaltasDaLicao({ personagem }: PartidaLocal, licao: LicaoDeTecnica): FaltaDaLicao[] {
  const exigencias: FaltaDaLicao[] = [
    { tipo: 'nivel', exigido: licao.nivel, atual: personagem.nivel },
    ...Object.entries(licao.atributos).map(([atributo, exigido]) => ({ tipo: atributo as ChaveDeAtributo, exigido, atual: personagem.atributos[atributo as ChaveDeAtributo] })),
    { tipo: 'moedas', exigido: licao.preco, atual: personagem.ouro },
  ]
  return exigencias.filter(({ exigido, atual }) => atual < exigido)
}

export function aprenderTecnica(partida: PartidaLocal, licao: LicaoDeTecnica, agora: string): PartidaLocal {
  const { personagem } = partida
  if (personagem.idsDasHabilidadesConhecidas.includes(licao.idDaTecnica)) throw new Error('Você já conhece essa técnica.')
  if (partida.masmorra.expedicaoAtiva) throw new Error('Termine a expedição antes de aprender uma técnica.')
  if (obterFaltasDaLicao(partida, licao).length > 0) throw new Error('Ainda falta algo para aprender essa técnica.')
  return {
    ...partida,
    atualizadoEm: agora,
    personagem: { ...personagem, ouro: personagem.ouro - licao.preco, idsDasHabilidadesConhecidas: [...personagem.idsDasHabilidadesConhecidas, licao.idDaTecnica] },
  }
}
