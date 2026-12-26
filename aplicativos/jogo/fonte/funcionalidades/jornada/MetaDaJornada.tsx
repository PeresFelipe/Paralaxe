/**
 * @file Objetivos de fabricação apresentados como diário compacto de Jornada.
 * A seleção é transitória; progresso e persistência continuam nas regras de domínio.
 */
import { obterOrigemCurta } from '@/funcionalidades/inventario/informacoesDosItens'
import { useState } from 'react'
import { RECEITAS_INICIAIS_DE_FABRICACAO, ATIVIDADES_OCIOSAS_INICIAIS, obterDefinicaoDeReceitaDeFabricacao } from '@paralaxe/conteudo'
import { obterProgressoDaMetaDaJornada, type PartidaLocal, type IdDaProfissao, type DefinicaoDeReceitaDeFabricacao } from '@paralaxe/dominio'
import { ComparacaoDeEquipamento, IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { obterIconeDoEquipamento, obterIconeDoItem } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { nomesDasDificuldades } from '@/funcionalidades/aventura/masmorra/useMasmorra'
import { obterVerboDaReceita, rotulosDosItens, rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { Button, ProgressBar, TextField } from '@/compartilhado/componentes/interface'
import { normalizarParaBusca } from '@/compartilhado/apresentacao/textoDeBusca'
import estilos from './MetaDaJornada.module.css'

type Propriedades = {
  partida: PartidaLocal
  aoEscolherMeta: (idDaReceita: string | null) => Promise<void>
  aoAbrirProfissao: (profissao: IdDaProfissao) => void
  aoAbrirEquipamento: () => void
}

/** O reforço exige uma instância de equipamento e não é uma opção de meta geral. */
const receitas: readonly DefinicaoDeReceitaDeFabricacao[] = RECEITAS_INICIAIS_DE_FABRICACAO.filter((receita) => receita.saida.tipo !== 'equipamento-reforco')
const finalidades: Record<string, string> = {
  'receita.forja.giuis-bracadeiras': 'Forje uma peça e compare a proteção com seu equipamento.',
  'receita.metalurgia.tratada-cloch': 'Prepare material usado no Reforço Simples +1 de equipamentos.',
  'receita.culinaria.assado-scadan': 'Prepare uma refeição que recupera Vida e Fôlego em combate.',
  'receita.culinaria.neantog-preparacao': 'Prepare um consumível que recupera Vida em combate.',
}

/** Atalho permanente; apresenta somente a próxima decisão relevante. */
export function ResumoDaMetaDaJornada({ partida, aoAbrir }: { partida: PartidaLocal; aoAbrir: () => void }) {
  const receita = partida.jornada.meta ? obterDefinicaoDeReceitaDeFabricacao(partida.jornada.meta.idDaDefinicaoDaReceita) : null
  const progresso = receita ? obterProgressoDaMetaDaJornada(partida, receita) : null
  return <Button
    variant="journey"
    icon={<IconeDoJogo icone="reconstrucao" tamanho={28} />}
    onClick={aoAbrir}
    aria-haspopup="dialog"
    data-meta-resumo=""
    data-complete={progresso?.concluido ? 'true' : 'false'}
  >
    <span><small>{progresso?.concluido ? 'Meta concluída' : 'Sua meta'}</small>
      <strong>{receita?.nome ?? 'Escolher uma meta'}</strong>
      {progresso ? <span>{progresso.concluido ? 'Escolha a próxima' : progresso.fabricacao ? 'Em andamento' : progresso.pronto ? 'Pronto para fazer' : `${progresso.coletado} / ${progresso.exigido} materiais`}</span> : null}
    </span><span aria-hidden="true">→</span>
  </Button>
}

/** Mantém seleção, edição e ações separadas; a lista não aparece junto de todos os detalhes da meta. */
export default function MetaDaJornada({ partida, aoEscolherMeta, aoAbrirProfissao, aoAbrirEquipamento }: Propriedades) {
  const [escolhendo, definirEscolhendo] = useState(false)
  const [pendente, definirPendente] = useState(false)
  const [busca, definirBusca] = useState('')
  const [erro, definirErro] = useState<string | null>(null)
  const receita = partida.jornada.meta ? obterDefinicaoDeReceitaDeFabricacao(partida.jornada.meta.idDaDefinicaoDaReceita) : null
  const progresso = receita ? obterProgressoDaMetaDaJornada(partida, receita) : null
  const mostrarLista = !receita || escolhendo

  /** Aguarda a persistência antes de substituir a meta e preserva mensagens de erro. */
  async function escolher(id: string | null) {
    if (pendente) return
    definirPendente(true)
    definirErro(null)
    try {
      await aoEscolherMeta(id)
      definirEscolhendo(false)
    } catch (causa) {
      definirErro(causa instanceof Error ? causa.message : 'Não foi possível salvar sua meta.')
    } finally {
      definirPendente(false)
    }
  }

  /** O que ainda falta para a receita ser escolhida; vazio quando já está liberada. */
  function obterRequisitos(candidato: DefinicaoDeReceitaDeFabricacao) {
    const nivelAtual = partida.profissoes[candidato.idDaProfissao].nivel
    return [
      nivelAtual < candidato.nivelExigidoDaProfissao ? `Nível ${candidato.nivelExigidoDaProfissao}` : null,
      partida.profissoes[candidato.idDaProfissao].prestigio < (candidato.prestigioExigido ?? 0) ? `Prestígio ${candidato.prestigioExigido}` : null,
      candidato.dificuldadeRequerida && !partida.masmorra.dificuldadesConcluidas?.includes(candidato.dificuldadeRequerida) ? `Dún Liath ${nomesDasDificuldades[candidato.dificuldadeRequerida]}` : null,
    ].filter(Boolean)
  }

  function opcaoDeReceita(candidato: DefinicaoDeReceitaDeFabricacao) {
    const requisitos = obterRequisitos(candidato)
    const bloqueado = requisitos.length > 0
    return (
      <Button
        variant="ghost"
        key={candidato.id}
        type="button"
        className={estilos.opcao}
        aria-pressed={receita?.id === candidato.id}
        disabled={pendente || bloqueado}
        onClick={() => void escolher(candidato.id)}
      >
        <span className={estilos.opcaoNome}>{candidato.nome}</span>
        {finalidades[candidato.id] ? <span className={estilos.opcaoDescricao}>{finalidades[candidato.id]}</span> : null}
        <span className={estilos.opcaoRodape}>
          <span>{rotulosDasProfissoes[candidato.idDaProfissao]} · {candidato.segundosPorAcao}s</span>
          <strong data-tom={bloqueado ? 'atencao' : undefined}>{bloqueado ? requisitos.join(" · ") : receita?.id === candidato.id ? 'Atual' : 'Escolher'}</strong>
        </span>
      </Button>
    )
  }

  const encontradas = receitas.filter(candidato => normalizarParaBusca(candidato.nome).includes(normalizarParaBusca(busca)))
  const liberadas = encontradas.filter(candidato => obterRequisitos(candidato).length === 0)
  const bloqueadas = encontradas.filter(candidato => obterRequisitos(candidato).length > 0)

  return (
    <section className={estilos.meta} aria-label="Sua meta" aria-busy={pendente}>
      {mostrarLista ? (
        <>
          <div className={estilos.introducao}>
            <h3>{receita ? 'Escolha uma nova meta' : 'Escolha sua próxima meta'}</h3>
            <p className={estilos.muted}>Escolha o que fazer e veja o que falta.</p>
            {receita ? <div className={estilos.metaAtual}>
              <span>Meta atual: <strong>{receita.nome}</strong></span>
              <Button variant="ghost" size="sm" disabled={pendente} onClick={() => definirEscolhendo(false)}>Voltar</Button>
            </div> : null}
          </div>
          <TextField type="search" label="Procurar receita" value={busca} onChange={evento => definirBusca(evento.target.value)} />
          <div className={estilos.options} role="group" aria-label="Receitas disponíveis">
            {liberadas.map(opcaoDeReceita)}
          </div>
          {!liberadas.length && !bloqueadas.length ? <p className={estilos.muted}>Nenhuma receita com esse nome.</p> : null}
          {bloqueadas.length ? (
            <details className={estilos.records}>
              <summary>Ainda bloqueadas ({bloqueadas.length})</summary>
              <div className={estilos.options}>{bloqueadas.map(opcaoDeReceita)}</div>
            </details>
          ) : null}
        </>
      ) : receita && progresso ? (
        <>
          <p className={estilos.sobretitulo}>{progresso.concluido ? 'Conquista' : 'Sua meta'}</p>
          <div className={estilos.title}>
            <IconeDoJogo icone={receita.saida.tipo === 'equipamento' ? obterIconeDoEquipamento(receita.saida.idDaDefinicao) : receita.saida.tipo === 'item' ? obterIconeDoItem(receita.saida.idDaDefinicao) : 'ferreiro'} tamanho={32} />
            <h3>{receita.nome}</h3>
          </div>
          <p className={estilos.muted}>{finalidades[receita.id]}</p>
          {progresso.concluido ? (
            <div className={estilos.completion}>
              <strong data-tom="ganho">Pronto!</strong>
              {receita.saida.tipo === 'equipamento' ? <Button variant="primary" size="sm" onClick={aoAbrirEquipamento}>Ver equipamento</Button> : null}
            </div>
          ) : (
            <>
              <ProgressBar value={progresso.coletado} max={progresso.exigido || 1} label={`Materiais para ${receita.nome}`} />
              <p className={estilos.progressLabel}>{progresso.fabricacao ? 'Em andamento' : progresso.pronto ? 'Materiais reunidos' : `${progresso.coletado} / ${progresso.exigido} materiais na bolsa`}</p>
              <ul className={estilos.ingredients}>
                {progresso.ingredientes.map((ingrediente) => {
                  const origem = ATIVIDADES_OCIOSAS_INICIAIS.find((atividade) => atividade.idDaDefinicaoDoItemProduzido === ingrediente.idDaDefinicao)
                  const producaoOrigem = RECEITAS_INICIAIS_DE_FABRICACAO.find(r => r.saida.tipo === 'item' && r.saida.idDaDefinicao === ingrediente.idDaDefinicao)
                  const oficioOrigem = origem?.idDaProfissao ?? producaoOrigem?.idDaProfissao
                  // Ingredientes usados na fabricação precisam estar no inventário, não apenas no Banco.
                  const guardadoNoBanco = partida.personagem.banco.inventario.find((pilha) => pilha.idDaDefinicao === ingrediente.idDaDefinicao)?.quantidade ?? 0
                  return (
                    <li key={ingrediente.idDaDefinicao}>
                      <div>
                        <strong>{rotulosDosItens[ingrediente.idDaDefinicao] ?? ingrediente.idDaDefinicao}</strong>
                        <span>{ingrediente.possuido} / {ingrediente.quantidade}{' · '}<span data-tom={ingrediente.faltante ? 'perigo' : 'ganho'}>{ingrediente.faltante ? `faltam ${ingrediente.faltante}` : 'reunido'}</span>{ingrediente.faltante && guardadoNoBanco ? ` · ${guardadoNoBanco} no Banco` : ''}</span>
                      </div>
                      {ingrediente.faltante && oficioOrigem ? <Button variant="ghost" size="sm" onClick={() => aoAbrirProfissao(oficioOrigem)}>Ver {rotulosDasProfissoes[oficioOrigem]} →</Button> : ingrediente.faltante ? <small className="atenuado">{obterOrigemCurta(ingrediente.idDaDefinicao)}</small> : null}
                    </li>
                  )
                })}
              </ul>
              <Button variant="primary" size="sm" fullWidth onClick={() => aoAbrirProfissao(receita.idDaProfissao)}>
                {progresso.fabricacao ? 'Ver o trabalho' : `${obterVerboDaReceita(receita)} em ${rotulosDasProfissoes[receita.idDaProfissao]}`}
              </Button>
              <details className={estilos.records}>
                <summary>Comparar com o atual</summary>
                <ComparacaoDeEquipamento partida={partida} idDaReceita={receita.id} />
              </details>
            </>
          )}
          <div className={estilos.actions}>
            <Button variant="secondary" size="sm" disabled={pendente} onClick={() => definirEscolhendo(true)}>
              {progresso.concluido ? 'Escolher próxima meta' : 'Trocar meta'}
            </Button>
            <Button variant="ghost" size="sm" disabled={pendente} onClick={() => void escolher(null)}>Dispensar meta</Button>
          </div>
        </>
      ) : null}

      {erro ? <p role="alert" className="informacao-alerta">{erro}</p> : null}
      {partida.jornada.idsDasReceitasFabricadas.length ? (
        <details className={estilos.records}>
          <summary>Receitas já feitas ({partida.jornada.idsDasReceitasFabricadas.length})</summary>
          <ul>{partida.jornada.idsDasReceitasFabricadas.map((id) => <li key={id}>{obterDefinicaoDeReceitaDeFabricacao(id)?.nome ?? 'Receita de uma jornada anterior'}</li>)}</ul>
        </details>
      ) : null}
    </section>
  )
}

