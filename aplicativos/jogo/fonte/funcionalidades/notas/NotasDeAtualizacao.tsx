/** @file O que mudou em cada versão, separado entre novidades e correções. */
import JanelaDeLeitura from '@/compartilhado/componentes/JanelaDeLeitura/JanelaDeLeitura'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { NOTAS_DE_ATUALIZACAO, type NotaDeVersao } from './notasDeAtualizacao'
import estilos from './NotasDeAtualizacao.module.css'

function Itens({ tipo, itens }: { tipo: 'novidades' | 'correcoes'; itens: readonly string[] }) {
  if (!itens.length) return null
  return (
    <section className={estilos.secao} data-tipo={tipo}>
      <h4>
        <IconeDoJogo icone={tipo === 'novidades' ? 'livro-abrir' : 'reconstrucao'} tamanho={20} />
        {tipo === 'novidades' ? 'Novidades' : 'Bugs corrigidos'}
      </h4>
      <ul>{itens.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  )
}

/** Conteúdo da janela, separado para funcionar sem o diálogo do navegador. */
export function ListaDeNotas({ notas }: { notas: readonly NotaDeVersao[] }) {
  return (
    <div className={estilos.lista}>
      {notas.map((nota, indice) => (
        <details key={nota.versao} className={estilos.versao} open={indice === 0}>
          <summary>
            <h3>Versão {nota.versao}</h3>
            <span>{nota.data}</span>
          </summary>
          <Itens tipo="novidades" itens={nota.novidades} />
          <Itens tipo="correcoes" itens={nota.correcoes} />
        </details>
      ))}
    </div>
  )
}

export default function NotasDeAtualizacao({ aoFechar }: { aoFechar: () => void }) {
  return <JanelaDeLeitura titulo="Notas de atualização" aoFechar={aoFechar}><ListaDeNotas notas={NOTAS_DE_ATUALIZACAO} /></JanelaDeLeitura>
}
