/**
 * @file O viajante na estrada: quatro perguntas que sugerem classe e presente.
 * É só uma sugestão: nada aqui muda atributos, e a pessoa pode escolher outra coisa.
 */
import type { IdDaClasseDoPersonagem, IdDoPresente } from '@paralaxe/dominio'
import type { NomeDoIconeDoJogo } from '@/compartilhado/apresentacao/iconesDosRecursos'
import type { NomeDaCena } from '@/compartilhado/animacao/CenaEmPixel'

type Pontos = Partial<Record<IdDaClasseDoPersonagem, number>>
export interface Resposta {
  texto: string
  icone: NomeDoIconeDoJogo
  /** Completa a frase "porque você…" no resultado. */
  motivo?: string
  pontos?: Pontos
  presente?: IdDoPresente
}
export interface Pergunta { cena: NomeDaCena; texto: string; respostas: readonly Resposta[] }

export const PERGUNTAS: readonly Pergunta[] = [
  { cena: 'estrada', texto: 'Um lobo fecha a estrada. E agora?', respostas: [
    { texto: 'Ergo o escudo e avanço', icone: 'escudo-madeira', motivo: 'encara o perigo de frente', pontos: { guerreiro: 2 } },
    { texto: 'Acerto de longe', icone: 'arco', motivo: 'prefere acertar de longe', pontos: { cacador: 2 } },
    { texto: 'Espero ele errar', icone: 'adaga', motivo: 'espera a hora certa', pontos: { ladino: 2 } },
    { texto: 'Uso o que aprendi nos livros', icone: 'livro-abrir', motivo: 'usa o que estudou', pontos: { mago: 2 } },
  ] },
  { cena: 'dun-liath', texto: 'Um companheiro cai ferido. O que você faz?', respostas: [
    { texto: 'Cuido dele', icone: 'pocao-verde', motivo: 'cuida de quem está ao lado', pontos: { acolito: 2 } },
    { texto: 'Fico na frente dele', icone: 'armadura-ferro', motivo: 'protege o grupo', pontos: { guerreiro: 2 } },
    { texto: 'Acabo logo com a luta', icone: 'espada-longa', motivo: 'resolve a luta depressa', pontos: { ladino: 2, mago: 1 } },
    { texto: 'Vejo do que o grupo precisa', icone: 'equipe', motivo: 'se adapta ao que o grupo precisa', pontos: { errante: 2 } },
  ] },
  { cena: 'relicario', texto: 'Em que você mais confia?', respostas: [
    { texto: 'Nos braços', icone: 'manopla-metal', motivo: 'confia nos braços', pontos: { guerreiro: 2 } },
    { texto: 'Nos olhos', icone: 'arco', motivo: 'confia nos olhos', pontos: { cacador: 2 } },
    { texto: 'Nos reflexos', icone: 'adaga', motivo: 'confia nos reflexos', pontos: { ladino: 2 } },
    { texto: 'Na cabeça', icone: 'orbe-azul', motivo: 'confia na cabeça', pontos: { mago: 2 } },
    { texto: 'Na fé', icone: 'pedraRunica', motivo: 'confia na fé', pontos: { acolito: 2 } },
    { texto: 'Em um pouco de tudo', icone: 'capa', motivo: 'confia em um pouco de tudo', pontos: { errante: 2 } },
  ] },
  { cena: 'mercado', texto: 'O que você leva na bolsa?', respostas: [
    { texto: 'Moedas', icone: 'coroa-moeda', presente: 'moeda-bolsaDeMoedas' },
    { texto: 'Remédio para emergência', icone: 'frasco-vermelho', presente: 'carmesim-frasco' },
    { texto: 'Comida para a viagem', icone: 'cozido-peixe', presente: 'sobrevivencia-estojo' },
    { texto: 'Uma chave estranha', icone: 'chave', presente: 'enferrujada-chave' },
  ] },
]
/** Em empate, vale a pergunta mais direta. */
const PERGUNTA_DO_DESEMPATE = 2

export interface Sugestao { classe: IdDaClasseDoPersonagem; motivos: string[] }

/** Recebe a posição da resposta de cada pergunta e devolve a melhor classe, a segunda opção e o presente. */
export function sugerirPersonagem(escolhas: readonly number[]) {
  const respostas = escolhas.flatMap((escolha, indice) => PERGUNTAS[indice]?.respostas[escolha] ?? [])
  const desempate = PERGUNTAS[PERGUNTA_DO_DESEMPATE]?.respostas[escolhas[PERGUNTA_DO_DESEMPATE] ?? -1]?.pontos ?? {}
  const soma: Pontos = {}
  for (const { pontos } of respostas) {
    for (const [classe, valor] of Object.entries(pontos ?? {}) as [IdDaClasseDoPersonagem, number][]) soma[classe] = (soma[classe] ?? 0) + valor
  }
  const sugestoes: Sugestao[] = (Object.entries(soma) as [IdDaClasseDoPersonagem, number][])
    .sort(([a, pontosA], [b, pontosB]) => pontosB - pontosA || (desempate[b] ?? 0) - (desempate[a] ?? 0))
    .map(([classe]) => ({ classe, motivos: respostas.flatMap(({ pontos, motivo }) => motivo && pontos?.[classe] ? motivo : []) }))
  return {
    principal: sugestoes[0] ?? null,
    segunda: sugestoes[1] ?? null,
    presente: respostas.find(resposta => resposta.presente)?.presente ?? null,
  }
}
