/** @file Obras da cidade: a vista do lugar, o resumo e a lista de projetos com o que falta para cada um. */
import { IconeDoJogo } from "@/compartilhado/componentes/jogo"
import { obterIconeDoItem, type NomeDoIconeDoJogo } from "@/compartilhado/apresentacao/iconesDosRecursos"
/** Cidade Viva: apresentação de projetos, sem temporizadores ou regras de economia no React. */
import { useMemo, useState } from 'react'
import { Button, Card, ProgressBar } from '@/compartilhado/componentes/interface'
import { DISTRITOS_DA_CIDADE, ESTAGIOS_DA_CIDADE, PREMIO_DA_OBRA, PROJETOS_DA_CIDADE } from '@paralaxe/conteudo'
import { consultarProjeto, obterNivelMaximoDoDistrito, estagioDoLegado, totalDeMelhoriasDaCidade, LIMIARES_DOS_ESTAGIOS, type IdDoDistrito, type PartidaLocal, type SituacaoDoProjeto } from '@paralaxe/dominio'
import CenarioDoMapa from '@/funcionalidades/cidade/mapa/CenarioDoMapa'
import { obterOrigemCurta } from '@/funcionalidades/inventario/informacoesDosItens'
import estilos from './LegadoDaCidade.module.css'

export interface AcoesDoLegado { aoConcluirProjeto: (idDoProjeto: string) => Promise<void> }
const ICONES: Record<IdDoDistrito, NomeDoIconeDoJogo> = {
  praca: 'reconstrucao', taverna: 'caneca', ferreiro: 'ferreiro', mercado: 'barraca',
  banco: 'bau', relicario: 'sacrario', codice: 'livro-abrir', muralhas: 'torre',
}
const FILTROS = ['ativos', 'concluido', 'todos'] as const
type Filtro = (typeof FILTROS)[number]

/** O próprio mapa, recortado no centro: cada obra concluída aparece nele. */
export function CenaDaCidade({ partida }: { partida: PartidaLocal }) {
  const estagio = estagioDoLegado(partida.legado)
  const { nome } = ESTAGIOS_DA_CIDADE[estagio]
  return (
    <div className={estilos.cena} role="img" aria-label={`Vista da Cidade Livre em ${nome}`}>
      <svg viewBox="330 0 540 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <CenarioDoMapa partida={partida} selecionado={null} />
      </svg>
      <div className={estilos.legenda}><IconeDoJogo icone={`emblema-${estagio}`} tamanho={40} /><span>{nome}</span></div>
    </div>
  )
}

function obterVisaoDaCidade(partida: PartidaLocal) {
  const projetos = PROJETOS_DA_CIDADE.map(definicao => ({ definicao, consulta: consultarProjeto(partida, definicao) }))
  const atuais = projetos.filter(item => item.consulta.situacao !== 'concluido' && partida.legado.distritos[item.definicao.distrito] === item.definicao.nivel - 1)
  return { projetos, atuais, prontos: atuais.filter(item => item.consulta.situacao === 'pronto'), desbloqueados: atuais.filter(item => item.consulta.situacao === 'disponivel') }
}

export function ResumoDaCidade({ partida, aoAbrirProjetos }: { partida: PartidaLocal; aoAbrirProjetos: () => void }) {
  const visao = useMemo(() => obterVisaoDaCidade(partida), [partida])
  const total = totalDeMelhoriasDaCidade(partida.legado)
  const projetoEmDestaque = visao.prontos[0] ?? visao.desbloqueados[0] ?? visao.atuais[0]
  return (
    <section className={estilos.resumo} aria-label="Reconstrução da Cidade Livre">
      <CenaDaCidade partida={partida} />
      <Card appearance="soft" className={estilos.cartaoPrincipal}>
        <div className={estilos.tituloDeSecao}>
          <IconeDoJogo icone="reconstrucao" tamanho={40} />
          <div><h2>Reconstrução</h2><span className="atenuado">{total} de {PROJETOS_DA_CIDADE.length} obras concluídas</span></div>
        </div>
        <ProgressBar label="Obras concluídas" value={total} max={PROJETOS_DA_CIDADE.length} />
        {projetoEmDestaque ? (
          <div className={estilos.destaqueProjeto}>
            <IconeDoJogo icone={ICONES[projetoEmDestaque.definicao.distrito]} tamanho={40} />
            <div><strong>{projetoEmDestaque.definicao.nome}</strong><span>{projetoEmDestaque.consulta.motivo ?? 'Pronta para começar.'}</span></div>
          </div>
        ) : <p>Todas as obras terminaram.</p>}
        <Button variant={projetoEmDestaque ? 'primary' : 'secondary'} fullWidth onClick={aoAbrirProjetos}>Ver obras</Button>
      </Card>
    </section>
  )
}

export function PainelDeProjetos({ partida, aoConcluirProjeto }: { partida: PartidaLocal } & AcoesDoLegado) {
  const [filtro, definirFiltro] = useState<Filtro>('ativos')
  const [pendente, definirPendente] = useState<string | null>(null)
  const [confirmando, definirConfirmando] = useState<string | null>(null)
  const [erro, definirErro] = useState<string | null>(null)
  const [conquista, definirConquista] = useState<{ titulo: string; texto: string; estagioAntes: number } | null>(null)
  const visao = useMemo(() => obterVisaoDaCidade(partida), [partida])
  const total = totalDeMelhoriasDaCidade(partida.legado)
  const estagio = estagioDoLegado(partida.legado)
  const ORDEM: Record<SituacaoDoProjeto, number> = { pronto: 0, disponivel: 1, bloqueado: 2, concluido: 3 }
  const concluidos = visao.projetos.filter(item => item.consulta.situacao === 'concluido')
  const obras: Record<Filtro, typeof visao.projetos> = {
    ativos: [...visao.atuais].sort((a, b) => ORDEM[a.consulta.situacao] - ORDEM[b.consulta.situacao]), concluido: concluidos, todos: visao.projetos,
  }
  const listados = obras[filtro]
  const proximoEstagio = ESTAGIOS_DA_CIDADE[estagio + 1]
  const nomes: Record<Filtro, string> = { ativos: 'Próximas', concluido: 'Concluídas', todos: 'Todas' }

  async function construir(id: string, titulo: string, texto: string, premio: string) {
    if (pendente) return
    definirPendente(id)
    definirErro(null)
    definirConquista(null)
    try {
      await aoConcluirProjeto(id)
      definirConfirmando(null)
      definirConquista({ titulo, texto: `${texto} Prêmio: ${premio}.`, estagioAntes: estagio })
    } catch (e) { definirErro(e instanceof Error ? e.message : 'Não foi possível concluir a reconstrução.') }
    finally { definirPendente(null) }
  }
  return (
    <section className="funcionalidade-telaDoJogo" aria-label="Obras de reconstrução">
      <header className="telaDoJogo-tituloDaSecao">
        <h1 className="destaque-titulo">Reconstrução</h1>
      </header>
      <CenaDaCidade partida={partida} />
      <div className={estilos.cabecalhoProjetos}>
        <strong>{total} de {PROJETOS_DA_CIDADE.length} obras concluídas</strong>
        <ProgressBar label="Obras concluídas" value={total} max={PROJETOS_DA_CIDADE.length} />
        <p className="atenuado">Cada obra muda a cidade no mapa e dá um prêmio permanente.{proximoEstagio ? ` Faltam ${(LIMIARES_DOS_ESTAGIOS[estagio + 1] ?? total) - total} para ${proximoEstagio.nome}.` : ''}</p>
      </div>
      {conquista ? <Card className={estilos.celebracao}>
        <p role="status"><strong>{conquista.titulo}: obra concluída!</strong> {conquista.texto}</p>
        {estagio > conquista.estagioAntes ? <p><strong>Novo estágio: {ESTAGIOS_DA_CIDADE[estagio].nome}.</strong></p> : null}
        <Button variant="secondary" size="sm" onClick={() => definirConquista(null)}>Continuar</Button>
      </Card> : null}
      {erro ? <p className={estilos.erro} role="alert">{erro}</p> : null}
      {partida.vigilia.sessaoAtiva ? <p className={estilos.legadoAntigo}>Uma sessão da antiga Vigília foi arquivada na migração. O novo sistema não utiliza cronômetros e não concede novas Brasas.</p> : null}
      {partida.legado.creditosDeTransicao > 0 ? <p className={estilos.legadoAntigo}>Você possui {partida.legado.creditosDeTransicao} créditos históricos. Eles pagam parte das moedas de uma obra.</p> : null}
      <nav className={estilos.filtros} aria-label="Filtrar obras">
        {FILTROS.filter(id => obras[id].length > 0 || id === filtro).map(id => <Button key={id} variant="tab" size="sm" aria-pressed={id === filtro} onClick={() => definirFiltro(id)}>{nomes[id]} {obras[id].length}</Button>)}
      </nav>
      <div className={estilos.grade}>
        {listados.map(({ definicao: projeto, consulta }) => (
          <Card appearance="soft" key={projeto.id} className={estilos.projeto}>
            <div className={estilos.topoProjeto}>
              <IconeDoJogo icone={ICONES[projeto.distrito]} tamanho={40} />
              <div><h2>{projeto.nome}</h2><p className="atenuado">{DISTRITOS_DA_CIDADE.find(d => d.id === projeto.distrito)?.nome} · obra {projeto.nivel} de {obterNivelMaximoDoDistrito(projeto.distrito)}</p></div>
            </div>
            <p className="atenuado">{projeto.descricao}</p>
            <p data-tom="ganho">Prêmio: {PREMIO_DA_OBRA[projeto.distrito](1)}</p>
            {consulta.situacao === 'concluido' ? <p className={estilos.estado} data-tom="ganho">✓ Concluída</p> : null}
            {consulta.situacao === 'concluido' ? null : <>
            {consulta.requisitos.length > 0 ? <ul className={estilos.requisitos} aria-label="Conquistas necessárias">
              {consulta.requisitos.map((r, i) => <li key={`${projeto.id}-${i}`}><span aria-hidden="true">{r.cumprido ? '✓' : '◇'}</span> {r.nome}<span className={estilos.somenteLeitor}>{r.cumprido ? ' (feito)' : ' (falta)'}</span></li>)}
            </ul> : null}
            <div className={estilos.materiais} aria-label="Materiais e recursos necessários">
              {consulta.materiais.map(mat => <div key={mat.idDaDefinicao}>
                <span className={estilos.nomeMaterial}><IconeDoJogo icone={obterIconeDoItem(mat.idDaDefinicao)} tamanho={20} /><span>{mat.nome}{mat.possuido < mat.quantidade && !mat.idDaDefinicao.startsWith('item.dun-liath.') ? <small> {obterOrigemCurta(mat.idDaDefinicao)}</small> : null}</span></span><strong data-tom={mat.possuido >= mat.quantidade ? undefined : 'perigo'}>{Math.min(mat.possuido, mat.quantidade)}/{mat.quantidade}</strong>
              </div>)}
              {consulta.ouroNecessario > 0 ? <div className={estilos.linhaOuro}><span className={estilos.nomeMaterial}><IconeDoJogo icone="coroa-moeda" tamanho={20} />Moedas</span><strong data-tom={consulta.ouroDisponivel >= consulta.ouroNecessario ? undefined : 'perigo'}>{Math.min(consulta.ouroDisponivel, consulta.ouroNecessario)}/{consulta.ouroNecessario}</strong></div> : null}
              {consulta.descontoEmOuro > 0 ? <small>Desconto de {consulta.descontoEmOuro} moedas por {consulta.creditosAplicaveis} créditos históricos.</small> : null}
            </div>
            </>}
            {consulta.situacao === 'pronto' ? (
              confirmando === projeto.id ? <div className={estilos.confirmacao}>
                <p data-tom="atencao">{consulta.ouroNecessario > 0 ? `Entregar os materiais e pagar ${consulta.ouroNecessario} moedas?` : 'Entregar os materiais?'}</p>
                <Button disabled={pendente !== null} variant="primary" onClick={() => void construir(projeto.id, projeto.nome, projeto.conclusao, PREMIO_DA_OBRA[projeto.distrito](1))}>Confirmar</Button>
                <Button disabled={pendente !== null} variant="secondary" onClick={() => definirConfirmando(null)}>Cancelar</Button>
              </div> : <Button disabled={pendente !== null} variant="secondary" onClick={() => definirConfirmando(projeto.id)}>Começar obra</Button>
            ) : null}
          </Card>
        ))}
      </div>
      {listados.length === 0 ? <Card className={estilos.estadoVazio}><p>{total === PROJETOS_DA_CIDADE.length ? 'A cidade está completa.' : 'Nenhuma obra aqui.'}</p></Card> : null}
    </section>
  )
}
