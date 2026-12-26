/** @file Quadrados dos sete ofícios: ícone e nome. Um clique expande o painel do ofício; outro recolhe. */
import type { IdDaProfissao } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button } from '@/compartilhado/componentes/interface'
import { iconeDeProfissaoPorId } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { coletaProfissoes, producaoProfissoes, rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'
import estilos from './SeletorDeOficios.module.css'

type Propriedades = {
  aberto: IdDaProfissao | null
  emCurso?: IdDaProfissao | undefined
  idDoPainel: string
  aoAlternar: (id: IdDaProfissao | null) => void
}

const grupos = [
  { titulo: 'Coleta', profissoes: coletaProfissoes },
  { titulo: 'Produção', profissoes: producaoProfissoes },
] as const

export function SeletorDeOficios({ aberto, emCurso, idDoPainel, aoAlternar }: Propriedades) {
  return (
    <nav className={estilos.raiz} aria-label="Ofícios">
      {grupos.map((grupo, indice) => (
        <section className={estilos.grupo} key={grupo.titulo} aria-labelledby={'grupo-oficios-' + indice}>
          <h2 data-rotulo className={estilos.titulo} id={'grupo-oficios-' + indice}>{grupo.titulo}</h2>
          <div className={estilos.grade}>
            {grupo.profissoes.map((profissao) => {
              const expandido = aberto === profissao
              const ativa = emCurso === profissao
              const nome = rotulosDasProfissoes[profissao]
              return (
                <Button
                  key={profissao}
                  variant="ghost"
                  size="md"
                  className={estilos.quadrado}
                  aria-expanded={expandido}
                  aria-controls={expandido ? idDoPainel : undefined}
                  aria-label={nome + (ativa ? ', trabalho em andamento' : '')}
                  onClick={() => aoAlternar(expandido ? null : profissao)}
                >
                  <IconeDoJogo icone={iconeDeProfissaoPorId[profissao]} tamanho={48} />
                  <span className={estilos.nome}>{nome}</span>
                  {ativa ? <span className={estilos.sinal} /> : null}
                </Button>
              )
            })}
          </div>
        </section>
      ))}
    </nav>
  )
}
