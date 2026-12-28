/**
 * @file Treino da masmorra: três salas inventadas, jogadas com as regras de verdade sobre uma cópia da partida.
 * A cópia vive só na tela; nada do treino é gravado, gasto ou ganho.
 */
import { criarExpedicaoNaMasmorra, derivarEstatisticasDeCombateDoJogador, type DefinicaoDeMasmorra, type PartidaLocal, type RecursosDeCombate } from '@paralaxe/dominio'
import { catalogoDeCombate } from '@/funcionalidades/aventura/duelo/combateDaEstrada'
import type { FormaDeJogar } from '@/funcionalidades/aventura/masmorra/entrada/formaDeJogar'

/** Escolhida para que os três lugares da primeira sala guardem algo; um teste confere. */
export const SEMENTE_DO_TREINO = 5

export const MAPA_DO_TREINO: DefinicaoDeMasmorra = {
  id: 'masmorra.treino', nome: 'Treino', dificuldade: 'facil', procedural: true, idDaSalaInicial: 'treino.busca',
  salas: [
    { id: 'treino.busca', nome: 'Sala de treino', tipo: 'evento', idsDasProximasSalas: ['treino.luta'], pistasDasSaidas: { 'treino.luta': 'Passos pesados do outro lado.' } },
    { id: 'treino.luta', nome: 'Luta de treino', tipo: 'combate', idDaDefinicaoDoInimigo: 'inimigo.crubach', idsDasProximasSalas: ['treino.esquerda', 'treino.direita'],
      pistasDasSaidas: { 'treino.esquerda': 'Cheiro de ferro e poeira.', 'treino.direita': 'Uma luz fraca no fim do corredor.' } },
    { id: 'treino.esquerda', nome: 'Fim do treino', tipo: 'entrada', idsDasProximasSalas: [] },
    { id: 'treino.direita', nome: 'Fim do treino', tipo: 'entrada', idsDasProximasSalas: [] },
  ],
}

export function criarPartidaDeTreino(partida: PartidaLocal, agora: string): PartidaLocal {
  const { vidaMaxima, manaMaxima, folegoMaximo } = derivarEstatisticasDeCombateDoJogador(partida, catalogoDeCombate)
  const recursos: RecursosDeCombate = { vida: vidaMaxima, vidaMaxima, mana: manaMaxima, manaMaxima, folego: folegoMaximo, folegoMaximo }
  return { ...partida, masmorra: { ...partida.masmorra,
    expedicaoAtiva: criarExpedicaoNaMasmorra(partida, MAPA_DO_TREINO, SEMENTE_DO_TREINO, agora, recursos) } }
}

export const terminouOTreino = (partida: PartidaLocal) =>
  MAPA_DO_TREINO.salas.find(sala => sala.id === partida.masmorra.expedicaoAtiva?.idDaSalaAtual)?.idsDasProximasSalas.length === 0

export interface MomentoDoTreino { idDaSala: string; resolvida: boolean; lutando: boolean; rotaSelecionada: string | null; forma: FormaDeJogar }
/** Coincide com o `data-alvo` do lugar que pulsa no modo de botões. */
export type AlvoDoTreino = 'vasculhar' | 'rota' | 'confirmar-rota' | 'lutar' | 'guarda'
export interface PassoDoTreino { numero: number; titulo: string; texto: string; alvo: AlvoDoTreino }
export const TOTAL_DE_PASSOS = 4

/** O passo é deduzido da sala; a mesma sequência serve às duas formas, com instruções próprias. */
export function obterPassoDoTreino({ idDaSala, resolvida, lutando, rotaSelecionada, forma }: MomentoDoTreino): PassoDoTreino {
  const toque = forma === 'toque'
  if (lutando) return { numero: 3, titulo: 'Defenda-se', alvo: 'guarda',
    texto: 'Toque em Erguer guarda quando a barra "Próximo golpe" mudar de cor. As poções ficam ao lado.' }
  if (idDaSala === 'treino.busca') return resolvida
    ? { numero: 2, titulo: 'Passe pela porta', alvo: rotaSelecionada ? 'confirmar-rota' : 'rota',
      texto: toque ? 'Toque na porta aberta para seguir.' : rotaSelecionada ? 'Agora toque em Seguir por esta rota.' : 'Toque no caminho que apareceu abaixo da cena.' }
    : { numero: 1, titulo: 'Vasculhe a sala', alvo: 'vasculhar',
      texto: toque ? 'Toque no barril. Seu herói anda até ele e procura.' : 'Toque em Vasculhar barril, abaixo da cena.' }
  if (!resolvida) return { numero: 3, titulo: 'Comece a luta', alvo: 'lutar',
    texto: toque ? 'Toque no inimigo.' : 'Toque em Entrar em combate.' }
  return { numero: 4, titulo: 'Escolha o caminho', alvo: rotaSelecionada ? 'confirmar-rota' : 'rota',
    texto: toque
      ? rotaSelecionada ? 'Leia a pista abaixo da cena. Toque de novo na mesma porta para entrar.' : 'São duas portas. Toque em uma para ler a pista.'
      : rotaSelecionada ? 'Toque em Seguir por esta rota. O outro caminho se fecha.' : 'Compare as pistas e toque em um caminho.' }
}
