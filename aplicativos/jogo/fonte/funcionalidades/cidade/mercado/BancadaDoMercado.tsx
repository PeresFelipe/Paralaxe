/**
 * @file Interface das compras e vendas no mercado PNJ.
 * Exibe as ofertas do catálogo e o saldo atual; a regra de compra no domínio calcula
 * a nova partida com débito e entrega, que é enviada ao callback de persistência.
 */
import { obterTomDaOcupacao } from '@/compartilhado/apresentacao/tons'
import { rotulosDosEspacos } from "@/compartilhado/apresentacao/rotulosDoJogo";
import { OFERTA_DE_CURA } from '@/funcionalidades/guia/proximoPasso'
import CenaEmPixel from '@/compartilhado/animacao/CenaEmPixel'
import { useState } from 'react'
import { OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ } from '@paralaxe/conteudo'
import { obterUsoDeEspacosDoInventario, obterLimiteDeEspacosDoInventario, type PartidaLocal } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import IconeDoJogo from '@/compartilhado/componentes/jogo/IconeDoJogo'
import { obterIconeDoProduto } from '@/compartilhado/apresentacao/iconesDosRecursos'
import estilos from './BancadaDoMercado.module.css'
import { descreverEfeito } from '@/funcionalidades/inventario/informacoesDosItens'
import VendaNoMercado from './VendaNoMercado'

type PropriedadesDaTelaDeMercado = {
  partida: PartidaLocal
  aoComprarOferta: (idDaOferta: string) => Promise<void>
  aoVenderPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>
  aoVenderEquipamento: (idDaInstancia: string) => Promise<void>
  aoAlternarTrava: (id: string) => Promise<void>
}

/** Mantém apenas mensagem e bloqueio de operação; os produtos e preços vêm do catálogo fixo. */
export default function BancadaDoMercado({ partida, aoComprarOferta, aoVenderPilha, aoVenderEquipamento, aoAlternarTrava }: PropriedadesDaTelaDeMercado) {
  const [mensagem, definirTextoDaMensagem] = useState<string | null>(null)
  const [mensagemDeErro, definirMensagemDeErro] = useState(false)
  function definirMensagem(texto: string | null, erro = false) { definirTextoDaMensagem(texto); definirMensagemDeErro(erro) }
  const usoDaBolsa = obterUsoDeEspacosDoInventario(partida)
  const limiteDaBolsa = obterLimiteDeEspacosDoInventario(partida)
  const [ofertaEmCompra, definirOfertaEmCompra] = useState<string | null>(null)

  /** Resolve o ID da oferta, bloqueia reenvios durante a Promise e só anuncia sucesso depois de salvar. */
  async function comprar(ofertaId: string) {
    if (ofertaEmCompra) return
    const oferta = OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.find((item) => item.id === ofertaId)
    if (!oferta) return

    definirOfertaEmCompra(oferta.id)
    try {
      await aoComprarOferta(oferta.id)
      definirMensagem(`${oferta.nome} comprado por ${oferta.preco} moedas.`)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível concluir a compra.', true)
    } finally {
      definirOfertaEmCompra(null)
    }
  }

  return (
    <section className="funcionalidade-telaDoJogo mercado-telaDoJogo" aria-labelledby="mercado-titulo">
      <div className="telaDoJogo-tituloDaSecao">
        <h2 id="mercado-titulo" className="destaque-titulo">Mercado</h2>
        <span className="atenuado">Bolsa: <span data-tom={obterTomDaOcupacao(usoDaBolsa, limiteDaBolsa)}>{usoDaBolsa} / {limiteDaBolsa} espaços</span></span>
      </div>

      <div className="contexto-arte" aria-hidden="true">
        <CenaEmPixel cena="mercado" />
      </div>
      {mensagem ? <p className="emLinha-mensagem" role={mensagemDeErro ? 'alert' : 'status'}>{mensagem}</p> : null}

      <div className={estilos.offers}>
        {OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.map((oferta) => {
          // O saldo orienta a interface; a capacidade do inventário continua sendo validada pela regra de compra.
          const podePagar = partida.personagem.ouro >= oferta.preco
          const possuido = oferta.produto.tipo === 'equipamento'
            ? partida.personagem.itensDeEquipamento.filter(i => i.idDaDefinicao === oferta.produto.idDaDefinicao).length
            : partida.personagem.inventario.find(i => i.idDaDefinicao === oferta.produto.idDaDefinicao)?.quantidade ?? 0
          const efeito = descreverEfeito(oferta.produto.idDaDefinicao)
          return (
            <Card appearance="soft" className="item-cartao" key={oferta.id} data-alvo={oferta.id === OFERTA_DE_CURA ? 'cura' : undefined}>
              <div className="item-miniatura" aria-hidden="true">
                <IconeDoJogo icone={obterIconeDoProduto(oferta.produto)} alternativa={oferta.nome.slice(0, 1)} />
              </div>
              <div className="item-cartaoCorpo">
                <h3>{oferta.nome}</h3>
                <p className="atenuado">
                  {oferta.produto.tipo === 'equipamento' ? rotulosDosEspacos[oferta.produto.espaco] : `${oferta.produto.quantidade} un.`}
                  {possuido ? ` · você tem ${possuido}` : ''}
                </p>
                {efeito ? <p data-tom="ganho">{efeito}</p> : null}
                {podePagar ? null : <p data-tom="perigo">Faltam {oferta.preco - partida.personagem.ouro} moedas</p>}
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled={ofertaEmCompra !== null || !podePagar}
                loading={ofertaEmCompra === oferta.id}
                aria-label={`Comprar ${oferta.nome} por ${oferta.preco} moedas`}
                onClick={() => void comprar(oferta.id)}
              >
                Comprar · {oferta.preco}
              </Button>
            </Card>
          )
        })}
      </div>
      <VendaNoMercado partida={partida} aoVenderPilha={aoVenderPilha} aoVenderEquipamento={aoVenderEquipamento} aoAlternarTrava={aoAlternarTrava} />
    </section>
  )
}

