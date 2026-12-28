/** @file Barras e comandos exibidos durante a luta. Defender é opcional: sem tocar em nada, a luta segue sozinha. */
import { useEffect, useRef } from 'react'
import { GUARDA_ATIVA, type RecursosDeCombate } from '@paralaxe/dominio'
import IconeDoJogo from '@/compartilhado/componentes/jogo/IconeDoJogo'
import { Button } from '@/compartilhado/componentes/interface'
import { obterIconeDoItem } from '@/compartilhado/apresentacao/iconesDosRecursos'
import { obterTomDaVida } from '@/compartilhado/apresentacao/tons'
import type { MomentoDaLuta } from './reproducaoDaLuta'
import type { Luta, VelocidadeDaLuta } from './useLuta'
import estilos from '@/funcionalidades/aventura/masmorra/masmorra.module.css'

export interface PocaoDaLuta { espaco: 0 | 1; idDaDefinicao: string; nome: string; quantidade: number }

function Barra({ nome, valor, maximo, tipo, curta = false }: { curta?: boolean; nome: string; valor: number; maximo: number; tipo: 'vida' | 'parceira' | 'inimigo' | 'folego' | 'mana' }) {
  const atual = Math.max(0, Math.round(valor))
  return (
    <div className={estilos.barra} data-tipo={tipo}>
      <span className={estilos.barraNome}>{nome}</span>
      <span className={estilos.barraValor} data-tom={tipo === 'vida' ? obterTomDaVida(atual, maximo) : undefined}>{curta ? atual : `${atual}/${Math.round(maximo)}`}</span>
      <span className={estilos.barraTrilho}><span style={{ inlineSize: `${Math.min(100, valor / Math.max(1, maximo) * 100)}%` }} /></span>
    </div>
  )
}

export function BarrasDaLuta({ nome, recursos, momento, inimigo, parceira }: {
  /** Antes do primeiro golpe, a vida dela ainda não está no registro. */
  parceira?: { nome: string; vida: number; vidaMaxima: number } | null
  nome: string; recursos: RecursosDeCombate; momento: MomentoDaLuta; inimigo: { nome: string; vidaMaxima: number }
}) {
  const emDupla = parceira && momento.foco
  const golpe = momento.aviso ? `${momento.aviso}!` : emDupla ? 'Próximo golpe:' : 'Próximo golpe'
  const alvo = momento.foco === 'parceira' ? `em ${parceira?.nome}` : 'em você'
  return (
    <div className={estilos.barras} role="group" aria-label="Estado da luta">
      <div>
        <Barra nome={nome} valor={momento.vida} maximo={recursos.vidaMaxima} tipo="vida" />
        <div className={estilos.barrasMenores}>
          <Barra nome="Mana" valor={momento.mana} maximo={recursos.manaMaxima} tipo="mana" curta />
          <Barra nome="Fôlego" valor={momento.folego} maximo={recursos.folegoMaximo} tipo="folego" curta />
        </div>
        {parceira ? <Barra nome={momento.vidaDaParceira === 0 ? `${parceira.nome} recuou` : parceira.nome} valor={momento.vidaDaParceira ?? parceira.vida} maximo={parceira.vidaMaxima} tipo="parceira" /> : null}
      </div>
      <div>
        <Barra nome={inimigo.nome} valor={momento.vidaDoInimigo ?? inimigo.vidaMaxima} maximo={inimigo.vidaMaxima} tipo="inimigo" />
        <div className={estilos.golpe} data-perto={momento.segundosAteOGolpe !== null && momento.segundosAteOGolpe <= GUARDA_ATIVA.janelaPerfeitaEmSegundos} data-aviso={Boolean(momento.aviso)}>
          <span>{emDupla ? `${golpe} ${alvo}` : golpe}</span>
          <span className={estilos.barraTrilho}><span style={{ inlineSize: `${momento.progressoDoGolpe * 100}%` }} /></span>
        </div>
      </div>
    </div>
  )
}

/** `assistindo` mostra só a velocidade: a luta já aconteceu e não aceita decisões. */
export function ComandosDaLuta({ luta, momento, pocoes, assistindo = false }: { luta: Luta; momento: MomentoDaLuta; pocoes: PocaoDaLuta[]; assistindo?: boolean }) {
  const guarda = useRef<HTMLDivElement>(null)
  useEffect(() => { guarda.current?.querySelector('button')?.focus({ preventScroll: true }) }, [])
  if (luta.fase === 'falha') return (
    <div className={estilos.comandos} role="alert">
      <p data-tom="perigo">O resultado da luta não foi salvo.</p>
      <Button variant="primary" onClick={() => void luta.salvar()}>Salvar de novo</Button>
    </div>
  )
  const lutando = luta.fase === 'lutando'
  return (
    <div className={estilos.comandos} data-luta-em-exibicao>
      {assistindo ? null : <div ref={guarda} className={estilos.guarda} data-alvo="guarda">
        {/* aria-disabled mantém o foco no botão durante a recarga. */}
        <Button variant="primary" size="lg" aria-disabled={!lutando || !momento.podeGuardar}
          onClick={() => { if (lutando && momento.podeGuardar) luta.intervir('guarda') }}>
          {momento.recargaDaGuarda > 0 ? `Guarda em ${Math.ceil(momento.recargaDaGuarda)}s` : 'Erguer guarda'}
        </Button>
      </div>}
      {(assistindo ? [] : pocoes).map(pocao => (
        <Button key={pocao.espaco} variant="secondary" disabled={!lutando || pocao.quantidade <= 0} onClick={() => luta.intervir('consumivel', pocao.espaco)}>
          <IconeDoJogo icone={obterIconeDoItem(pocao.idDaDefinicao)} tamanho={24} /> {pocao.nome} ×{pocao.quantidade}
        </Button>
      ))}
      <div className={estilos.velocidades} role="group" aria-label="Velocidade da luta">
        {([1, 2, 4] as VelocidadeDaLuta[]).map(v => (
          <Button key={v} size="sm" variant="filter" aria-pressed={luta.velocidade === v} aria-label={`Velocidade ${v} vezes`} onClick={() => luta.definirVelocidade(v)}>{`${v}×`}</Button>
        ))}
        <Button size="sm" variant="secondary" disabled={!lutando} onClick={luta.pular}>Pular luta</Button>
      </div>
      <p className={estilos.relato} data-tom={luta.fase === 'salvando' ? undefined : momento.tomDaMensagem} role="log" aria-live="polite">{luta.fase === 'salvando' ? 'Salvando resultado…' : momento.ultimaMensagem ?? 'Erga a guarda pouco antes do golpe: no tempo certo, o inimigo fica exposto.'}</p>
    </div>
  )
}
