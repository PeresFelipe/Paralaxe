/** @file Preparo antes do portão: equipamento, técnicas e suprimentos, com os mesmos painéis da cidade. */
import { useState } from 'react'
import { configurarCondicaoDefensiva, configurarEstiloDeCombate, configurarHabilidadesAtivas, type PartidaLocal } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import PreparoDeSuprimentos from '@/funcionalidades/aventura/suprimentos/PreparoDeSuprimentos'
import GradeDoInventario from '@/funcionalidades/inventario/GradeDoInventario'
import EstiloDeLuta from '@/funcionalidades/personagem/tecnicas/EstiloDeLuta'
import PainelDeTecnicas from '@/funcionalidades/personagem/tecnicas/PainelDeTecnicas'
import { equiparNaCapela } from './trocaNaCapela'
import estilos from './PreparoNaCapela.module.css'

const PARTES = [['equipamento', 'Equipamento'], ['tecnicas', 'Técnicas'], ['suprimentos', 'Comidas e poções']] as const

export default function PreparoNaCapela({ partida, aoAlterarPartida }: { partida: PartidaLocal; aoAlterarPartida: PersistirAlteracaoDaPartida }) {
  const [parte, definirParte] = useState<(typeof PARTES)[number][0] | null>(null)
  const alterar = async (mudar: (atual: PartidaLocal, agora: string) => PartidaLocal) => {
    await aoAlterarPartida(atual => mudar(atual, new Date().toISOString()))
  }
  return (
    <section className={estilos.raiz} aria-labelledby="preparo-titulo">
      <Card className={estilos.escolha}>
        <h3 id="preparo-titulo">Preparar-se antes do portão</h3>
        <p className="atenuado">Aqui é seguro: troque o que quiser antes de seguir. O que você achou nesta expedição só pode ser usado depois da volta.</p>
        <div className={estilos.partes} role="group" aria-label="O que preparar">
          {PARTES.map(([id, rotulo]) => (
            <Button key={id} variant="filter" aria-pressed={parte === id} onClick={() => definirParte(parte === id ? null : id)}>{rotulo}</Button>
          ))}
        </div>
      </Card>
      {parte === 'equipamento' ? <Card><GradeDoInventario partida={partida} aoEquipar={id => alterar((atual, agora) => equiparNaCapela(atual, id, agora))} /></Card> : null}
      {parte === 'tecnicas' ? <>
        <EstiloDeLuta partida={partida} aoConfigurar={(estilo, limite) => alterar((atual, agora) => configurarEstiloDeCombate(atual, estilo, limite, agora))} />
        <PainelDeTecnicas partida={partida} aoConfigurar={espacos => alterar((atual, agora) => configurarHabilidadesAtivas(atual, espacos, agora))}
          aoConfigurarCondicao={(id, condicao) => alterar((atual, agora) => configurarCondicaoDefensiva(atual, id, condicao, agora))} />
      </> : null}
      {parte === 'suprimentos' ? <PreparoDeSuprimentos partida={partida} aoAlterarPartida={aoAlterarPartida} /> : null}
    </section>
  )
}
