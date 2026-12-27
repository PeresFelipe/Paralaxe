/** @file Venda do que está na bolsa. Peças em uso, itens travados e itens de história ficam de fora. */
import { useState } from 'react'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { Button, Card } from '@/compartilhado/componentes/interface'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import { useListaAnimada } from '@/compartilhado/animacao/useListaAnimada'
import { obterIconeDoEquipamento, obterIconeDoItem } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { rotulosDasRaridades, rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo'
import { agruparPecas } from '@/funcionalidades/inventario/agruparPecas'
import { medirPeca, medirPilha, ordenarBolsa } from '@/funcionalidades/inventario/ordemDaBolsa'
import Organizar, { useOrdemDaBolsa } from '@/funcionalidades/inventario/Organizar'
import EscolhaDeQuantidade from '@/funcionalidades/inventario/EscolhaDeQuantidade'
import Cadeado from '@/funcionalidades/inventario/Cadeado'
import { obterTomDaRaridade } from '@/compartilhado/apresentacao/tons'
import { obterDefinicaoDeEquipamento, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem } from '@paralaxe/conteudo'
import { calcularValorDeVenda, estaTravado, type PartidaLocal } from '@paralaxe/dominio'
import estilos from './VendaNoMercado.module.css'

interface PropriedadesDaVenda {
  partida: PartidaLocal
  aoVenderPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>
  aoVenderEquipamento: (idDaInstancia: string) => Promise<void>
  aoAlternarTrava: (id: string) => Promise<void>
}

const contarMoedas = (valor: number) => `${valor.toLocaleString('pt-BR')} ${valor === 1 ? 'moeda' : 'moedas'}`

/** Lista só o que está na bolsa e o Mercado compra. Peças em uso e itens de história ficam de fora. */
export default function VendaNoMercado({ partida, aoVenderPilha, aoVenderEquipamento, aoAlternarTrava }: PropriedadesDaVenda) {
  const { executar, pendente, mensagem, erro } = useAcaoAssincrona()
  const listaAnimada = useListaAnimada()
  const [ordem, definirOrdem] = useOrdemDaBolsa()
  const [confirmando, definirConfirmando] = useState<string | null>(null)
  const [escolhendo, definirEscolhendo] = useState<string | null>(null)
  const { inventario, itensDeEquipamento, equipamento } = partida.personagem
  const emUso = new Set(Object.values(equipamento))
  const pilhas = inventario.flatMap(({ idDaDefinicao, quantidade }) => {
    const preco = obterPrecoDeVendaDoItem(idDaDefinicao)
    if (preco === null) return []
    return [{ id: idDaDefinicao, nome: rotulosDosItens[idDaDefinicao] ?? idDaDefinicao, quantidade, preco, valor: calcularValorDeVenda(partida, preco, quantidade) }]
  })
  const emEscolha = pilhas.find(pilha => pilha.id === escolhendo)
  const pecas = agruparPecas(partida, itensDeEquipamento.filter(item => !emUso.has(item.idDaInstancia))).flatMap(({ chave, peca, quantidade }) => {
    const preco = obterPrecoDeVendaDoEquipamento(peca.idDaDefinicao)
    if (preco === null) return []
    return [{ ...peca, chave, peca, quantidade, nome: obterDefinicaoDeEquipamento(peca.idDaDefinicao)?.nome ?? peca.idDaDefinicao, valor: calcularValorDeVenda(partida, preco, 1) }]
  })

  const vender = (id: string, nome: string, quantidade: number, valor: number) =>
    executar(() => aoVenderPilha(id, quantidade), `Você vendeu ${quantidade} de ${nome} por ${contarMoedas(valor)}.`)

  const destravar = (id: string, nome: string) => (
    <Button variant="ghost" size="sm" disabled={pendente} aria-label={`Destravar ${nome}`}
      onClick={() => void executar(() => aoAlternarTrava(id))}>Destravar</Button>
  )

  const linhas = ordenarBolsa([
    ...pilhas.map(({ id, nome, quantidade, valor }) => ({ ...medirPilha(id, quantidade), nome, linha: (
          <div className={estilos.linha} key={id}>
            <IconeDoJogo icone={obterIconeDoItem(id)} tamanho={32} />
            <div className={estilos.nome}><strong>{nome}</strong><small>×{quantidade}{estaTravado(partida, id) ? <> <Cadeado /></> : null}</small></div>
            <div className={estilos.acoes}>
              {estaTravado(partida, id) ? destravar(id, nome) : valor > 0 ? <>
                {quantidade > 1 ? <Button variant="secondary" size="sm" disabled={pendente} aria-haspopup="dialog" aria-label={`Escolher quanto vender de ${nome}`} onClick={() => definirEscolhendo(id)}>Vender…</Button> : null}
                <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Tudo, ${contarMoedas(valor)}: vender ${quantidade} de ${nome}`}
                  onClick={() => void vender(id, nome, quantidade, valor)}>
                  Tudo · {valor.toLocaleString('pt-BR')}
                </Button>
              </> : <small className="atenuado">Junte mais para vender</small>}
            </div>
          </div>
        ) })),
    ...pecas.map(({ idDaInstancia, idDaDefinicao, nome, nivelDeReforco, raridade = 'comum', valor, chave, peca, quantidade }) => ({ ...medirPeca(peca, quantidade), nome, linha: (
          <div className={estilos.linha} key={chave}>
            <IconeDoJogo icone={obterIconeDoEquipamento(idDaDefinicao)} tamanho={32} />
            <div className={estilos.nome}><strong>{nome}</strong><small>{confirmando === idDaInstancia ? 'Vender mesmo? Não dá para desfazer.' : <>+{nivelDeReforco}{raridade === 'comum' ? null : <> · <span data-tom={obterTomDaRaridade(raridade)}>{rotulosDasRaridades[raridade]}</span></>}{quantidade > 1 ? ` · ×${quantidade}` : null}{estaTravado(partida, idDaInstancia) ? <> <Cadeado /></> : null}</>}</small></div>
            <div className={estilos.acoes}>
              {estaTravado(partida, idDaInstancia) ? destravar(idDaInstancia, nome) : confirmando === idDaInstancia ? <>
                <Button variant="secondary" size="sm" disabled={pendente} onClick={() => definirConfirmando(null)}>Cancelar</Button>
                <Button variant="primary" size="sm" disabled={pendente} aria-label={`Confirmar venda de ${nome}`}
                  onClick={() => void executar(async () => { await aoVenderEquipamento(idDaInstancia); definirConfirmando(null) }, `Você vendeu ${nome} por ${contarMoedas(valor)}.`)}>Confirmar</Button>
              </> : <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Vender, ${contarMoedas(valor)}: ${nome}`}
                onClick={() => definirConfirmando(idDaInstancia)}>Vender · {valor.toLocaleString('pt-BR')}</Button>}
            </div>
          </div>
        ) })),
  ], ordem)

  return (
    <Card as="section" className={estilos.raiz} aria-labelledby="venda-titulo">
      <div className={estilos.titulo}>
        <h2 id="venda-titulo">Vender</h2>
        <span>Você tem {contarMoedas(partida.personagem.ouro)}</span>
      </div>
      {mensagem ? <p className="emLinha-mensagem" role={erro ? 'alert' : 'status'}>{mensagem}</p> : null}
      {linhas.length > 1 ? <Organizar ordem={ordem} aoOrganizar={definirOrdem} /> : null}
      <div ref={listaAnimada}>
        {linhas.map(({ linha }) => linha)}
      </div>
      {emEscolha ? <EscolhaDeQuantidade verbo="Vender" nome={emEscolha.nome} maximo={emEscolha.quantidade} aoFechar={() => definirEscolhendo(null)}
        descrever={quantidade => {
          const valor = calcularValorDeVenda(partida, emEscolha.preco, quantidade)
          return valor > 0 ? { texto: `Você recebe ${contarMoedas(valor)}.` } : { texto: 'Isso ainda não vale 1 moeda. Aumente a quantidade.', impede: true }
        }}
        aoConfirmar={async quantidade => { await vender(emEscolha.id, emEscolha.nome, quantidade, calcularValorDeVenda(partida, emEscolha.preco, quantidade)) }} /> : null}
      {linhas.length ? null : <p className="atenuado">Nada para vender. Trabalhe em um ofício e volte com materiais na bolsa.</p>}
    </Card>
  )
}
