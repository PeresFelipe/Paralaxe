/** @file A vitória que uma receita pede, em palavras: "Cill Bháite no Normal". */
import { LUGARES_DAS_MASMORRAS, type DefinicaoDeReceitaDeFabricacao } from '@paralaxe/dominio'
import { nomesDasDificuldades } from './useMasmorra'

export const descreverVitoriaExigida = ({ dificuldadeRequerida, lugarRequerido = 'dun-liath' }: DefinicaoDeReceitaDeFabricacao) =>
  `${LUGARES_DAS_MASMORRAS[lugarRequerido].nome} no ${nomesDasDificuldades[dificuldadeRequerida ?? 'facil']}`
