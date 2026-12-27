/** @file Converte o tempo ausente em um resumo legível. */
export function formatarAusencia(milissegundos: number): string {
  const segundos = Math.max(0, Math.floor(milissegundos / 1000))
  const horas = Math.floor(segundos / 3600)
  const minutos = Math.floor((segundos % 3600) / 60)
  if (horas > 0) return minutos > 0 ? `${horas}h ${minutos}min` : `${horas}h`
  if (minutos > 0) return `${minutos}min`
  return `${segundos}s`
}
