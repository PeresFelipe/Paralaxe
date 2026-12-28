/** @file Traduz cada linha do registro da luta no que a cena deve mostrar. Nenhum número é calculado aqui. */
import type { DefinicaoDeHabilidadeDeCombate, EntradaDoRegistroDeCombate, ResultadoDeCombate } from '@paralaxe/dominio'

export type Lado = 'heroi' | 'inimigo'
export type TomDoTexto = 'dano' | 'critico' | 'sofrido' | 'cura' | 'guarda' | 'aviso' | 'calmo'
export type Gesto =
  | { tipo: 'golpe'; de: Lado; acertou: boolean; forte: boolean }
  | { tipo: 'aviso' }
  | { tipo: 'interrompido' }
  | { tipo: 'guarda'; perfeita: boolean }
  | { tipo: 'brilho'; em: Lado }
  | { tipo: 'texto'; em: Lado; texto: string; tom: TomDoTexto }

/** "Veneno: Ogro perde Vida..." vira "Veneno": o registro começa sempre pelo nome da situação. */
export const lerNomeDaSituacao = (mensagem: string) => mensagem.split(/[: ]/, 1)[0] ?? ''

/** `vidaAnterior` serve só para mostrar quanto uma cura devolveu. */
export function lerAcontecimento(entrada: EntradaDoRegistroDeCombate, vidaAnterior: number | null): Gesto[] {
  const { agente, tipo, dano, critico, mensagem, alvo } = entrada
  const cura = vidaAnterior !== null && entrada.estado ? Math.round(entrada.estado.vida - vidaAnterior) : 0
  const gestos: Gesto[] = []
  const texto = (em: Lado, conteudo: string, tom: TomDoTexto) => gestos.push({ tipo: 'texto', em, texto: conteudo, tom })
  if (agente === 'jogador') {
    if (tipo === 'interromper') { gestos.push({ tipo: 'interrompido' }); texto('inimigo', 'Interrompido!', 'guarda') }
    else if (tipo === 'guarda') {
      const perfeita = mensagem.startsWith('Guarda perfeita')
      gestos.push({ tipo: 'guarda', perfeita })
      if (perfeita) texto('heroi', 'Perfeita!', 'guarda')
    } else if (dano || /\berra\.$/.test(mensagem)) {
      gestos.push({ tipo: 'golpe', de: 'heroi', acertou: Boolean(dano), forte: Boolean(critico) })
      if (dano) texto('inimigo', `−${dano}${critico ? '!' : ''}`, critico ? 'critico' : 'dano')
      else texto('inimigo', 'Errou', 'calmo')
    } else if (tipo !== 'resultado') gestos.push({ tipo: 'brilho', em: 'heroi' })
  } else if (agente === 'inimigo') {
    if (tipo === 'avisoDeAtaque') gestos.push({ tipo: 'aviso' })
    else if (tipo === 'postura') gestos.push({ tipo: 'brilho', em: 'inimigo' })
    else if (tipo === 'basico' || tipo === 'habilidade') {
      gestos.push({ tipo: 'golpe', de: 'inimigo', acertou: Boolean(dano), forte: tipo === 'habilidade' })
      texto('heroi', dano ? `−${dano}` : 'Esquivou', dano ? 'sofrido' : 'calmo')
    }
  } else if (tipo === 'situacao' && alvo === 'inimigo') {
    gestos.push({ tipo: 'brilho', em: 'inimigo' })
    texto('inimigo', dano ? `−${dano}` : lerNomeDaSituacao(mensagem), dano ? 'dano' : 'aviso')
  } else if (tipo === 'situacao' && dano) texto('heroi', `−${dano}`, 'sofrido')
  if (cura > 0) texto('heroi', `+${cura}`, 'cura')
  return gestos
}

/** Segundos em que a técnica continua acesa depois de usada. */
export const BRILHO_DA_TECNICA = 1.2

/** Técnica usada há pouco, para acender na fileira. O registro cita sempre o nome no começo da frase. */
export function obterTecnicaEmUso(resultado: ResultadoDeCombate, instante: number, tecnicas: readonly DefinicaoDeHabilidadeDeCombate[]) {
  const recentes = resultado.registro.filter(e => e.agente === 'jogador' && e.instanteEmSegundos <= instante && e.instanteEmSegundos > instante - BRILHO_DA_TECNICA)
  for (const entrada of recentes.toReversed()) {
    const usada = tecnicas.find(({ nome }) => entrada.mensagem.startsWith(`${nome} `))
    if (usada) return usada.id
  }
  return null
}
