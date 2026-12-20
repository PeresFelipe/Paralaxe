import type { DefinicaoDeCartaDaProfissao } from '@paralaxe/dominio'

/** Catálogo inicial: uma carta de maestria e uma de ritmo para cada profissão. */
export const CARTAS_DA_PROFISSAO: readonly DefinicaoDeCartaDaProfissao[] = [
  { id: 'carta.mineracao.veio-persistente', idDaProfissao: 'mineracao', nome: 'Veio Persistente', raridade: 'comum', descricao: 'A experiência da Mineração aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.mineracao.golpe-preciso', idDaProfissao: 'mineracao', nome: 'Golpe Preciso', raridade: 'incomum', descricao: 'O ciclo de Mineração leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.lenhador.fio-afiado', idDaProfissao: 'lenhador', nome: 'Fio Afiado', raridade: 'comum', descricao: 'A experiência do Lenhador aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.lenhador.corte-cadenciado', idDaProfissao: 'lenhador', nome: 'Corte Cadenciado', raridade: 'incomum', descricao: 'O ciclo do Lenhador leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.pesca.leitura-das-correntes', idDaProfissao: 'pesca', nome: 'Leitura das Correntes', raridade: 'comum', descricao: 'A experiência da Pesca aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.pesca.mao-calma', idDaProfissao: 'pesca', nome: 'Mão Calma', raridade: 'incomum', descricao: 'O ciclo de Pesca leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.herbologia.olho-botanico', idDaProfissao: 'herbologia', nome: 'Olho Botânico', raridade: 'comum', descricao: 'A experiência da Herbologia aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.herbologia.colheita-cuidadosa', idDaProfissao: 'herbologia', nome: 'Colheita Cuidadosa', raridade: 'incomum', descricao: 'O ciclo de Herbologia leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.metalurgia.calor-controlado', idDaProfissao: 'metalurgia', nome: 'Calor Controlado', raridade: 'comum', descricao: 'A experiência da Metalurgia aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.metalurgia.fluxo-do-crisol', idDaProfissao: 'metalurgia', nome: 'Fluxo do Crisol', raridade: 'incomum', descricao: 'O ciclo da Metalurgia leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.forja.martelo-preciso', idDaProfissao: 'forja', nome: 'Martelo Preciso', raridade: 'comum', descricao: 'A experiência da Forja aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.forja.cadencia-da-bigorna', idDaProfissao: 'forja', nome: 'Cadência da Bigorna', raridade: 'incomum', descricao: 'O ciclo da Forja leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
  { id: 'carta.culinaria.tempero-equilibrado', idDaProfissao: 'culinaria', nome: 'Tempero Equilibrado', raridade: 'comum', descricao: 'A experiência da Culinária aumenta em 12%.', efeito: { bonusXpPercentual: 12, reducaoDeTempoPercentual: 0 } },
  { id: 'carta.culinaria.preparo-agil', idDaProfissao: 'culinaria', nome: 'Preparo Ágil', raridade: 'incomum', descricao: 'O ciclo da Culinária leva 8% menos tempo.', efeito: { bonusXpPercentual: 0, reducaoDeTempoPercentual: 8 } },
] as const
