/** Grade ilustrada dos sete ofícios; consulta e trabalho ativo permanecem estados independentes. */
import type { CSSProperties } from 'react'
import type { IdDaProfissao, PartidaLocal } from '@paralaxe/dominio'
import { obterXpDeProfissaoParaProximoNivel } from '@paralaxe/dominio'
import { Button } from '@/components/ui'
import { coletaProfissoes, producaoProfissoes, rotulosDasProfissoes } from '@/rotulosDoJogo'
import { useMovimentoReduzido } from '@/vida/useMovimentoReduzido'
import estilos from './SeletorDeOficios.module.css'

type Propriedades = {
  selecionado: IdDaProfissao
  profissoes: PartidaLocal['profissoes']
  emCurso?: IdDaProfissao | undefined
  aoSelecionar: (id: IdDaProfissao) => void
}

const artes: Record<IdDaProfissao, { movimento: string; estatica: string; descricao: string }> = {
  mineracao: { movimento: '/arte/atividades/mineracao-suave.gif', estatica: '/arte/atividades/mineracao-estatico.png', descricao: 'Veios minerais e galerias escondidas sob a montanha.' },
  lenhador: { movimento: '/arte/atividades/lenhador-suave.gif', estatica: '/arte/atividades/lenhador-estatico.png', descricao: 'Trilhas antigas entre árvores e madeira recém-cortada.' },
  pesca: { movimento: '/arte/atividades/pesca-suave.gif', estatica: '/arte/atividades/pesca-estatico.png', descricao: 'Um recanto tranquilo à beira d’água.' },
  herbologia: { movimento: '/arte/atividades/herbologia-suave.gif', estatica: '/arte/atividades/herbologia-estatico.png', descricao: 'Canteiros, ervas e plantas reunidas para estudo.' },
  metalurgia: { movimento: '/arte/atividades/metalurgia-suave.gif', estatica: '/arte/atividades/metalurgia-estatico.png', descricao: 'A fundição onde minérios ganham novas formas.' },
  forja: { movimento: '/arte/atividades/forja-suave.gif', estatica: '/arte/atividades/forja-estatico.png', descricao: 'Uma oficina aquecida pelo fogo da fornalha.' },
  culinaria: { movimento: '/arte/atividades/culinaria-suave.gif', estatica: '/arte/atividades/culinaria-estatico.png', descricao: 'Uma cozinha acolhedora com panelas sempre prontas.' },
}
const grupos = [
  { titulo: 'Coleta', descricao: 'Explore os recantos de onde vêm as matérias-primas.', profissoes: coletaProfissoes },
  { titulo: 'Produção', descricao: 'Transforme materiais em itens, refeições e equipamentos.', profissoes: producaoProfissoes },
] as const

/** A largura da barra representa a XP já calculada pelo domínio. */
function estiloDaProgressao(percentual: number): CSSProperties {
  return { '--progresso-da-profissao': String(percentual) + '%' } as CSSProperties
}

export function SeletorDeOficios({ selecionado, profissoes, emCurso, aoSelecionar }: Propriedades) {
  const reduzido = useMovimentoReduzido()
  return (
    <nav className={estilos.raiz} aria-label="Áreas de atividades">
      {grupos.map((grupo, indice) => (
        <section className={estilos.grupo} key={grupo.titulo} aria-labelledby={'grupo-oficios-' + indice}>
          <header className={estilos.cabecalhoGrupo}>
            <span className={estilos.indiceGrupo}>0{indice + 1}</span>
            <span className={estilos.textosGrupo}>
              <strong id={'grupo-oficios-' + indice}>{grupo.titulo}</strong>
              <span>{grupo.descricao}</span>
            </span>
          </header>
          <div className={estilos.grade}>
            {grupo.profissoes.map((profissao) => {
              const selecionada = selecionado === profissao
              const progresso = profissoes[profissao]
              const proximoNivel = obterXpDeProfissaoParaProximoNivel(progresso.nivel)
              const percentual = proximoNivel ? Math.max(0, Math.min(100, (progresso.xp / proximoNivel) * 100)) : 100
              const arte = artes[profissao]
              const nome = rotulosDasProfissoes[profissao]
              const ativa = emCurso === profissao
              return (
                <Button
                  key={profissao}
                  variant="secondary"
                  size="md"
                  className={estilos.bloco}
                  aria-pressed={selecionada}
                  aria-label={nome + ', nível ' + progresso.nivel + (ativa ? ', possui trabalho em andamento' : '') + (selecionada ? ', área selecionada para consulta' : ', selecionar área')}
                  onClick={() => aoSelecionar(profissao)}
                >
                  <span className={estilos.conteudo}>
                    <span className={estilos.imagem}>
                      <picture>
                        <source media="(prefers-reduced-motion: reduce)" srcSet={arte.estatica} />
                        <img src={reduzido ? arte.estatica : arte.movimento} alt="" loading={selecionada ? 'eager' : 'lazy'} decoding="async" />
                      </picture>
                      {ativa ? <span className={estilos.seloAtivo}>Trabalho ativo</span> : null}
                      {selecionada ? <span className={estilos.seloSelecao}>Área em consulta</span> : null}
                    </span>
                    <span className={estilos.dados}>
                      <span className={estilos.categoria}>{grupo.titulo}</span>
                      <strong className={estilos.nome}>{nome}</strong>
                      <span className={estilos.descricao}>{arte.descricao}</span>
                      <span className={estilos.linhaNivel}>
                        <span>Nível {progresso.nivel}</span>
                        <span>{progresso.xp.toLocaleString('pt-BR')} XP</span>
                      </span>
                      <span className={estilos.trilhoXp} role="progressbar" aria-label={'Experiência de ' + nome} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percentual)}>
                        <span className={estilos.progressoXp} style={estiloDaProgressao(percentual)} />
                      </span>
                      <span className={estilos.proximoNivel}>
                        {proximoNivel ? (Math.max(0, proximoNivel - progresso.xp).toLocaleString('pt-BR') + ' XP para o próximo nível') : 'Nível máximo desta versão'}
                      </span>
                      {selecionada ? <span className={estilos.dicaSelecao}>Área aberta · atividades e receitas abaixo</span> : null}
                    </span>
                  </span>
                </Button>
              )
            })}
          </div>
        </section>
      ))}
    </nav>
  )
}
