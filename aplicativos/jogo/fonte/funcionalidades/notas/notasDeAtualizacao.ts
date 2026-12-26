/** @file Lê NOTAS-DE-ATUALIZACAO.md, a única fonte das notas. O formato é garantido por ferramentas/verificacoes/verificarNotas.mjs. */
import documento from '../../../../../NOTAS-DE-ATUALIZACAO.md?raw'
import { encurtarVersao } from './versaoDoJogo'

export type NotaDeVersao = { versao: string; data: string; novidades: string[]; correcoes: string[] }

export function lerNotas(texto: string): NotaDeVersao[] {
  const notas: NotaDeVersao[] = []
  let lista: string[] | null = null
  for (const linha of texto.split(/\r?\n/)) {
    const titulo = /^## (\d+\.\d+\.\d+) - (\d{2}\/\d{2}\/\d{4})$/.exec(linha)
    if (titulo) {
      notas.push({ versao: encurtarVersao(titulo[1]!), data: titulo[2]!, novidades: [], correcoes: [] })
      lista = null
      continue
    }
    const nota = notas.at(-1)
    if (!nota) continue
    if (linha === '### Novidades') lista = nota.novidades
    else if (linha === '### Correções') lista = nota.correcoes
    else if (linha.startsWith('- ')) lista?.push(linha.slice(2).trim())
  }
  return notas
}

export const NOTAS_DE_ATUALIZACAO = lerNotas(documento)
