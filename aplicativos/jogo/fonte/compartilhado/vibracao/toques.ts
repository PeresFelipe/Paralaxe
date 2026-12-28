/** @file O que o celular vibra em cada acontecimento. Função pura: quem vibra é vibrador.ts. */
import type { Efeito } from '@/compartilhado/som/sons'

export type Toque = 'leve' | 'medio' | 'bom' | 'ruim'

/** Só o que merece atenção. Golpe comum, moeda e botão ficam de fora: numa luta longa cansariam a mão. */
const TOQUES: Partial<Record<Efeito, Toque>> = {
  sofrido: 'leve', guarda: 'leve', carta: 'leve', critico: 'medio',
  vitoria: 'bom', nivel: 'bom', obra: 'bom', conquista: 'bom', 'carta-rara': 'bom',
  derrota: 'ruim', erro: 'ruim',
}

export const obterToque = (efeito: Efeito): Toque | null => TOQUES[efeito] ?? null
