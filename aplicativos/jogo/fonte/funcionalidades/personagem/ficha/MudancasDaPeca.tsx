/** @file O que muda ao trocar de peça: o nome do valor, quanto era e quanto fica. */
import type { LinhaDeComparacao } from '@paralaxe/conteudo'
import { formatarEstatistica, obterTomDaMudanca } from '@/compartilhado/apresentacao/estatisticas'
import estilos from './FichaDoHeroi.module.css'

/** Cada mudança em uma linha: o que é, quanto era e quanto fica. */
export default function MudancasDaPeca({ linhas, vazio = 'Seus números de combate não mudam.' }: { linhas: readonly LinhaDeComparacao[]; vazio?: string }) {
  if (!linhas.length) return <p className={estilos.nota}>{vazio}</p>
  return (
    <dl className={estilos.mudancas}>
      {linhas.map(linha => (
        <div key={linha.chave}>
          <dt>{linha.rotulo}</dt>
          <dd>{formatarEstatistica(linha.chave, linha.antes)} → <span data-tom={obterTomDaMudanca(linha)}>{formatarEstatistica(linha.chave, linha.apos)}</span></dd>
        </div>
      ))}
    </dl>
  )
}
