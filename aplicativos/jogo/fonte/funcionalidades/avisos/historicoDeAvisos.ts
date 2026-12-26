/** @file Avisos já mostrados nesta visita. Não entram no save: ao trocar de personagem ou recarregar, a lista recomeça. */
export type TipoDoAviso = 'informacao' | 'conquista' | 'erro'

export interface AvisoRecente { numero: number; texto: string; tipo: TipoDoAviso; quando: number }
export const LIMITE_DE_AVISOS_RECENTES = 30

export function guardarAvisoRecente(lista: readonly AvisoRecente[], texto: string, tipo: TipoDoAviso, quando: number): AvisoRecente[] {
  return [{ numero: (lista[0]?.numero ?? 0) + 1, texto, tipo, quando }, ...lista].slice(0, LIMITE_DE_AVISOS_RECENTES)
}
