/**
 * @file Grade reutilizada pela bolsa completa e pelos resumos compactos.
 * Converte pilhas e equipamentos guardados em entradas visuais, oferece filtros e
 * inspeção, e encaminha o comando de equipar quando esse callback estiver disponível.
 */
import { obterTomDaOcupacao, obterTomDaRaridade } from '@/compartilhado/apresentacao/tons'
import { useRef, useState } from 'react'
import { obterDefinicaoDeEquipamento, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem } from '@paralaxe/conteudo'
import { estaTravado, obterLimiteDeEspacosDoInventario, obterUsoDeEspacosDoInventario, obterValorPrincipalDoEquipamento, type PartidaLocal } from '@paralaxe/dominio'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { obterIconeDoEquipamento, obterIconeDoItem } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDasRaridades, rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { Button, ProgressBar, SelectField, TextField } from '@/compartilhado/componentes/interface'
import { mensagensDeErroDaInterface } from '@/compartilhado/apresentacao/rotulosDaInterface'
import MudancasDaPeca from '@/funcionalidades/personagem/ficha/MudancasDaPeca'
import InformacoesDoItem from './InformacoesDoItem'
import { CHAVE_DA_ORDEM_DA_BOLSA, ORDENS_DA_BOLSA, ordenarBolsa, rotulosDasOrdens } from './ordemDaBolsa'
import { guardarOpcao, lerOpcao } from '@/compartilhado/preferencias/preferenciasDeLeitura'
import Cadeado from './Cadeado'
import { useListaAnimada } from '@/compartilhado/animacao/useListaAnimada'
import { descreverAfixos, descreverArma, descreverEfeitoUnico, obterMudancasAoVestir } from '@/funcionalidades/personagem/ficha/pecas'
import estilos from './GradeDoInventario.module.css'
import { obterPercentualDeOcupacao } from './obterPercentualDeOcupacao'

const ITENS_PARA_BUSCAR = 24
type Filtro = "todos" | 'material' | "consumivel" | "equipamento"

/** Busca sem depender de acentos: os nomes irlandeses são difíceis de digitar. */
const normalizar = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

/** Apresenta até oito entradas no modo compacto e todos os espaços da mochila no modo completo. */
export default function GradeDoInventario({ partida, compacto = false, aoEquipar, aoAlternarTrava }: {
  partida: PartidaLocal
  compacto?: boolean
  aoEquipar?: (id: string) => Promise<void>
  aoAlternarTrava?: (id: string) => Promise<void>
}) {
  const [filtro, definirFiltro] = useState<Filtro>("todos")
  const [busca, definirBusca] = useState('')
  const [ordem, definirOrdem] = useState(() => lerOpcao(CHAVE_DA_ORDEM_DA_BOLSA, ORDENS_DA_BOLSA))
  const [selecionado, definirSelecionado] = useState<string | null>(null)
  const [pendente, definirPendente] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const listaAnimada = useListaAnimada()
  const legendaRef = useRef<HTMLDivElement>(null)
  const espacosOcupados = obterUsoDeEspacosDoInventario(partida)
  const limiteDeEspacos = obterLimiteDeEspacosDoInventario(partida)
  const ocupacao = obterPercentualDeOcupacao(espacosOcupados, limiteDeEspacos)
  const equipado = new Set(Object.values(partida.personagem.equipamento))
  // Pilhas usam o ID da definição; equipamentos usam o ID da instância para distinguir cópias com a mesma aparência.
  const itens = ordenarBolsa([
    ...partida.personagem.inventario.map((pilha) => ({
      id: pilha.idDaDefinicao, nome: rotulosDosItens[pilha.idDaDefinicao] ?? pilha.idDaDefinicao,
      quantidade: pilha.quantidade, icone: obterIconeDoItem(pilha.idDaDefinicao),
      tipo: pilha.idDaDefinicao.startsWith('material.') ? 'material' : "consumivel", raridade: undefined,
    })),
    ...partida.personagem.itensDeEquipamento.filter((item) => !equipado.has(item.idDaInstancia)).map((item) => {
      const definicao = obterDefinicaoDeEquipamento(item.idDaDefinicao)
      return { id: item.idDaInstancia, nome: definicao?.efeitoUnico ? definicao.nome : `${definicao?.nome ?? item.idDaDefinicao} +${item.nivelDeReforco}`,
        quantidade: 1, icone: obterIconeDoEquipamento(item.idDaDefinicao), tipo: "equipamento", raridade: item.raridade ?? ('comum' as const) }
    }),
  ], compacto ? 'chegada' : ordem)
  const termo = normalizar(busca)
  const exibido = itens.filter((item) => (filtro === "todos" || item.tipo === filtro) && normalizar(item.nome).includes(termo))
  const visivel = compacto ? exibido.slice(0, 8) : exibido
  const selecionadoItem = itens.find((item) => item.id === selecionado)
  const peca = selecionadoItem?.tipo === 'equipamento'
    ? partida.personagem.itensDeEquipamento.find((item) => item.idDaInstancia === selecionado)
    : undefined
  const definicao = peca && obterDefinicaoDeEquipamento(peca.idDaDefinicao)
  const pecaEmUso = definicao && partida.personagem.itensDeEquipamento.find(
    (item) => item.idDaInstancia === partida.personagem.equipamento[definicao.espaco],
  )
  const definicaoEmUso = pecaEmUso && obterDefinicaoDeEquipamento(pecaEmUso.idDaDefinicao)
  // O Mercado não compra itens de história nem relíquias; travar esses não mudaria nada.
  const podeTravar = Boolean(aoAlternarTrava && selecionadoItem) &&
    (peca ? obterPrecoDeVendaDoEquipamento(peca.idDaDefinicao) : obterPrecoDeVendaDoItem(selecionado ?? '')) !== null
  const valor = peca && definicao ? obterValorPrincipalDoEquipamento(definicao, peca.nivelDeReforco) : null
  const valorEmUso = pecaEmUso && definicaoEmUso && definicaoEmUso.estatisticaPrincipal?.tipo === definicao?.estatisticaPrincipal?.tipo
    ? obterValorPrincipalDoEquipamento(definicaoEmUso, pecaEmUso.nivelDeReforco)
    : null
  const atributo = definicao?.estatisticaPrincipal?.tipo === 'ataque' ? 'Poder' : 'Defesa'
  // Espaços vazios completam somente a visão de todos os itens; filtros não devem parecer aumentar a capacidade disponível.
  const vazio = filtro === "todos" ? Math.max(0, (compacto ? 8 : 0) - visivel.length) : 0

  /** Espera a alteração persistida antes de fechar a inspeção e preserva uma mensagem local em caso de falha. */
  async function equipar(id: string) {
    if (!aoEquipar || pendente) return
    definirPendente(true)
    definirErro(null)
    try {
      await aoEquipar(id)
      definirSelecionado(null)
      legendaRef.current?.focus()
    }
    catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : mensagensDeErroDaInterface.equiparItem) }
    finally { definirPendente(false) }
  }

  async function alternarTrava(id: string) {
    if (!aoAlternarTrava || pendente) return
    definirPendente(true)
    definirErro(null)
    try { await aoAlternarTrava(id) }
    catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : mensagensDeErroDaInterface.equiparItem) }
    finally { definirPendente(false) }
  }

  return <div className={`${estilos.grid} ${compacto ? estilos.compact : estilos.completa}`}>
    <div className={estilos.legend} ref={legendaRef} tabIndex={-1}>
      <span>{compacto ? 'Na bolsa' : 'Bolsa do viajante'}</span>
      <strong data-tom={obterTomDaOcupacao(espacosOcupados, limiteDeEspacos)}>{espacosOcupados} / {limiteDeEspacos} espaços</strong>
    </div>
    <div className={`${estilos.capacity} ${ocupacao >= 85 ? estilos.capacityWarn : ''}`} data-ocupacao={ocupacao >= 100 ? 'cheia' : ocupacao >= 85 ? 'alta' : 'normal'}>
      <ProgressBar max={limiteDeEspacos || 1} value={espacosOcupados} label="Espaços da bolsa ocupados" />
      {ocupacao >= 85 ? <span data-tom={ocupacao >= 100 ? 'perigo' : 'atencao'}>{ocupacao >= 100 ? 'Bolsa cheia' : 'Pouco espaço restante'}</span> : null}
    </div>
    <p className={estilos.resultadoFiltro} role="status" aria-live="polite" aria-atomic="true">
      {filtro === "todos" ? null : `${exibido.length} ${exibido.length === 1 ? 'item encontrado' : 'itens encontrados'} em ${filtro === 'material' ? 'Materiais' : filtro === 'consumivel' ? 'Outros itens' : 'Equipamentos'}.`}
    </p>
    {!compacto && new Set(itens.map((item) => item.tipo)).size > 1 ? <div className={estilos.filters} aria-label="Filtrar bolsa">
      {([["todos", 'Tudo'], ['material', 'Materiais'], ["consumivel", 'Outros itens'], ["equipamento", 'Equipamentos']] as const).map(([id, rotulo]) =>
        <Button key={id} variant="filter" aria-pressed={filtro === id} onClick={() => { definirFiltro(id); definirSelecionado(null) }}>{rotulo}</Button>)}
    </div> : null}
    {!compacto && itens.length > ITENS_PARA_BUSCAR ? <TextField className={estilos.busca ?? ""} label="Procurar item" type="search" value={busca} onChange={(evento) => { definirBusca(evento.target.value); definirSelecionado(null) }} /> : null}
    {!compacto && itens.length > 1 ? <SelectField className={estilos.ordem ?? ''} label="Ordenar por" value={ordem} onChange={(evento) => {
      const nova = ORDENS_DA_BOLSA.find((opcao) => opcao === evento.target.value) ?? 'chegada'
      definirOrdem(nova); guardarOpcao(CHAVE_DA_ORDEM_DA_BOLSA, nova)
    }}>{ORDENS_DA_BOLSA.map((opcao) => <option key={opcao} value={opcao}>{rotulosDasOrdens[opcao]}</option>)}</SelectField> : null}
    <div className={compacto ? estilos.spaces : estilos.todosOsEspacos} role="group" aria-label="Itens carregados" ref={listaAnimada}>
      {visivel.map((item) => <Button key={item.id} variant="inventory" icon={<IconeDoJogo icone={item.icone} tamanho={compacto ? 32 : 40} />}
        aria-label={`${item.nome}, quantidade ${item.quantidade}${estaTravado(partida, item.id) ? ', travado' : ''}`} aria-pressed={selecionado === item.id}
        title={`${item.nome} ×${item.quantidade}`} data-compact={compacto ? 'true' : 'false'} onClick={() => { definirSelecionado(item.id); definirErro(null) }}>
        <span>{estaTravado(partida, item.id) ? <><Cadeado /> </> : null}{item.quantidade}</span>
      </Button>)}
      {Array.from({ length: vazio }, (_, indice) => <span className={estilos.emptySlot} key={`vazio-${indice}`} aria-hidden="true" />)}
    </div>
    {!exibido.length ? <p className="atenuado">{termo ? 'Nenhum item com esse nome.' : filtro === "todos" ? 'Sua bolsa está vazia.' : 'Nenhum item nesta categoria.'}</p> : null}
    {selecionadoItem ? <div className={estilos.inspection} aria-live="polite">
      <strong>{compacto ? null : <IconeDoJogo icone={selecionadoItem.icone} tamanho={40} />}{selecionadoItem.nome}</strong>
      {peca && definicao ? (
        <>
          <p>Raridade <span data-tom={obterTomDaRaridade(peca.raridade)}>{rotulosDasRaridades[peca.raridade ?? 'comum']}</span>{valor === null ? '' : ` · ${atributo} ${valor}`}{definicao.combateDaArma ? ` · ${descreverArma(definicao)}` : ''}</p>
          {descreverAfixos(peca) ? <p>{descreverAfixos(peca)}</p> : null}
          {definicao.efeitoUnico ? <p>{descreverEfeitoUnico(definicao)}</p> : null}
          <p>{definicaoEmUso
            ? `Em uso no mesmo espaço: ${definicaoEmUso.nome}${valorEmUso === null ? '' : ` · ${atributo} ${valorEmUso}`}`
            : 'Nenhum equipamento em uso neste espaço.'}</p>
          {compacto || definicao.bonusDeColeta || definicao.efeitoUnico ? null : <MudancasDaPeca linhas={obterMudancasAoVestir(partida, peca)} />}
        </>
      ) : <><p>Quantidade: {selecionadoItem.quantidade}.</p><InformacoesDoItem id={selecionadoItem.id} partida={partida} /></>}
      <div className={estilos.acoesDoItem}>
      {selecionadoItem.tipo === "equipamento" && aoEquipar ? <Button variant="primary" size="sm" disabled={pendente} loading={pendente} onClick={() => void equipar(selecionadoItem.id)}>{pendente ? 'Equipando…' : 'Equipar'}</Button> : null}
      {podeTravar ? <Button variant="secondary" size="sm" disabled={pendente} aria-pressed={estaTravado(partida, selecionadoItem.id)}
        onClick={() => void alternarTrava(selecionadoItem.id)}>{estaTravado(partida, selecionadoItem.id) ? 'Destravar' : 'Travar'}</Button> : null}
      {podeTravar ? <small className="atenuado">{estaTravado(partida, selecionadoItem.id) ? 'Travado: o Mercado não compra.' : 'Travar impede a venda.'}</small> : null}
      </div>
    </div> : exibido.length > 0 ? <p className={estilos.hint}>Escolha um item para ver os detalhes.</p> : null}
    {compacto && itens.length > 8 ? <p className="atenuado">+{itens.length - 8} itens na bolsa completa</p> : null}
    {erro ? <p role="alert" className="informacao-alerta">{erro}</p> : null}
  </div>
}

