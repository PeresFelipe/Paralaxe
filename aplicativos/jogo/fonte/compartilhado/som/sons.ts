/** @file O que toca em cada acontecimento. Funções puras: quem emite o som é tocador.ts. */
import { totalDeMelhoriasDaCidade, type EntradaDoRegistroDeCombate, type PartidaLocal } from '@paralaxe/dominio'
import { lerAcontecimento } from '@/compartilhado/apresentacao/acontecimentos'

export const EFEITOS = [
  'toque', 'confirmar', 'golpe', 'critico', 'errou', 'sofrido', 'guarda', 'aviso', 'cura', 'vitoria', 'derrota',
  'moeda', 'nivel', 'obra', 'conquista', 'erro', 'carta', 'carta-rara',
  'oficio-mineracao', 'oficio-lenhador', 'oficio-pesca', 'oficio-herbologia', 'oficio-metalurgia', 'oficio-forja', 'oficio-culinaria',
] as const
export type Efeito = (typeof EFEITOS)[number]
export const MUSICAS = ['vila', 'luta', 'chefe', 'taverna', 'caverna'] as const
export type Musica = (typeof MUSICAS)[number]

/** Um som por linha do registro: o que mais importa saber sem olhar. */
export function obterSomDoAcontecimento(entrada: EntradaDoRegistroDeCombate): Efeito | null {
  if (entrada.agente === 'parceira') return entrada.tipo === 'postura' ? 'aviso' : !entrada.dano ? 'errou' : entrada.critico ? 'critico' : 'golpe'
  const gestos = lerAcontecimento(entrada, null)
  for (const gesto of gestos) {
    if (gesto.tipo === 'aviso') return 'aviso'
    if (gesto.tipo === 'guarda' || gesto.tipo === 'interrompido') return 'guarda'
    if (gesto.tipo === 'golpe') return !gesto.acertou ? 'errou' : gesto.de === 'inimigo' ? 'sofrido' : gesto.forte ? 'critico' : 'golpe'
    if (gesto.tipo === 'brilho' && gesto.em === 'heroi') return 'cura'
  }
  return null
}

const somarNiveis = (partida: PartidaLocal) => partida.personagem.nivel + Object.values(partida.profissoes).reduce((soma, { nivel, prestigio }) => soma + nivel + prestigio * 100, 0)

/** O acontecimento mais importante entre dois estados do mesmo personagem. */
export function obterSomDaMudanca(antes: PartidaLocal, depois: PartidaLocal): Efeito | null {
  if (antes.idDaPartida !== depois.idDaPartida) return null
  if (somarNiveis(depois) > somarNiveis(antes)) return 'nivel'
  if (totalDeMelhoriasDaCidade(depois.legado) > totalDeMelhoriasDaCidade(antes.legado)) return 'obra'
  return depois.personagem.ouro > antes.personagem.ouro ? 'moeda' : null
}

/** Botões principais têm um som próprio; os demais, um toque discreto. */
export const obterSomDoBotao = (variante: string | undefined): Efeito => variante === 'primary' || variante === 'creation' ? 'confirmar' : 'toque'
