/** @file O que as telas precisam saber sobre quem está jogando e onde o progresso está guardado. */
import type { ContaGoogle, DisponibilidadeDoGoogle } from './contaGoogle'
import type { SituacaoDaConta } from './sincronizacao'

export interface SaveNaConta {
  situacao: SituacaoDaConta
  /** Personagens que ainda estão só neste navegador. */
  soDoNavegador: number
  aoLevar: () => void
  /** Guarda na conta agora, sem esperar o próximo envio. */
  aoSalvar: () => Promise<void>
  /** Um personagem saiu da lista: os números acima precisam ser contados de novo. */
  aoMudarPersonagens: () => void
  /** Apaga os personagens guardados na conta; os deste navegador ficam. */
  aoApagar: () => Promise<void>
}

export interface AcessoDoJogador {
  /** Vazio para quem entrou como convidado. */
  conta: ContaGoogle | null
  disponibilidade: DisponibilidadeDoGoogle
  conectando: boolean
  aoConectar: () => void
  aoDesconectar: () => void
  /** Conta autorizada no servidor a abrir partidas de teste. */
  testes: boolean
  saveNaConta: SaveNaConta | null
}

export const TEXTO_DA_SITUACAO: Record<SituacaoDaConta, string> = {
  'em-dia': 'Seu progresso está guardado na conta.',
  enviando: 'Guardando na conta…',
  'sem-conexao': 'Sem internet. O jogo segue neste navegador e guarda na conta depois.',
  indisponivel: 'O save na conta está fora do ar. Seu progresso segue salvo neste navegador.',
  'sem-sessao': 'Entre de novo com o Google para voltar a guardar na conta.',
  conflito: 'Um personagem também avançou em outro aparelho. Volte à tela de entrada para escolher qual manter.',
  recusado: 'Não foi possível guardar um personagem na conta. Ele segue salvo neste navegador.',
}
