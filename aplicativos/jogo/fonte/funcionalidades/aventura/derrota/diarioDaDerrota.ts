/** @file Lê o registro de uma luta perdida e conta o que mais feriu o herói, quanto faltou e o que ajudaria. */
import type { EntradaDoRegistroDeCombate, PartidaLocal, ResultadoDeCombate } from '@paralaxe/dominio'
import { obterPecasDeCombateMelhores } from '@/funcionalidades/personagem/ficha/pecas'
import { contarCurasProntas, CURAS_RECOMENDADAS } from '@/funcionalidades/aventura/suprimentos/suprimentos'

export interface DiarioDaDerrota {
  inimigo: string
  vidaQueFaltava: number
  danoRecebido: number
  /** Do que mais feriu para o que menos feriu. */
  causas: { nome: string; dano: number }[]
  conselhos: string[]
}

const GOLPE_COMUM = 'Golpe comum'
const CONSELHOS_POR_DERROTA = 2

/** Nome do que feriu o herói; nulo quando a linha não é dano sofrido por ele. `alvo` só aparece quando foi outro quem sofreu. */
function lerCausa(entrada: EntradaDoRegistroDeCombate) {
  if (!entrada.dano || entrada.alvo) return null
  if (entrada.agente === 'inimigo') return /usa (.+) e causa/.exec(entrada.mensagem)?.[1] ?? GOLPE_COMUM
  return entrada.tipo === 'situacao' ? /^(\S+) causa/.exec(entrada.mensagem)?.[1] ?? null : null
}

function somarCausas({ registro, danoAosPoucos }: ResultadoDeCombate) {
  const totais = new Map([['Veneno', Math.round(danoAosPoucos?.veneno ?? 0)], ['Queimadura', Math.round(danoAosPoucos?.queimadura ?? 0)]])
  for (const entrada of registro) {
    const nome = lerCausa(entrada)
    if (nome) totais.set(nome, (totais.get(nome) ?? 0) + (entrada.dano ?? 0))
  }
  return [...totais].map(([nome, dano]) => ({ nome, dano })).filter(({ dano }) => dano > 0).sort((a, b) => b.dano - a.dano)
}

/** Começa pelo que mais aumenta a chance de vencer; nunca aconselha o que a pessoa já fez. */
function aconselhar(partida: PartidaLocal, { registro, itensConsumidos }: ResultadoDeCombate, causas: DiarioDaDerrota['causas']) {
  const usouGuarda = registro.some(({ tipo, agente }) => tipo === 'guarda' && agente === 'jogador')
  const avisado = causas.find(({ nome }) => registro.some(({ tipo, mensagem }) => tipo === 'avisoDeAtaque' && mensagem.includes(`prepara ${nome} `)))
  const curas = contarCurasProntas(partida)
  const levadas = curas + itensConsumidos.reduce((soma, { quantidade }) => soma + quantidade, 0)
  const conselhos = [
    levadas < CURAS_RECOMENDADAS ? `Leve pelo menos ${CURAS_RECOMENDADAS} curas prontas.` : null,
    !usouGuarda && avisado ? `Erga a guarda quando ele preparar ${avisado.nome}: o dano cai pela metade.` : null,
    obterPecasDeCombateMelhores(partida).length > 0 ? 'Há peça melhor na sua bolsa. Equipe antes de voltar.' : null,
    partida.personagem.pontosDeAtributoDisponiveis > 0 ? 'Você tem pontos de atributo para distribuir.' : null,
    levadas >= CURAS_RECOMENDADAS && curas < CURAS_RECOMENDADAS ? 'Reponha as curas que você gastou.' : null,
  ].filter(conselho => conselho !== null)
  return conselhos.length ? conselhos.slice(0, CONSELHOS_POR_DERROTA)
    : [usouGuarda ? 'Suba de nível ou faça uma peça melhor na Forja.' : 'Erga a guarda pouco antes do golpe do inimigo.']
}

/** Nulo na vitória. `partida` é a de depois da luta: as curas gastas já saíram dela. */
export function escreverDiarioDaDerrota(partida: PartidaLocal, resultado: ResultadoDeCombate, inimigo: string): DiarioDaDerrota | null {
  if (resultado.desfecho === 'vitoria') return null
  const causas = somarCausas(resultado)
  return {
    inimigo, causas, vidaQueFaltava: Math.ceil(resultado.vidaDoInimigo),
    danoRecebido: causas.reduce((soma, { dano }) => soma + dano, 0),
    conselhos: aconselhar(partida, resultado, causas),
  }
}
