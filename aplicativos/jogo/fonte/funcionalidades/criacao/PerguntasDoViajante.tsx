/** @file As quatro perguntas e o personagem sugerido. Tocar em uma resposta já avança; voltar mantém o que foi respondido. */
import { useEffect, useRef, useState } from 'react'
import { CLASSES_DE_PERSONAGEM, PRESENTES_INICIAIS } from '@paralaxe/conteudo'
import type { IdDaClasseDoPersonagem, IdDoPresente } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button } from '@/compartilhado/componentes/interface'
import CenaEmPixel from '@/compartilhado/animacao/CenaEmPixel'
import RetratoVivo from '@/compartilhado/animacao/RetratoVivo'
import { PERGUNTAS, sugerirPersonagem } from './sugestaoDePersonagem'
import estilos from './PerguntasDoViajante.module.css'

const listar = new Intl.ListFormat('pt-BR', { type: 'conjunction' })
const obterNome = (id: IdDaClasseDoPersonagem) => CLASSES_DE_PERSONAGEM.find(classe => classe.id === id)!.nome

export default function PerguntasDoViajante({ aoVoltar, aoVerClasses, aoEscolher }: {
  aoVoltar: () => void
  aoVerClasses: (classe: IdDaClasseDoPersonagem) => void
  aoEscolher: (classe: IdDaClasseDoPersonagem, presente: IdDoPresente | null) => void
}) {
  const [escolhas, definirEscolhas] = useState<readonly number[]>([])
  const [indice, definirIndice] = useState(0)
  const [verSegunda, definirVerSegunda] = useState(false)
  const tituloRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => { tituloRef.current?.focus() }, [indice, verSegunda])

  const pergunta = PERGUNTAS[indice]
  if (pergunta) return (
    <div className="criacao-foco amplo">
      <p className="secao-chamada">Pergunta {indice + 1} de {PERGUNTAS.length}</p>
      <h1 className="destaque-titulo" ref={tituloRef} tabIndex={-1}>{pergunta.texto}</h1>
      <div className={estilos.cena} data-cena={pergunta.cena} aria-hidden="true"><CenaEmPixel key={pergunta.cena} cena={pergunta.cena} /></div>
      <div className={estilos.respostas}>
        {pergunta.respostas.map((resposta, posicao) => (
          <Button key={resposta.texto} variant="secondary" fullWidth icon={<IconeDoJogo icone={resposta.icone} tamanho={32} />}
            aria-pressed={escolhas[indice] === posicao}
            onClick={() => {
              definirEscolhas([...escolhas.slice(0, indice), posicao, ...escolhas.slice(indice + 1)])
              definirIndice(indice + 1)
            }}>{resposta.texto}</Button>
        ))}
      </div>
      <Button variant="ghost" onClick={indice === 0 ? aoVoltar : () => definirIndice(indice - 1)}><span aria-hidden="true">←</span> Voltar</Button>
    </div>
  )

  const { principal, segunda, presente } = sugerirPersonagem(escolhas)
  const mostrada = verSegunda && segunda ? segunda : principal!
  const outra = mostrada === segunda ? principal : segunda
  const nome = obterNome(mostrada.classe)
  const nomeDoPresente = PRESENTES_INICIAIS.find(item => item.id === presente)?.nome
  return (
    <div className="criacao-foco amplo">
      <h1 className="destaque-titulo" ref={tituloRef} tabIndex={-1}>{verSegunda ? 'Sua segunda opção' : 'Você combina com'}: {nome}</h1>
      <div className={estilos.cena} data-resultado=""><CenaEmPixel cena="taverna" /><RetratoVivo key={mostrada.classe} idDaClasse={mostrada.classe} /></div>
      <div className={estilos.motivo}>
        <p>Porque você {listar.format(mostrada.motivos)}.</p>
        <p className="atenuado">{CLASSES_DE_PERSONAGEM.find(classe => classe.id === mostrada.classe)!.resumo}{nomeDoPresente ? ` Leva: ${nomeDoPresente}.` : ''}</p>
      </div>
      <div className={estilos.acoes}>
        <Button variant="primary" onClick={() => aoEscolher(mostrada.classe, presente)}>Começar com o {nome}</Button>
        {outra ? <Button variant="secondary" onClick={() => definirVerSegunda(!verSegunda)}>{verSegunda ? 'Voltar para o' : 'Ver a segunda opção:'} {obterNome(outra.classe)}</Button> : null}
        <Button variant="secondary" onClick={() => aoVerClasses(mostrada.classe)}>Ver todas as classes</Button>
      </div>
      <Button variant="ghost" onClick={() => { definirVerSegunda(false); definirIndice(PERGUNTAS.length - 1) }}><span aria-hidden="true">←</span> Mudar respostas</Button>
    </div>
  )
}
