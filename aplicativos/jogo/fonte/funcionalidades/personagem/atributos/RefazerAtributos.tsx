/** @file Devolve os pontos de atributo já usados, em troca de moedas. Pede confirmação, porque o herói enfraquece até redistribuir. */
import { useId, useState } from 'react'
import { CLASSES_DE_PERSONAGEM } from '@paralaxe/conteudo'
import { obterCustoParaRefazerAtributos, PRECO_POR_PONTO_REFEITO, type PartidaLocal } from '@paralaxe/dominio'
import { Button, Card, Modal } from '@/compartilhado/componentes/interface'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import estilos from './RefazerAtributos.module.css'

const pontosEmTexto = (pontos: number) => `${pontos} ${pontos === 1 ? 'ponto' : 'pontos'}`

export default function RefazerAtributos({ partida, aoRefazer }: { partida: PartidaLocal; aoRefazer: () => Promise<void> }) {
  const [aberto, definirAberto] = useState(false)
  const { executar, pendente, erro, mensagem, limparMensagem } = useAcaoAssincrona()
  const id = useId()
  const classe = CLASSES_DE_PERSONAGEM.find(item => item.id === partida.personagem.idDaClasse)
  if (!classe) return null
  const { pontos, preco } = obterCustoParaRefazerAtributos(partida, classe.atributos)
  const faltam = preco - partida.personagem.ouro
  const motivo = pontos === 0 ? 'Você ainda não usou nenhum ponto.' : faltam > 0 ? `Faltam ${faltam.toLocaleString('pt-BR')} moedas.` : null

  return (
    <Card as="section" className={estilos.raiz} aria-labelledby={`${id}-secao`}>
      <div>
        <h2 id={`${id}-secao`}>Refazer atributos</h2>
        <p>{pontos ? `Receba de volta ${pontosEmTexto(pontos)} por ${preco.toLocaleString('pt-BR')} moedas.` : `Custa ${PRECO_POR_PONTO_REFEITO} moedas por ponto usado.`}</p>
        {motivo ? <p id={`${id}-motivo`} data-tom={pontos ? 'atencao' : undefined}>{motivo}</p> : null}
      </div>
      <Button variant="secondary" aria-haspopup="dialog" disabled={motivo !== null} aria-describedby={motivo ? `${id}-motivo` : undefined}
        onClick={() => { limparMensagem(); definirAberto(true) }}>Refazer</Button>
      {aberto ? (
        <Modal className={estilos.janela} labelledBy={`${id}-titulo`} onClose={() => { if (!pendente) definirAberto(false) }}>
          <h2 id={`${id}-titulo`}>Refazer atributos?</h2>
          <p>Você paga {preco.toLocaleString('pt-BR')} moedas e recebe {pontosEmTexto(pontos)} para distribuir de novo. Até lá, o herói fica mais fraco.</p>
          {erro && mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
          <div className={estilos.acoes}>
            <Button variant="secondary" autoFocus disabled={pendente} onClick={() => definirAberto(false)}>Cancelar</Button>
            <Button variant="primary" loading={pendente} disabled={pendente} onClick={() => void executar(async () => { await aoRefazer(); definirAberto(false) })}>Pagar {preco.toLocaleString('pt-BR')}</Button>
          </div>
        </Modal>
      ) : null}
    </Card>
  )
}
