/** @file Liga cada classe ao seu GIF e à sua folha de animação. */
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'

/** Relaciona a classe ao arquivo servido por publico. Os caminhos da URL começam em /arte, sem o prefixo publico. */
export const GIFS_DAS_CLASSES: Partial<Record<IdDaClasseDoPersonagem, string>> = {
  guerreiro: "/arte/classes/guerreiro/MattzArt/guerreiro.gif",
  mago: "/arte/classes/mago/LuizMelo/mago.gif",
};

export const FOLHAS_DE_ANIMACAO_DAS_CLASSES: Partial<Record<IdDaClasseDoPersonagem, string>> = {
  cacador: "/arte/classes/cacador/Otsoga/joanna-idle-strip.png?v=2",
  acolito: "/arte/classes/acolito/tattuattor/acolito-idle.png",
  ladino: "/arte/classes/ladino/SpriteForge/ladino-idle.png",
  errante: "/arte/classes/errante/rvros/errante-idle.png",
};
