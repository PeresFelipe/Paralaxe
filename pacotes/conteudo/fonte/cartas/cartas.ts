/** @file Catálogo de cartas: três por ofício, com efeitos que não se sobrepõem, e seis para a luta. */
import type { DefinicaoDeCarta } from '@paralaxe/dominio'

/** Os IDs terminados em `ritmo-e-maestria` são de cartas antigas que ganharam nome e efeito próprios; mudá-los apagaria a carta de quem já a tem. */
export const CARTAS: readonly DefinicaoDeCarta[] = [
  { id: 'carta.mineracao.veio-persistente', espaco: 'mineracao', nome: 'Veio Persistente', raridade: 'comum', descricao: 'Você aprende mais a cada minério.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.mineracao.golpe-preciso', espaco: 'mineracao', nome: 'Golpe Preciso', raridade: 'incomum', descricao: 'Cada minério sai mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.mineracao.ritmo-e-maestria', espaco: 'mineracao', nome: 'Veio Farto', raridade: 'incomum', descricao: 'De tempos em tempos, um minério vem em dobro.', efeito: { tipo: 'itens', valores: [12, 16, 20, 25] } },
  { id: 'carta.lenhador.fio-afiado', espaco: 'lenhador', nome: 'Fio Afiado', raridade: 'comum', descricao: 'Você aprende mais a cada corte.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.lenhador.corte-cadenciado', espaco: 'lenhador', nome: 'Corte Cadenciado', raridade: 'incomum', descricao: 'Cada tora sai mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.lenhador.ritmo-e-maestria', espaco: 'lenhador', nome: 'Lenha em Dobro', raridade: 'incomum', descricao: 'De tempos em tempos, uma tora vem em dobro.', efeito: { tipo: 'itens', valores: [12, 16, 20, 25] } },
  { id: 'carta.pesca.leitura-das-correntes', espaco: 'pesca', nome: 'Leitura das Correntes', raridade: 'comum', descricao: 'Você aprende mais a cada peixe.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.pesca.mao-calma', espaco: 'pesca', nome: 'Mão Calma', raridade: 'incomum', descricao: 'Cada peixe morde mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.pesca.ritmo-e-maestria', espaco: 'pesca', nome: 'Rede Cheia', raridade: 'incomum', descricao: 'De tempos em tempos, um peixe vem em dobro.', efeito: { tipo: 'itens', valores: [12, 16, 20, 25] } },
  { id: 'carta.herbologia.olho-botanico', espaco: 'herbologia', nome: 'Olho Botânico', raridade: 'comum', descricao: 'Você aprende mais a cada erva.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.herbologia.colheita-cuidadosa', espaco: 'herbologia', nome: 'Colheita Cuidadosa', raridade: 'incomum', descricao: 'Cada erva é colhida mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.herbologia.ritmo-e-maestria', espaco: 'herbologia', nome: 'Canteiro Generoso', raridade: 'incomum', descricao: 'De tempos em tempos, uma erva vem em dobro.', efeito: { tipo: 'itens', valores: [12, 16, 20, 25] } },
  { id: 'carta.metalurgia.calor-controlado', espaco: 'metalurgia', nome: 'Calor Controlado', raridade: 'comum', descricao: 'Você aprende mais a cada peça.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.metalurgia.fluxo-do-crisol', espaco: 'metalurgia', nome: 'Fluxo do Crisol', raridade: 'incomum', descricao: 'Cada peça fica pronta mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.metalurgia.ritmo-e-maestria', espaco: 'metalurgia', nome: 'Cadinho Econômico', raridade: 'incomum', descricao: 'De tempos em tempos, uma peça não gasta material.', efeito: { tipo: 'material', valores: [10, 13, 16, 20] } },
  { id: 'carta.forja.martelo-preciso', espaco: 'forja', nome: 'Martelo Preciso', raridade: 'comum', descricao: 'Você aprende mais a cada peça.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.forja.cadencia-da-bigorna', espaco: 'forja', nome: 'Cadência da Bigorna', raridade: 'incomum', descricao: 'Cada peça fica pronta mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.forja.ritmo-e-maestria', espaco: 'forja', nome: 'Sobra de Forja', raridade: 'incomum', descricao: 'De tempos em tempos, uma peça não gasta material.', efeito: { tipo: 'material', valores: [10, 13, 16, 20] } },
  { id: 'carta.culinaria.tempero-equilibrado', espaco: 'culinaria', nome: 'Tempero Equilibrado', raridade: 'comum', descricao: 'Você aprende mais a cada preparo.', efeito: { tipo: 'xp', valores: [12, 16, 20, 25] } },
  { id: 'carta.culinaria.preparo-agil', espaco: 'culinaria', nome: 'Preparo Ágil', raridade: 'incomum', descricao: 'Cada preparo fica pronto mais rápido.', efeito: { tipo: 'tempo', valores: [8, 10, 12, 15] } },
  { id: 'carta.culinaria.ritmo-e-maestria', espaco: 'culinaria', nome: 'Panela Cheia', raridade: 'incomum', descricao: 'De tempos em tempos, um preparo não gasta ingrediente.', efeito: { tipo: 'material', valores: [10, 13, 16, 20] } },
  { id: 'carta.combate.golpe-firme', espaco: 'combate', nome: 'Golpe Firme', raridade: 'comum', descricao: 'Seus golpes e técnicas ferem mais.', efeito: { tipo: 'dano', valores: [4, 6, 8, 10] } },
  { id: 'carta.combate.pele-de-carvalho', espaco: 'combate', nome: 'Pele de Carvalho', raridade: 'comum', descricao: 'Você entra na luta com mais vida.', efeito: { tipo: 'vida', valores: [5, 7, 9, 12] } },
  { id: 'carta.combate.licao-da-estrada', espaco: 'combate', nome: 'Lição da Estrada', raridade: 'comum', descricao: 'Vencer nos caminhos da Aventura ensina mais.', efeito: { tipo: 'licao', valores: [10, 15, 20, 25] } },
  { id: 'carta.combate.pe-firme', espaco: 'combate', nome: 'Pé Firme', raridade: 'incomum', descricao: 'Os golpes do inimigo ferem menos.', efeito: { tipo: 'protecao', valores: [3, 4, 5, 7] } },
  { id: 'carta.combate.olho-do-falcao', espaco: 'combate', nome: 'Olho do Falcão', raridade: 'incomum', descricao: 'Você acerta mais golpes críticos.', efeito: { tipo: 'critico', valores: [4, 6, 8, 10] } },
  { id: 'carta.combate.faro-de-cacador', espaco: 'combate', nome: 'Faro de Caçador', raridade: 'incomum', descricao: 'Os itens dos caminhos da Aventura aparecem mais.', efeito: { tipo: 'saque', valores: [10, 15, 20, 25] } },
]

export function obterDefinicaoDeCarta(idDaCarta: string): DefinicaoDeCarta | null {
  return CARTAS.find(({ id }) => id === idDaCarta) ?? null
}
