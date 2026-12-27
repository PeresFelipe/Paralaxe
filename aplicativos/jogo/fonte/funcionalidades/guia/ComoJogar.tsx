/** @file O jogo em seis cenas: abre sozinho na primeira partida e pode ser revisto em Configurações. */
import { useId, useState } from 'react'
import { Button, Modal } from '@/compartilhado/componentes/interface'
import CenaDoGuia, { type AssuntoDoGuia } from './CenaDoGuia'
import estilos from './ComoJogar.module.css'

const LICOES: readonly { cena: AssuntoDoGuia; titulo: string; texto: string }[] = [
  { cena: 'minerar', titulo: 'Trabalhe', texto: 'Escolha um ofício em Atividades. Ele rende sozinho, mesmo com o jogo fechado.' },
  { cena: 'lapidar', titulo: 'Produza', texto: 'Transforme os materiais em equipamentos e comida.' },
  { cena: 'cartas', titulo: 'Equipe cartas', texto: 'Abra pacotes e use uma carta em cada ofício e uma na luta. Repetida sobe de nível.' },
  { cena: 'lutar', titulo: 'Lute', texto: 'Em Aventura, comece pela Estrada Baixa. Trabalhar junta Ânimo, e ele dobra o saque.' },
  { cena: 'obras', titulo: 'Reconstrua', texto: 'Na Cidade, entregue materiais e moedas para restaurar a vila.' },
  { cena: 'taverna', titulo: 'Ajude', texto: 'O Quadro de Pedidos abre na Cidade depois da primeira luta. Três pedidos valem um pacote de cartas.' },
]

export default function ComoJogar({ aoFechar, aoComecar }: {
  aoFechar: () => void
  /** Na primeira partida, a última cena leva direto ao primeiro passo. */
  aoComecar?: () => void
}) {
  const [indice, definirIndice] = useState(0)
  const tituloId = useId()
  const licao = LICOES[indice]!
  const ultima = indice === LICOES.length - 1
  return (
    <Modal className={estilos.janela} labelledBy={tituloId} onClose={aoFechar}>
      <header className={estilos.cabecalho}>
        <h2 id={tituloId}>Como jogar</h2>
        <Button variant={aoComecar ? 'ghost' : 'secondary'} size="sm" onClick={aoFechar} aria-label="Fechar Como jogar">{aoComecar ? 'Pular' : 'Fechar'}</Button>
      </header>
      <CenaDoGuia assunto={licao.cena} />
      <div className={estilos.licao} aria-live="polite">
        <h3>{licao.titulo}</h3>
        <p>{licao.texto}</p>
      </div>
      <footer className={estilos.rodape}>
        <Button variant="secondary" disabled={indice === 0} onClick={() => definirIndice(indice - 1)}>Voltar</Button>
        <span className={estilos.pontos} role="img" aria-label={`Cena ${indice + 1} de ${LICOES.length}`}>
          {LICOES.map((item, posicao) => <i key={item.titulo} data-atual={posicao === indice || undefined} />)}
        </span>
        <Button variant="primary" autoFocus onClick={() => ultima ? (aoComecar ?? aoFechar)() : definirIndice(indice + 1)}>
          {ultima ? aoComecar ? 'Começar a minerar' : 'Entendi' : 'Próximo'}
        </Button>
      </footer>
    </Modal>
  )
}
