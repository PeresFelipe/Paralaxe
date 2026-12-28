/**
 * @file Mapa declarativo de Cill Bháite, o Mosteiro Alagado.
 * Duas comportas dividem a rota: `agua` diz com que nível cada desvio pode ser alcançado, e os dois sempre se reencontram.
 */
import type { DefinicaoDeMasmorra } from '@paralaxe/dominio'

const bronze = (quantidade: number) => ({ idDaDefinicao: 'item.mosteiro.bronze', quantidade })
const preparado = (quantidade: number) => ({ idDaDefinicao: 'item.consumivel.campo-preparacao', quantidade })

export const CILL_BHAITE_FACIL = {
  id: 'masmorra.cill-bhaite.facil',
  nome: 'Cill Bháite — O Mosteiro Alagado',
  dificuldade: 'facil',
  idDaSalaInicial: 'sala.mosteiro.portaria',
  salas: [
    { id: 'sala.mosteiro.portaria', nome: 'Portaria', tipo: 'entrada', descricao: 'Dois cabides ao lado da porta: um alto, um baixo. As roupas ainda estão neles, duras de lama.', idsDasProximasSalas: ['sala.mosteiro.claustro'] },
    { id: 'sala.mosteiro.claustro', nome: 'Claustro Alagado', tipo: 'evento', idDoEvento: 'comporta-do-claustro', idsDasProximasSalas: ['sala.mosteiro.refeitorio', 'sala.mosteiro.passarela'],
      pistasDasSaidas: { 'sala.mosteiro.refeitorio': 'A porta do refeitório, no chão do pátio.', 'sala.mosteiro.passarela': 'A escada quebrada, que só a água alcança.' } },
    { id: 'sala.mosteiro.refeitorio', nome: 'Refeitório', tipo: 'combate', agua: 'baixa', idDaDefinicaoDoInimigo: 'inimigo.baite', descricao: 'Mesas compridas viradas pela correnteza. Alguém ainda guarda o seu lugar.', idsDasProximasSalas: ['sala.mosteiro.despensa'] },
    { id: 'sala.mosteiro.despensa', nome: 'Despensa', tipo: 'tesouro', descricao: 'Os potes altos ficaram fechados. As etiquetas repetem cada palavra em duas línguas.', premio: { itens: [preparado(2), bronze(1)] }, idsDasProximasSalas: ['sala.mosteiro.copistas'] },
    { id: 'sala.mosteiro.passarela', nome: 'Passarela Podre', tipo: 'armadilha', agua: 'alta', fracaoDeDanoDaArmadilha: 0.1, descricao: 'As tábuas da galeria incharam com a água. Algumas cedem, outras só parecem firmes.', premio: { itens: [bronze(2)] }, idsDasProximasSalas: ['sala.mosteiro.copistas'] },
    { id: 'sala.mosteiro.copistas', nome: 'Sala dos Copistas', tipo: 'combate', idDaDefinicaoDoInimigo: 'inimigo.siocan', descricao: 'A tinta congelou nos potes. O frio vem de quem não saiu daqui.', idsDasProximasSalas: ['sala.mosteiro.scriptorium'] },
    { id: 'sala.mosteiro.scriptorium', nome: 'Scriptorium', tipo: 'tesouro', descricao: 'Uma página do tratado secou aberta sobre a mesa. Na margem, duas mãos discutem uma palavra, e uma terceira pergunta: quem?',
      premio: { itens: [{ idDaDefinicao: 'item.mosteiro.pagina-tratado', quantidade: 1 }], trechoDoTratado: true }, idsDasProximasSalas: ['sala.mosteiro.enfermaria'] },
    { id: 'sala.mosteiro.enfermaria', nome: 'Enfermaria', tipo: 'combate', idDaDefinicaoDoInimigo: 'inimigo.eascann', descricao: 'Camas de dois tamanhos, lado a lado. Os remédios vazaram e a água ficou verde.', idsDasProximasSalas: ['sala.mosteiro.comportas'] },
    { id: 'sala.mosteiro.comportas', nome: 'Casa das Comportas', tipo: 'evento', idDoEvento: 'comporta-da-nave', idsDasProximasSalas: ['sala.mosteiro.cripta', 'sala.mosteiro.coro'],
      pistasDasSaidas: { 'sala.mosteiro.cripta': 'Uma laje embaixo do altar.', 'sala.mosteiro.coro': 'O coro, no alto da igreja.' } },
    { id: 'sala.mosteiro.cripta', nome: 'Cripta', tipo: 'combate', agua: 'baixa', idDaDefinicaoDoInimigo: 'inimigo.baite', descricao: 'Os nomes nas lápides são de humanos e de monstros. Estão em ordem de chegada.', idsDasProximasSalas: ['sala.mosteiro.ossario'] },
    { id: 'sala.mosteiro.ossario', nome: 'Ossário Seco', tipo: 'secreta', descricao: 'A água nunca entrou aqui. Quem fechou esta porta sabia fechar outras.',
      premio: { itens: [bronze(2)], peca: { chance: 1, ids: ['armadura.copista-capuz', 'armadura.copista-luvas', 'armadura.copista-calcas', 'armadura.copista-botas'], comum: 0.55, incomum: 0.4 } }, idsDasProximasSalas: ['sala.mosteiro.passadico'] },
    { id: 'sala.mosteiro.coro', nome: 'Coro Alto', tipo: 'combate', agua: 'alta', idDaDefinicaoDoInimigo: 'inimigo.siocan', descricao: 'As vozes ainda parecem subir daqui. Geada cobre os bancos.', idsDasProximasSalas: ['sala.mosteiro.barco'] },
    { id: 'sala.mosteiro.barco', nome: 'Barco dos Livros', tipo: 'tesouro', descricao: 'Alguém carregou um barco com livros e não voltou para levá-lo. Entre eles, ferramentas de trabalho.',
      premio: { itens: [preparado(2)], peca: { chance: 1, ids: ['arma.mare-espada', 'arma.mare-arco', 'arma.mare-cajado', 'arma.mare-maca', 'arma.mare-adaga', 'arma.mare-lanca'], comum: 0.75, incomum: 0.23 } }, idsDasProximasSalas: ['sala.mosteiro.passadico'] },
    { id: 'sala.mosteiro.passadico', nome: 'Passadiço', tipo: 'evento', idsDasProximasSalas: ['sala.mosteiro.guardiao'] },
    { id: 'sala.mosteiro.guardiao', nome: 'Porta da Torre', tipo: 'elite', idDaDefinicaoDoInimigo: 'inimigo.maor', descricao: 'Ele segura a corrente da última comporta. Não larga nem para lutar.', idsDasProximasSalas: ['sala.mosteiro.lavatorio'] },
    { id: 'sala.mosteiro.lavatorio', nome: 'Lavatório', tipo: 'recuperacao', descricao: 'Água limpa corre por uma bica. É a única sala onde ela está no lugar certo.', idsDasProximasSalas: ['sala.mosteiro.escada'] },
    { id: 'sala.mosteiro.escada', nome: 'Escada da Torre', tipo: 'evento', descricao: 'O sino toca uma vez, espera, e toca de novo. Lá em cima, alguém conta as horas.', idsDasProximasSalas: ['sala.mosteiro.campanario'] },
    { id: 'sala.mosteiro.campanario', nome: 'Campanário', tipo: 'chefe', idDaDefinicaoDoInimigo: 'inimigo.clogaire-fase1', idsDasProximasSalas: [] },
  ],
} as const satisfies DefinicaoDeMasmorra

export const CILL_BHAITE_NORMAL = { ...CILL_BHAITE_FACIL, id: 'masmorra.cill-bhaite.normal', nome: 'Cill Bháite — Normal', dificuldade: 'normal' } as const satisfies DefinicaoDeMasmorra
export const CILL_BHAITE_DIFICIL = { ...CILL_BHAITE_FACIL, id: 'masmorra.cill-bhaite.dificil', nome: 'Cill Bháite — Difícil', dificuldade: 'dificil' } as const satisfies DefinicaoDeMasmorra
export const CILL_BHAITE_IMPOSSIVEL = { ...CILL_BHAITE_FACIL, id: 'masmorra.cill-bhaite.impossivel', nome: 'Cill Bháite — Impossível', dificuldade: 'impossivel' } as const satisfies DefinicaoDeMasmorra
