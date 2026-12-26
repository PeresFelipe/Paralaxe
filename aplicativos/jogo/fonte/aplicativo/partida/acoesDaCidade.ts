/** @file Comandos da cidade: concluir obra, comprar, vender, ampliar espaço e travar item. */
import {
  obterPrecoDeVendaDoEquipamento, obterPrecoDeVendaDoItem, obterProjetoDaCidade, OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ,
} from '@paralaxe/conteudo'
import {
  alternarTrava, comprarAmpliacaoDeEspaco, comprarOfertaDoMercadoDePnj, concluirProjeto, venderEquipamentoNoMercado, venderPilhaNoMercado, type LugarAmpliavel,
} from '@paralaxe/dominio'
import type { PortasDasAcoes } from './portasDasAcoes'

export function criarAcoesDaCidade({ persistir, agora }: PortasDasAcoes) {
  return {
    tratarConcluirProjeto: async (id: string) => {
      const projeto = obterProjetoDaCidade(id)
      if (!projeto) throw new Error('Projeto de reconstrução desconhecido.')
      await persistir(atual => concluirProjeto(atual, projeto, agora()), `Construção restaurada: ${projeto.nome}.`)
    },
    tratarComprarOfertaDoMercado: async (id: string) => {
      const oferta = OFERTAS_INICIAIS_DO_MERCADO_DE_PNJ.find(oferta => oferta.id === id)
      if (!oferta) throw new Error('Oferta do Mercado desconhecida.')
      await persistir(atual => comprarOfertaDoMercadoDePnj(atual, oferta, agora()), `${oferta.nome} comprado por ${oferta.preco} moedas.`)
    },
    tratarAmpliar: async (lugar: LugarAmpliavel) => {
      await persistir(atual => comprarAmpliacaoDeEspaco(atual, lugar, agora()))
    },
    tratarAlternarTrava: async (id: string) => {
      await persistir(atual => alternarTrava(atual, id, agora()))
    },
    tratarVenderPilha: async (id: string, quantidade: number) => {
      await persistir(atual => venderPilhaNoMercado(atual, id, quantidade, obterPrecoDeVendaDoItem(id) ?? 0, agora()))
    },
    tratarVenderEquipamento: async (idDaInstancia: string) => {
      await persistir(atual => {
        const instancia = atual.personagem.itensDeEquipamento.find(item => item.idDaInstancia === idDaInstancia)
        const preco = instancia ? obterPrecoDeVendaDoEquipamento(instancia.idDaDefinicao) : null
        return venderEquipamentoNoMercado(atual, idDaInstancia, preco ?? 0, agora())
      })
    },
  }
}
