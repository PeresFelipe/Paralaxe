/**
 * @file Encontros sem luta de Cill Bháite: as comportas, que decidem o caminho, e três cenas de quem viveu ali.
 * Ninguém no mosteiro sabe dizer quem fechou as comportas; nenhum texto daqui pode responder.
 */
import type { EventoDaMasmorra } from './eventosDaMasmorra'

const bronze = (quantidade: number) => ({ idDaDefinicao: 'item.mosteiro.bronze', quantidade })
const preparado = (quantidade: number) => ({ idDaDefinicao: 'item.consumivel.campo-preparacao', quantidade })

/** Ficam sempre nas mesmas salas. A água escolhida vale até a próxima comporta. */
export const COMPORTAS: readonly EventoDaMasmorra[] = [
  {
    id: 'comporta-do-claustro', nome: 'Claustro Alagado',
    descricao: 'A água cobre o pátio até os joelhos. Ao lado de uma roda de bronze, uma escada quebrada sobe até as galerias.',
    escolhas: [
      { id: 'baixar', titulo: 'Baixar a água', detalhe: 'Girar a roda cansa um pouco. O chão aparece, com o que estiver nele.', agua: 'baixa',
        relato: 'A roda range e a água desce. A porta do refeitório aparece.', recursos: { folego: -0.15 } },
      { id: 'atravessar', titulo: 'Nadar até a galeria', detalhe: 'Cansa mais, mas a água alta alcança a escada.', agua: 'alta',
        relato: 'Você nada até a escada quebrada e sobe. Num degrau, alguém esqueceu um frasco.', recursos: { folego: -0.35 }, itens: [preparado(1)] },
    ],
  },
  {
    id: 'comporta-da-nave', nome: 'Casa das Comportas',
    descricao: 'Duas correntes seguram a água da igreja. Uma placa gasta traz o nome das salas em duas línguas.',
    escolhas: [
      { id: 'baixar', titulo: 'Baixar a água', detalhe: 'Abre a cripta, embaixo da igreja. Ela está fechada desde a cheia.', agua: 'baixa',
        relato: 'A corrente corre solta. Embaixo do altar, uma laje começa a pingar.', recursos: { folego: -0.15 } },
      { id: 'atravessar', titulo: 'Deixar a água alta', detalhe: 'Nadar até o coro, onde um barco ficou preso.', agua: 'alta',
        relato: 'Você cruza a igreja a nado, por cima dos bancos.', recursos: { folego: -0.35 }, itens: [bronze(1)] },
    ],
  },
]

/** Trocam a busca comum de uma sala nas visitas seguintes. */
export const EVENTOS_DO_MOSTEIRO: readonly EventoDaMasmorra[] = [
  {
    id: 'livros-ao-varal', nome: 'Livros no Varal',
    descricao: 'Páginas secam penduradas em cordas. Quem as pôs ali voltou há pouco tempo: algumas ainda pingam.',
    escolhas: [
      { id: 'ajudar', titulo: 'Virar as páginas', detalhe: 'O outro lado ainda está molhado.',
        relato: 'Você vira folha por folha. O silêncio da sala acalma.', recursos: { mana: 0.35, folego: 0.2 } },
      { id: 'ler', titulo: 'Procurar algo útil', detalhe: 'Há um baú embaixo do varal.',
        relato: 'O baú guardava fechos de bronze e um preparado.', itens: [bronze(1), preparado(1)] },
    ],
  },
  {
    id: 'mesa-de-dois', nome: 'Mesa para Dois',
    descricao: 'Uma mesa de copista com dois bancos: um da altura de um humano, outro bem mais baixo.',
    escolhas: [
      { id: 'sentar', titulo: 'Sentar um pouco', detalhe: 'O banco alto ainda aguenta.',
        relato: 'No tampo, duas letras diferentes copiaram a mesma linha. Você descansa.', recursos: { vida: 0.15, folego: 0.3 } },
      { id: 'gaveta', titulo: 'Abrir a gaveta', detalhe: 'Está emperrada pela umidade.',
        relato: 'A gaveta cede. Dentro havia roupa de trabalho, dobrada com cuidado.', recursos: { folego: -0.1 }, peca: true },
    ],
  },
  {
    id: 'marca-da-cheia', nome: 'Marca da Cheia',
    descricao: 'Riscos na parede medem a água, noite após noite. No último risco, a mesma pergunta em duas línguas: quem fechou?',
    escolhas: [
      { id: 'recolher', titulo: 'Recolher as ferramentas', detalhe: 'Ficaram caídas embaixo dos riscos.',
        relato: 'As ferramentas enferrujaram, mas o bronze continua bom.', itens: [bronze(2)] },
      { id: 'pensar', titulo: 'Ler todos os riscos', detalhe: 'Leva algum tempo.',
        relato: 'Eles subiram os livros antes de subir as próprias camas. Você retoma o fôlego.', recursos: { vida: 0.1, mana: 0.2, folego: 0.2 } },
    ],
  },
]
