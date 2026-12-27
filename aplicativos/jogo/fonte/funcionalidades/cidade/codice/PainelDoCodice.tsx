/** @file Códice: tudo o que a partida já descobriu, separado por categoria. */
import { useState } from 'react'
import { ENTRADAS_DO_CODICE, obterDefinicaoDeEquipamento, type CategoriaDoCodice } from '@paralaxe/conteudo'
import type { PartidaLocal } from '@paralaxe/dominio'
import { Card, ProgressBar } from '@/compartilhado/componentes/interface'
import InformacoesDoItem from '@/funcionalidades/inventario/InformacoesDoItem'
import { rotulosDosEspacos, rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo'
import estilos from './PainelDoCodice.module.css'

const rotulos: Record<CategoriaDoCodice, string> = { classe: 'Classes', oficio: 'Ofícios', atividade: 'Trabalhos', receita: 'Receitas', material: 'Materiais', equipamento: 'Equipamentos', tecnica: 'Técnicas', inimigo: 'Inimigos', masmorra: 'Masmorras', sala: 'Salas', memoria: 'Memórias da pedra' }
/** Materiais guardam no catálogo só o identificador; o nome de exibição vem dos rótulos do jogo. */
const obterIdDoMaterial = (id: string) => id.replace(/^material\./, '')
const nomear = ({ id, categoria, nome }: (typeof ENTRADAS_DO_CODICE)[number]) => categoria === 'material' ? rotulosDosItens[obterIdDoMaterial(id)] ?? nome : nome
const descrever = ({ id, descricao }: (typeof ENTRADAS_DO_CODICE)[number]) => {
  const peca = id.startsWith('equipamento.') ? obterDefinicaoDeEquipamento(id.slice('equipamento.'.length)) : null
  return peca ? `${rotulosDosEspacos[peca.espaco]}.` : descricao
}
const CATEGORIAS = [...new Set(ENTRADAS_DO_CODICE.map((entrada) => entrada.categoria))]

/** Uma linha por categoria; as entradas só são montadas quando o jogador abre, pois passam de quinhentas. */
export default function PainelDoCodice({ partida }: { partida: PartidaLocal }) {
  const [aberta, definirAberta] = useState<CategoriaDoCodice | null>(null)
  const descobertos = new Set(partida.codice.idsDescobertos)
  return <section className="funcionalidade-telaDoJogo">
    <div className="telaDoJogo-tituloDaSecao"><h1 className="destaque-titulo">Códice</h1></div>
    <Card className={estilos.total}>
      <strong>{descobertos.size} de {ENTRADAS_DO_CODICE.length} descobertas</strong>
      <ProgressBar label="Descobertas" value={descobertos.size} max={ENTRADAS_DO_CODICE.length} />
    </Card>
    <div className={estilos.categorias}>
      {CATEGORIAS.map((categoria) => {
        const entradas = ENTRADAS_DO_CODICE.filter((entrada) => entrada.categoria === categoria)
        const conhecidas = entradas.filter((entrada) => descobertos.has(entrada.id))
        const contagem = <span>{conhecidas.length} / {entradas.length}</span>
        if (!conhecidas.length) return <p key={categoria} className={estilos.vazia}>{rotulos[categoria]}{contagem}</p>
        return <details key={categoria} open={aberta === categoria}>
          <summary onClick={(evento) => { evento.preventDefault(); definirAberta(aberta === categoria ? null : categoria) }}>{rotulos[categoria]}{contagem}</summary>
          {aberta === categoria ? <ul>{conhecidas.map((entrada) => <li key={entrada.id}><strong>{nomear(entrada)}</strong>{categoria === 'material' ? <InformacoesDoItem id={obterIdDoMaterial(entrada.id)} partida={partida} /> : <span>{descrever(entrada)}</span>}</li>)}</ul> : null}
        </details>
      })}
    </div>
  </section>
}
