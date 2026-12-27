import { normalizarParaBusca } from '@/compartilhado/apresentacao/textoDeBusca'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
/**
 * @file Consulta de profissões e comandos de coleta, produção e acompanhamento de receitas.
 * Distingue a profissão aberta da profissão realmente ativa. Apenas os callbacks de
 * iniciar/parar alteram o trabalho; navegar ou consultar ingredientes mantém a atividade em andamento.
 */
import { useState } from 'react'
import { VERBOS_DOS_OFICIOS, CARTAS, RECEITAS_INICIAIS_DE_FABRICACAO, ATIVIDADES_OCIOSAS_INICIAIS, obterDefinicaoDeEquipamento } from '@paralaxe/conteudo'
import { aplicarCartaNaAtividade, aplicarCartaNaReceita, NIVEL_MAXIMO_DE_PROFISSAO, OFICIO_DO_CLIMA, type EspacoDaCarta, type PrioridadeDeOficio, obterBonusDaFerramentaDeColeta, obterOportunidadeDeMinigame, obterXpDeProfissaoParaProximoNivel, type PartidaLocal, type IdDaProfissao, type DefinicaoDeAtividadeOciosa, type DefinicaoDeReceitaDeFabricacao } from '@paralaxe/dominio'
import IndicadorDeProgressoOcioso from './IndicadorDeProgressoOcioso'
import { IconeDoJogo, ComparacaoDeEquipamento } from '@/compartilhado/componentes/jogo'
import { obterIconeDoItem, obterIconeDoProduto, iconeDeProfissaoPorId } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { obterGerundio, obterVerboDaReceita, rotulosDosItens, rotulosDasProfissoes } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { obterOrigemCurta } from '@/funcionalidades/inventario/informacoesDosItens'
import { nomesDasDificuldades } from '@/funcionalidades/aventura/masmorra/useMasmorra'
import { Button, Card, Checkbox, ProgressBar, TextField } from '@/compartilhado/componentes/interface'
import { useSomDoOficio } from './useSomDoOficio'
import { SeletorDeOficios } from './SeletorDeOficios'
import { CenaDoOficio } from './CenaDoOficio'
import TelaDaVidaReal, { AtalhoDaVidaReal } from './vida-real/TelaDaVidaReal'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import estilos from './TelaDeAtividades.module.css'
import PainelRapido from '@/compartilhado/componentes/PainelRapido/PainelRapido'
import ListaEmPartes from '@/compartilhado/componentes/ListaEmPartes/ListaEmPartes'
import CartaEmUso from '@/funcionalidades/cartas/CartaEmUso'
import FaixaDoClima from '@/funcionalidades/clima/FaixaDoClima'
import { useClima } from '@/funcionalidades/clima/useClima'
import { formatarNumero, obterXpComCarta } from './visualizacaoDoTrabalho'
import { obterSugestaoDePrioridadeDaJornada } from './sugestaoDePrioridade'

type PropriedadesDeTelaDeAtividades = {
  partida: PartidaLocal
  ultimoResultadoDoTrabalho: string | null
  profissaoSelecionada: IdDaProfissao
  /** Falso enquanto só os quadrados aparecem; o ofício selecionado permanece lembrado. */
  aberto: boolean
  /** Abre um ofício; null recolhe o painel sem alterar o trabalho em curso. */
  aoSelecionarProfissao: (profissao: IdDaProfissao | null) => void
  aoIniciarAtividade: (id: string) => Promise<void>
  aoIniciarAtividadeSecundaria: (id: string) => Promise<void>
  aoPararAtividadeSecundaria: () => Promise<void>
  aoIniciarAtividadeTerciaria: (id: string) => Promise<void>
  aoPararAtividadeTerciaria: () => Promise<void>
  aoIniciarReceita: (id: string) => Promise<void>
  aoIniciarReceitaSecundaria: (id: string) => Promise<void>
  aoPararReceitaSecundaria: () => Promise<void>
  aoIniciarReceitaTerciaria: (id: string) => Promise<void>
  aoPararReceitaTerciaria: () => Promise<void>
  aoAlterarPrioridade: (prioridade: PrioridadeDeOficio) => Promise<void>
  aoResponderMinigame: (profissao: IdDaProfissao, resposta: number) => Promise<void>
  aoPararTrabalho: () => Promise<void>
  aoPrestigiarProfissao: (id: IdDaProfissao) => Promise<void>
  aoTrilhaReceita: (idDaReceita: string) => Promise<void>
  aoVerCartas: (espaco: EspacoDaCarta) => void
  aoPersistir: PersistirAlteracaoDaPartida
}

/** Filtra o catálogo pela profissão selecionada e combina requisitos com o inventário para explicar as ações disponíveis. */
export default function TelaDeAtividades({ partida, ultimoResultadoDoTrabalho, profissaoSelecionada, aberto, aoSelecionarProfissao, aoIniciarAtividade, aoIniciarAtividadeSecundaria, aoPararAtividadeSecundaria, aoIniciarAtividadeTerciaria, aoPararAtividadeTerciaria, aoIniciarReceita, aoIniciarReceitaSecundaria, aoPararReceitaSecundaria, aoIniciarReceitaTerciaria, aoPararReceitaTerciaria, aoAlterarPrioridade, aoResponderMinigame, aoPararTrabalho, aoPrestigiarProfissao, aoTrilhaReceita, aoVerCartas, aoPersistir }: PropriedadesDeTelaDeAtividades) {
  const { executar: agir, pendente, mensagem: acaoErro, limparMensagem } = useAcaoAssincrona()
  const clima = useClima()
  const [busca, definirBusca] = useState('')
  const [materialProcurado, definirMaterialProcurado] = useState<string | null>(null)
  const [naVidaReal, definirNaVidaReal] = useState(false)
  const [mostrarBloqueados, definirMostrarBloqueados] = useState(false)
  const [confirmacao, definirConfirmacao] = useState<{ nome: string; acao: () => Promise<void> } | null>(null)
  const progresso = partida.profissoes[profissaoSelecionada]
  const proximoNivelXp = obterXpDeProfissaoParaProximoNivel(progresso.nivel)
  const atividades: readonly DefinicaoDeAtividadeOciosa[] = ATIVIDADES_OCIOSAS_INICIAIS.filter((atividade) => atividade.idDaProfissao === profissaoSelecionada)
  // Reforço precisa de uma instância escolhida; sua entrada permanece em Personagem → Equipamento.
  const receitas: readonly DefinicaoDeReceitaDeFabricacao[] = RECEITAS_INICIAIS_DE_FABRICACAO.filter((receita) => receita.idDaProfissao === profissaoSelecionada && receita.saida.tipo !== "equipamento-reforco")
  const ocioso = ATIVIDADES_OCIOSAS_INICIAIS.find((atividade) => atividade.id === partida.ocioso.atividadeAtiva?.idDaDefinicaoDaAtividade)
  const secundaria = ATIVIDADES_OCIOSAS_INICIAIS.find(a => a.id === partida.ocioso.atividadeSecundaria?.idDaDefinicaoDaAtividade)
  const terciaria = ATIVIDADES_OCIOSAS_INICIAIS.find(a => a.id === partida.ocioso.atividadeTerciaria?.idDaDefinicaoDaAtividade)
  const fabricar = RECEITAS_INICIAIS_DE_FABRICACAO.find((receita) => receita.id === partida.fabricacao.receitaAtiva?.idDaDefinicaoDaReceita)
  const receitaSecundaria = RECEITAS_INICIAIS_DE_FABRICACAO.find(r => r.id === partida.fabricacao.receitaSecundaria?.idDaDefinicaoDaReceita)
  const receitaTerciaria = RECEITAS_INICIAIS_DE_FABRICACAO.find(r => r.id === partida.fabricacao.receitaTerciaria?.idDaDefinicaoDaReceita)
  const nomearReceita = (receita: DefinicaoDeReceitaDeFabricacao | undefined) => receita && `${obterVerboDaReceita(receita)} ${receita.nome}`
  const trabalho = ocioso?.nome ?? nomearReceita(fabricar)
  const sugestao = obterSugestaoDePrioridadeDaJornada(partida)
  const minigame = obterOportunidadeDeMinigame(partida, profissaoSelecionada, new Date().toISOString())
  const ativoProfissao = ocioso?.idDaProfissao ?? fabricar?.idDaProfissao
  useSomDoOficio(partida, aberto && ativoProfissao === profissaoSelecionada)
  const possuido = (id: string) => partida.personagem.inventario.find((pilha) => pilha.idDaDefinicao === id)?.quantidade ?? 0

  /** Troca ou recolhe a consulta e limpa o erro anterior, sem chamar início, parada ou persistência de atividade. */
  function escolherProfissao(profissao: IdDaProfissao | null, material: string | null = null) {
    definirMaterialProcurado(material)
    limparMensagem()
    definirBusca('')
    aoSelecionarProfissao(profissao)
  }

  function iniciarPrincipal(nome: string, acao: () => Promise<void>) {
    if (trabalho) definirConfirmacao({ nome, acao })
    else void agir(acao)
  }
  const corresponde = (nome: string) => normalizarParaBusca(nome).includes(normalizarParaBusca(busca))
  const verboDoOficio = VERBOS_DOS_OFICIOS[profissaoSelecionada]
  const nivelLiberado = (opcao: DefinicaoDeAtividadeOciosa | DefinicaoDeReceitaDeFabricacao) => progresso.nivel >= opcao.nivelExigidoDaProfissao && progresso.prestigio >= (opcao.prestigioExigido ?? 0)
  // Em curso, receita seguida e materiais procurados vêm primeiro; depois, o mais novo que o ofício já libera.
  const receitaSeguida = RECEITAS_INICIAIS_DE_FABRICACAO.find(receita => receita.id === partida.jornada.meta?.idDaDefinicaoDaReceita)
  const materiaisProcurados = [materialProcurado, ...(receitaSeguida?.ingredientes.filter(({ idDaDefinicao, quantidade }) => possuido(idDaDefinicao) < quantidade).map(({ idDaDefinicao }) => idDaDefinicao) ?? [])]
  const emDestaque = [ocioso, secundaria, terciaria, fabricar, receitaSecundaria, receitaTerciaria].map(opcao => opcao?.id).concat(receitaSeguida?.id)
  const procurado = (opcao: DefinicaoDeAtividadeOciosa | DefinicaoDeReceitaDeFabricacao) => {
    const produto = !('saida' in opcao) ? opcao.idDaDefinicaoDoItemProduzido : opcao.saida.tipo === 'item' ? opcao.saida.idDaDefinicao : null
    return produto !== null && materiaisProcurados.includes(produto)
  }
  const ordenar = <Opcao extends DefinicaoDeAtividadeOciosa | DefinicaoDeReceitaDeFabricacao>(opcoes: readonly Opcao[]) => {
    const posicao = (opcao: Opcao) => emDestaque.includes(opcao.id) || procurado(opcao) ? 0 : nivelLiberado(opcao) ? 1 : 2
    const altura = (opcao: Opcao) => (opcao.prestigioExigido ?? 0) * 100 + opcao.nivelExigidoDaProfissao
    return opcoes.toSorted((a, b) => posicao(a) - posicao(b) || (posicao(a) === 1 ? altura(b) - altura(a) : altura(a) - altura(b)))
  }
  const atividadesVisiveis = ordenar(atividades.filter(a => corresponde(a.nomeDoResultado) && (mostrarBloqueados || nivelLiberado(a) || procurado(a) || [ocioso?.id, secundaria?.id, terciaria?.id].includes(a.id))))
  const receitasVisiveis = ordenar(receitas.filter(r => corresponde(r.nome) && (mostrarBloqueados || nivelLiberado(r) || procurado(r) || [fabricar?.id, receitaSecundaria?.id, receitaTerciaria?.id].includes(r.id))))

  // Um ofício aberto por um atalho vem antes da Vida Real.
  if (naVidaReal && !aberto) return <TelaDaVidaReal partida={partida} aoPersistir={aoPersistir} aoVoltar={() => definirNaVidaReal(false)} />

  return (
    <section className="funcionalidade-telaDoJogo atividades-telaDoJogo" aria-label="Atividades">
      <div className="telaDoJogo-tituloDaSecao">
        <div><h1 className="destaque-titulo">Atividades</h1></div>
      </div>
      <div className={estilos.layout}>
        <SeletorDeOficios aberto={aberto ? profissaoSelecionada : null} emCurso={ativoProfissao} idDoPainel="painel-do-oficio" aoAlternar={escolherProfissao} />
        {aberto ? <section key={profissaoSelecionada} id="painel-do-oficio" className={`atividades-areaDeTrabalho ${estilos.painel}`} aria-labelledby="titulo-do-oficio" aria-busy={pendente}>
          <div className={estilos.painelTitulo}>
            <h2 id="titulo-do-oficio"><IconeDoJogo icone={iconeDeProfissaoPorId[profissaoSelecionada]} tamanho={24} />{rotulosDasProfissoes[profissaoSelecionada]}</h2>
            {ativoProfissao === profissaoSelecionada ? <span className="atividade-estado atividade-estado--executando">{obterGerundio(verboDoOficio)}</span> : null}
            <Button variant="ghost" size="sm" onClick={() => escolherProfissao(null)}>Recolher</Button>
          </div>
          <div className={estilos.workbench}>
            {/* A cena só ocupa espaço no ofício em que há trabalho; nos demais, as opções vêm primeiro. */}
            {ativoProfissao === profissaoSelecionada ? <div className={`atividade-etapa ${estilos.stage}`}>
              <CenaDoOficio profissao={profissaoSelecionada} legenda={trabalho ?? rotulosDasProfissoes[profissaoSelecionada]} emAtividade />
              <div className={`atividade-atualizado ${estilos.currentActivity}`}>
                  <IndicadorDeProgressoOcioso partida={partida} />
                  {secundaria ? <div aria-label="Segundo trabalho em andamento">
                    <p className="secao-chamada">Segundo trabalho</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="secundaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararAtividadeSecundaria)}>Parar</Button>
                  </div> : null}
                  {terciaria ? <div aria-label="Terceiro trabalho em andamento">
                    <p className="secao-chamada">Terceiro trabalho</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="terciaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararAtividadeTerciaria)}>Parar</Button>
                  </div> : null}
                  {receitaSecundaria ? <div aria-label="Segundo trabalho em andamento">
                    <p className="secao-chamada">Segundo trabalho</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="secundaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararReceitaSecundaria)}>Parar</Button>
                  </div> : null}
                  {receitaTerciaria ? <div aria-label="Terceiro trabalho em andamento">
                    <p className="secao-chamada">Terceiro trabalho</p>
                    <IndicadorDeProgressoOcioso partida={partida} espaco="terciaria" compacto />
                    <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(aoPararReceitaTerciaria)}>Parar</Button>
                  </div> : null}
                <div className="atividade-atualizado-acoes">
                  <Button variant="secondary" disabled={pendente} onClick={() => void agir(aoPararTrabalho)}>Parar trabalho</Button>
                </div>
              </div>
            </div> : null}
            <div className={`profissao-nivel-faixa ${estilos.levelStrip}`}>
              <strong>Nível {progresso.nivel}</strong>
              {proximoNivelXp ? <><ProgressBar max={proximoNivelXp} value={progresso.xp} label={`XP de ${rotulosDasProfissoes[profissaoSelecionada]} até o próximo nível`} /><span>{progresso.xp.toLocaleString('pt-BR')} / {proximoNivelXp.toLocaleString('pt-BR')} XP</span></> : <span>Nível máximo</span>}
              {progresso.prestigio >= 2 && ativoProfissao === profissaoSelecionada ? (
                <div className={estilos.prioridade} role="group" aria-label="Prioridade dos trabalhos">
                  <p className="secao-chamada">Qual trabalho anda mais rápido</p>
                  {(['equilibrado', 'principal', 'secundaria'] as const).map(opcao => {
                    const atual = ocioso ? partida.ocioso.prioridade ?? 'equilibrado' : partida.fabricacao.prioridade ?? 'equilibrado'
                    const nome = opcao === 'equilibrado' ? 'Equilibrado' : opcao === 'principal' ? 'Principal' : 'Secundário'
                    return <Button key={opcao} variant="filter" size="sm" aria-pressed={atual === opcao}
                      disabled={pendente} onClick={() => { if (atual !== opcao) void agir(() => aoAlterarPrioridade(opcao)) }}>{nome}</Button>
                  })}
                  {sugestao ? <div className={estilos.sugestao} role="note">
                    <strong>Sugestão: {sugestao.prioridade === 'equilibrado' ? 'Equilibrado' : sugestao.prioridade === 'principal' ? 'Principal' : 'Secundário'}</strong>
                    <p>{sugestao.motivo}</p>
                    <details className={estilos.comparacao}>
                      <summary>Comparar as 3 prioridades</summary>
                      <ol>
                        {sugestao.opcoes.map(opcao => (
                          <li key={opcao.id}>
                            <strong>{opcao.id === 'equilibrado' ? 'Equilibrado' : opcao.id === 'principal' ? 'Principal' : 'Secundário'} · {(opcao.pontuacao * 100).toFixed(0)}/100</strong>
                            <span>{opcao.motivo}</span>
                          </li>
                        ))}
                      </ol>
                    </details>
                    {(ocioso ? partida.ocioso.prioridade ?? 'equilibrado' : partida.fabricacao.prioridade ?? 'equilibrado') !== sugestao.prioridade
                      ? <Button variant="secondary" size="sm" disabled={pendente} onClick={() => void agir(() => aoAlterarPrioridade(sugestao.prioridade))}>Aplicar sugestão</Button>
                      : <span>A prioridade recomendada já está ativa.</span>}
                  </div> : null}
                </div>
              ) : null}
              <details><summary>Prestígio {progresso.prestigio} de 3</summary><p>I: dois trabalhos ao mesmo tempo. II: escolher qual anda mais rápido. III: três trabalhos.</p></details>
              {progresso.nivel >= NIVEL_MAXIMO_DE_PROFISSAO && progresso.prestigio < 3 ? <Button variant="primary" disabled={pendente || Boolean(partida.ocioso.atividadeAtiva || partida.ocioso.atividadeSecundaria || partida.ocioso.atividadeTerciaria || partida.fabricacao.receitaAtiva || partida.fabricacao.receitaSecundaria || partida.fabricacao.receitaTerciaria)} onClick={() => void agir(() => aoPrestigiarProfissao(profissaoSelecionada))}>Realizar Prestígio {progresso.prestigio + 1} · reiniciar ofício</Button> : null}
            </div>
          </div>
          {minigame ? <Card appearance="soft" aria-label="Desafio opcional do ofício">
            <h2>{minigame.nome}</h2>
            <p>{minigame.instrucao}</p>
            <div className="botao-linhaDeDados">
              {minigame.opcoes.map((opcao, indice) => (
                <Button key={opcao} size="sm" variant="secondary" disabled={pendente}
                  onClick={() => void agir(() => aoResponderMinigame(profissaoSelecionada, indice))}>{opcao}</Button>
              ))}
            </div>
            <p className="atenuado">Acertou: +4 XP por ciclo por 3 minutos. Errar não custa nada.</p>
          </Card> : null}
          {acaoErro ? <p className="informacao-alerta" role="alert">{acaoErro}</p> : null}
          {OFICIO_DO_CLIMA[clima] === profissaoSelecionada ? <FaixaDoClima clima={clima} /> : null}
          <CartaEmUso partida={partida} espaco={profissaoSelecionada} aoVerCartas={aoVerCartas} />
          <div className={estilos.options}>
            <div className={estilos.optionsHeading}><h2>{receitas.length ? 'Receitas' : 'Recursos'}</h2><span role="status">{atividadesVisiveis.length + receitasVisiveis.length} de {atividades.length + receitas.length}</span></div>
            <div className={estilos.catalogControls}>
              <TextField label={receitas.length ? 'Buscar receita' : 'Buscar recurso'} value={busca} onChange={event => definirBusca(event.target.value)} placeholder={receitas.length ? 'Buscar receita' : 'Buscar recurso'} />
              <Checkbox className={estilos.futureFilter} label="Mostrar bloqueados" checked={mostrarBloqueados} onChange={event => definirMostrarBloqueados(event.target.checked)} />
            </div>
            <ListaEmPartes key={`recursos-${busca}`} itens={atividadesVisiveis.map((atividade) => {
              const ativo = ocioso?.id === atividade.id
              const ativaSecundaria = secundaria?.id === atividade.id
              const ativaTerciaria = terciaria?.id === atividade.id
              const podeIniciarTerciaria = progresso.prestigio >= 3 && !!secundaria && ocioso?.idDaProfissao === profissaoSelecionada && !ativo && !ativaSecundaria && !ativaTerciaria
              const podeIniciarSecundaria = progresso.prestigio >= 1 && ocioso?.idDaProfissao === profissaoSelecionada && !ativo && !ativaSecundaria && !terciaria
              const desbloqueado = progresso.nivel >= atividade.nivelExigidoDaProfissao && progresso.prestigio >= (atividade.prestigioExigido ?? 0)
              const bonusFerramenta = obterBonusDaFerramentaDeColeta(partida, atividade, obterDefinicaoDeEquipamento)
              const atividadeComCarta = aplicarCartaNaAtividade(partida, atividade, CARTAS)
              return <Card appearance="soft" className={estilos.option} data-active={ativo || ativaSecundaria || ativaTerciaria || undefined} data-alvo={atividade.idDaDefinicaoDoItemProduzido === 'material.cloch' ? 'cloch' : undefined} key={atividade.id}>
                <div className="item-miniatura" aria-hidden="true"><IconeDoJogo icone={obterIconeDoItem(atividade.idDaDefinicaoDoItemProduzido)} tamanho={40} /></div>
                <div className={estilos.optionBody}>
                  <div className={estilos.optionTitle}><h2>{atividade.nomeDoResultado}</h2><span>Tem <strong>{possuido(atividade.idDaDefinicaoDoItemProduzido)}</strong></span></div>
                  <p className={estilos.yield}>{formatarNumero(atividadeComCarta.segundosPorAcao)}s · +{formatarNumero(obterXpComCarta(atividadeComCarta) + bonusFerramenta.xp)} XP{bonusFerramenta.xp ? ` (ferramenta +${bonusFerramenta.xp})` : ''}{bonusFerramenta.itensPercentual ? ` · +${bonusFerramenta.itensPercentual}% de itens` : ''}</p>
                  {!desbloqueado ? <p className="informacao-alerta">Abre no nível {atividade.nivelExigidoDaProfissao}{atividade.prestigioExigido ? ` com Prestígio ${atividade.prestigioExigido}` : ''}.</p> : null}
                  <div className="botao-linhaDeDados">
                  <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={ativo ? `Em curso, parar: ${atividade.nome}` : atividade.nome} onClick={() => ativo ? void agir(aoPararTrabalho) : iniciarPrincipal(atividade.nome, () => aoIniciarAtividade(atividade.id))}>{ativo ? 'Em curso · Parar' : verboDoOficio}</Button>
                  {ativaTerciaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`3º trabalho, parar: ${atividade.nome}`} onClick={() => void agir(aoPararAtividadeTerciaria)}>3º trabalho · Parar</Button>
                    : podeIniciarTerciaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={`+ 3º trabalho: ${atividade.nome}`} onClick={() => void agir(() => aoIniciarAtividadeTerciaria(atividade.id))}>+ 3º trabalho</Button> : null}
                  {ativaSecundaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`2º trabalho, parar: ${atividade.nome}`} onClick={() => void agir(aoPararAtividadeSecundaria)}>2º trabalho · Parar</Button>
                    : podeIniciarSecundaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={`+ 2º trabalho: ${atividade.nome}`} onClick={() => void agir(() => aoIniciarAtividadeSecundaria(atividade.id))}>+ 2º trabalho</Button> : null}
                  </div>
                </div>
              </Card>
            })} />
            <ListaEmPartes key={`receitas-${busca}`} itens={receitasVisiveis.map((receita) => {
              const verbo = obterVerboDaReceita(receita)
              const receitaComCarta = aplicarCartaNaReceita(partida, receita, CARTAS)
              const ativo = fabricar?.id === receita.id
              const ativaSecundaria = receitaSecundaria?.id === receita.id
              const ativaTerciaria = receitaTerciaria?.id === receita.id
              const podeIniciarTerciaria = progresso.prestigio >= 3 && !!receitaSecundaria && fabricar?.idDaProfissao === profissaoSelecionada && receita.saida.tipo !== 'equipamento-reforco' && !ativo && !ativaSecundaria && !ativaTerciaria
              const podeIniciarSecundaria = progresso.prestigio >= 1 && fabricar?.idDaProfissao === profissaoSelecionada
                && fabricar.saida.tipo !== 'equipamento-reforco' && receita.saida.tipo !== 'equipamento-reforco'
                && !ativo && !ativaSecundaria && !receitaTerciaria
              // Esta verificação orienta os botões. O domínio revalida os ingredientes ao executar a operação sobre o estado atual.
              const suficiente = receita.ingredientes.every((ingrediente) => possuido(ingrediente.idDaDefinicao) >= ingrediente.quantidade)
              const dificuldadeRequerida = 'dificuldadeRequerida' in receita ? receita.dificuldadeRequerida : null
              const dificuldadeLiberada = !dificuldadeRequerida ||
                Boolean(partida.masmorra.dificuldadesConcluidas?.includes(dificuldadeRequerida))
              const desbloqueado = progresso.nivel >= receita.nivelExigidoDaProfissao &&
                progresso.prestigio >= (receita.prestigioExigido ?? 0) && dificuldadeLiberada
              return <Card appearance="soft" className={estilos.option} data-active={ativo || ativaSecundaria || ativaTerciaria || undefined} data-alvo={receita.id === 'receita.metalurgia.tratada-cloch' ? 'tratada' : undefined} key={receita.id}>
                <div className="item-miniatura" aria-hidden="true">
                  <IconeDoJogo icone={receita.saida.tipo === 'equipamento-reforco' ? 'ferreiro' : obterIconeDoProduto(receita.saida)} tamanho={40} alternativa={receita.saida.nome.slice(0, 1)} />
                </div>
                <div className={estilos.optionBody}>
                  <h2>{receita.nome}</h2>
                  <p className={estilos.yield}>{receita.saida.tipo === 'item' && receita.saida.quantidade > 1 ? `Rende ${receita.saida.quantidade} · ` : ''}{formatarNumero(receitaComCarta.segundosPorAcao)}s · +{formatarNumero(obterXpComCarta(receitaComCarta))} XP</p>
                  <div className={estilos.ingredients}>
                    {receita.ingredientes.map((ingrediente) => {
                      const quantidade = possuido(ingrediente.idDaDefinicao)
                      const faltante = Math.max(0, ingrediente.quantidade - quantidade)
                      // Os atalhos de materiais procuram tanto coleta direta quanto uma receita intermediária que produza o ingrediente.
                      const origem = ATIVIDADES_OCIOSAS_INICIAIS.find((atividade) => atividade.idDaDefinicaoDoItemProduzido === ingrediente.idDaDefinicao)
                      const producaoOrigem = RECEITAS_INICIAIS_DE_FABRICACAO.find((candidato) => candidato.saida.tipo === 'item' && candidato.saida.idDaDefinicao === ingrediente.idDaDefinicao)
                      const origemProfissao = origem?.idDaProfissao ?? producaoOrigem?.idDaProfissao
                      return (
                        <div className={estilos.ingredientRow} key={ingrediente.idDaDefinicao}>
                          <IconeDoJogo icone={obterIconeDoItem(ingrediente.idDaDefinicao)} tamanho={24} />
                          <span>
                            {rotulosDosItens[ingrediente.idDaDefinicao] ?? ingrediente.idDaDefinicao}{' '}
                            <strong data-tom={faltante ? 'perigo' : undefined}>{quantidade} / {ingrediente.quantidade}</strong>
                          </span>
                          {faltante && origemProfissao ? <Button variant="secondary" size="sm" onClick={() => escolherProfissao(origemProfissao, ingrediente.idDaDefinicao)}>Ver {rotulosDasProfissoes[origemProfissao]} →</Button> : faltante ? <small className="atenuado">{obterOrigemCurta(ingrediente.idDaDefinicao)}</small> : null}
                        </div>
                      )
                    })}
                  </div>
                  {receita.saida.tipo === 'equipamento' ? <details className={estilos.recipeDetails}>
                    <summary>Comparar com o atual</summary>
                    <ComparacaoDeEquipamento partida={partida} idDaReceita={receita.id} />
                  </details> : null}

                  {!dificuldadeLiberada && dificuldadeRequerida
                    ? <p className="informacao-alerta">Vença Dún Liath no {nomesDasDificuldades[dificuldadeRequerida]} antes.</p>
                    : null}                  {!nivelLiberado(receita) ? <p className="informacao-alerta">Abre no nível {receita.nivelExigidoDaProfissao}{receita.prestigioExigido ? ` com Prestígio ${receita.prestigioExigido}` : ''}.</p> : null}
                  <div className="botao-linhaDeDados">{!ativo && desbloqueado && !suficiente ? <p className="atenuado">Faltam materiais.</p> : null}{ativo || (desbloqueado && suficiente) ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={ativo ? `Em curso, parar: ${verbo} ${receita.nome}` : `${verbo} ${receita.nome}`} onClick={() => ativo ? void agir(aoPararTrabalho) : iniciarPrincipal(`${verbo} ${receita.nome}`, () => aoIniciarReceita(receita.id))}>{ativo ? 'Em curso · Parar' : verbo}</Button> : null}
                    {ativaTerciaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`3º trabalho, parar: ${verbo} ${receita.nome}`} onClick={() => void agir(aoPararReceitaTerciaria)}>3º trabalho · Parar</Button>
                      : podeIniciarTerciaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado || !suficiente} aria-label={`+ 3º trabalho: ${verbo} ${receita.nome}`} onClick={() => void agir(() => aoIniciarReceitaTerciaria(receita.id))}>+ 3º trabalho</Button> : null}
                    {ativaSecundaria ? <Button variant="secondary" size="sm" disabled={pendente} aria-label={`2º trabalho, parar: ${verbo} ${receita.nome}`} onClick={() => void agir(aoPararReceitaSecundaria)}>2º trabalho · Parar</Button>
                      : podeIniciarSecundaria ? <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado || !suficiente} aria-label={`+ 2º trabalho: ${verbo} ${receita.nome}`} onClick={() => void agir(() => aoIniciarReceitaSecundaria(receita.id))}>+ 2º trabalho</Button> : null}
                    <Button variant="secondary" size="sm" disabled={pendente || !desbloqueado} aria-label={partida.jornada.meta?.idDaDefinicaoDaReceita === receita.id ? `Na Jornada: ${receita.nome}` : `Seguir ${receita.nome} na Jornada`} onClick={() => void agir(() => aoTrilhaReceita(receita.id))}>{partida.jornada.meta?.idDaDefinicaoDaReceita === receita.id ? 'Na Jornada' : 'Seguir'}</Button></div>
                </div>
              </Card>
            })} />
            {!atividadesVisiveis.length && !receitasVisiveis.length && (atividades.length > 0 || receitas.length > 0) ? <p className="atenuado">Nada com esse nome. Limpe a busca ou mostre os bloqueados.</p> : null}
            {!atividades.length && !receitas.length ? <Card><h2>Nenhuma receita aqui</h2><p className="atenuado">Você melhora equipamentos em Personagem → Herói.</p></Card> : null}
          </div>
          {ultimoResultadoDoTrabalho ? <p className={estilos.result}><span>Último resultado</span><strong>{ultimoResultadoDoTrabalho}</strong></p> : null}
        </section> : <p className={estilos.convite}>Escolha um ofício para ver o que ele coleta ou produz.</p>}
        {aberto ? null : <AtalhoDaVidaReal partida={partida} aoAbrir={() => definirNaVidaReal(true)} />}
      </div>
      {confirmacao ? <PainelRapido rotulo="Trocar de trabalho" aoFechar={() => { if (!pendente) definirConfirmacao(null) }}>
        <h3>{confirmacao.nome}?</h3>
        <p><span data-tom="atencao">Estes trabalhos param.</span> O que você já ganhou continua na bolsa.</p>
        <ul>{[trabalho, secundaria?.nome ?? nomearReceita(receitaSecundaria), terciaria?.nome ?? nomearReceita(receitaTerciaria)].filter(Boolean).map((nome, indice) => <li key={indice}>{nome}</li>)}</ul>
        {acaoErro ? <p role="alert" className="informacao-alerta">{acaoErro}</p> : null}
        <div className="botao-linhaDeDados">
          <Button variant="secondary" disabled={pendente} onClick={() => definirConfirmacao(null)}>Manter</Button>
          <Button variant="primary" disabled={pendente} loading={pendente} onClick={() => { void agir(confirmacao.acao).then(ok => { if (ok) definirConfirmacao(null) }) }}>Trocar</Button>
        </div>
      </PainelRapido> : null}
    </section>
  )
}


