import { useState } from 'react'
import { IconeDoJogo } from '@/components/jogo'
import { Button, Card } from '@/components/ui'
import { useAcaoAssincrona } from '@/hooks/useAcaoAssincrona'
import { obterIconeDoEquipamento, obterIconeDoItem } from '@/iconesDosRecursos'
import { rotulosDosItens } from '@/rotulosDoJogo'
import { obterDefinicaoDeEquipamento, obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem } from '@paralaxe/conteudo'
import { calcularValorDeVenda, type PartidaLocal } from '@paralaxe/dominio'
import estilos from './VendaNoMercado.module.css'

interface PropriedadesDaVenda {
  partida: PartidaLocal
  aoVenderPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>
  aoVenderEquipamento: (idDaInstancia: string) => Promise<void>
}

const contarMoedas = (valor: number) => `${valor.toLocaleString('pt-BR')} ${valor === 1 ? 'moeda' : 'moedas'}`

/** Lista só o que está na bolsa e o Mercado compra. Peças em uso e itens de história ficam de fora. */
export default function VendaNoMercado({ partida, aoVenderPilha, aoVenderEquipamento }: PropriedadesDaVenda) {
  const { executar, pendente, mensagem, erro } = useAcaoAssincrona()
  const [confirmando, definirConfirmando] = useState<string | null>(null)
  const { inventario, itensDeEquipamento, equipamento } = partida.personagem
  const emUso = new Set(Object.values(equipamento))
  const pilhas = inventario.flatMap(({ idDaDefinicao, quantidade }) => {
    const preco = obterPrecoDeVendaDoItem(idDaDefinicao)
    if (preco === null) return []
    const metade = Math.floor(quantidade / 2)
    const opcoes = [{ rotulo: 'Metade', quantidade: metade }, { rotulo: 'Tudo', quantidade }]
      .map(opcao => ({ ...opcao, valor: calcularValorDeVenda(partida, preco, opcao.quantidade) }))
      .filter(opcao => opcao.valor > 0)
    return [{ id: idDaDefinicao, nome: rotulosDosItens[idDaDefinicao] ?? idDaDefinicao, quantidade, opcoes }]
  })
  const pecas = itensDeEquipamento.flatMap(item => {
    const preco = emUso.has(item.idDaInstancia) ? null : obterPrecoDeVendaDoEquipamento(item.idDaDefinicao)
    if (preco === null) return []
    return [{ ...item, nome: obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome ?? item.idDaDefinicao, valor: calcularValorDeVenda(partida, preco, 1) }]
  })

  return (
    <Card as="section" className={estilos.raiz} aria-labelledby="venda-titulo">
      <div className={estilos.titulo}>
        <h2 id="venda-titulo">Vender</h2>
        <span>Você tem {contarMoedas(partida.personagem.ouro)}</span>
      </div>
      {mensagem ? <p className="emLinha-mensagem" role={erro ? 'alert' : 'status'}>{mensagem}</p> : null}
      {pilhas.map(({ id, nome, quantidade, opcoes }) => (
        <div className={estilos.linha} key={id}>
          <IconeDoJogo icone={obterIconeDoItem(id)} tamanho={32} />
          <div className={estilos.nome}><strong>{nome}</strong><small>×{quantidade}</small></div>
          <div className={estilos.acoes}>
            {opcoes.length ? opcoes.map(opcao => (
              <Button key={opcao.rotulo} variant="secondary" size="sm" disabled={pendente}
                aria-label={`Vender ${opcao.quantidade} de ${nome} por ${contarMoedas(opcao.valor)}`}
                onClick={() => void executar(() => aoVenderPilha(id, opcao.quantidade), `Você vendeu ${opcao.quantidade} de ${nome} por ${contarMoedas(opcao.valor)}.`)}>
                {opcao.rotulo} · {opcao.valor.toLocaleString('pt-BR')}
              </Button>
            )) : <small className="atenuado">Junte mais para vender</small>}
          </div>
        </div>
      ))}
      {pecas.map(({ idDaInstancia, idDaDefinicao, nome, nivelDeReforco, valor }) => (
        <div className={estilos.linha} key={idDaInstancia}>
          <IconeDoJogo icone={obterIconeDoEquipamento(idDaDefinicao)} tamanho={32} />
          <div className={estilos.nome}><strong>{nome}</strong><small>{confirmando === idDaInstancia ? 'Vender mesmo? Não dá para desfazer.' : `+${nivelDeReforco}`}</small></div>
          <div className={estilos.acoes}>
            {confirmando === idDaInstancia ? <>
              <Button variant="secondary" size="sm" disabled={pendente} onClick={() => definirConfirmando(null)}>Cancelar</Button>
              <Button variant="primary" size="sm" disabled={pendente} aria-label={`Confirmar venda de ${nome}`}
                onClick={() => void executar(async () => { await aoVenderEquipamento(idDaInstancia); definirConfirmando(null) }, `Você vendeu ${nome} por ${contarMoedas(valor)}.`)}>Confirmar</Button>
            </> : <Button variant="secondary" size="sm" disabled={pendente} aria-label={`Vender ${nome} por ${contarMoedas(valor)}`}
              onClick={() => definirConfirmando(idDaInstancia)}>Vender · {valor}</Button>}
          </div>
        </div>
      ))}
      {pilhas.length || pecas.length ? null : <p className="atenuado">Nada para vender. Trabalhe em um ofício e volte com materiais na bolsa.</p>}
    </Card>
  )
}
