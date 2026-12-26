/** @file Mapa interativo da Cidade Livre: escolher um lugar leva a câmera até ele e abre seu cartão. */
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import CamadaDoClima from '@/funcionalidades/clima/CamadaDoClima'
import FaixaDoClima from '@/funcionalidades/clima/FaixaDoClima'
import { useClima } from '@/funcionalidades/clima/useClima'
import CenarioDoMapa from './CenarioDoMapa'
import { ALTURA_DO_MAPA, enquadrar, LARGURA_DO_MAPA, LUGARES_DO_MAPA, obterDadosDoLugar, type DestinoDoLugar, type IdDoLugar } from './lugaresDoMapa'
import estilos from './MapaVivo.module.css'

export default function MapaVivo({ partida, aoVisitar }: { partida: PartidaLocal; aoVisitar: (destino: DestinoDoLugar) => void }) {
  const [selecionado, definirSelecionado] = useState<IdDoLugar | null>(null)
  const clima = useClima()
  const quadroRef = useRef<HTMLDivElement>(null)
  const trilhoRef = useRef<HTMLDivElement>(null)
  const lugar = LUGARES_DO_MAPA.find(item => item.id === selecionado) ?? null
  const camera = enquadrar(lugar)

  // Fora da tela o mapa congela, para não gastar bateria com o que ninguém vê.
  useEffect(() => {
    const quadro = quadroRef.current
    if (!quadro || typeof IntersectionObserver === 'undefined') return
    const observador = new IntersectionObserver(([entrada]) => { quadro.dataset.parado = entrada?.isIntersecting ? 'nao' : 'sim' })
    observador.observe(quadro)
    return () => observador.disconnect()
  }, [])

  // Centraliza a etiqueta escolhida sem rolar a página.
  useEffect(() => {
    const trilho = trilhoRef.current
    const etiqueta = trilho?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (trilho && etiqueta) trilho.scrollTo({ left: etiqueta.offsetLeft - (trilho.clientWidth - etiqueta.offsetWidth) / 2, behavior: 'smooth' })
  }, [selecionado])

  const transformacao = {
    transform: `translate(${LARGURA_DO_MAPA / 2}px, ${ALTURA_DO_MAPA / 2}px) scale(${camera.zoom}) translate(${-camera.x}px, ${-camera.y}px)`,
  } satisfies CSSProperties

  return (
    <section className={estilos.raiz} aria-label="Mapa vivo da Cidade Livre">
      <div className={estilos.trilho} ref={trilhoRef} role="group" aria-label="Lugares do mapa">
        <Button variant="filter" className={estilos.etiqueta} aria-pressed={!selecionado} onClick={() => definirSelecionado(null)}>Visão geral</Button>
        {LUGARES_DO_MAPA.map(item => (
          <Button key={item.id} variant="filter" className={estilos.etiqueta} aria-pressed={selecionado === item.id}
            icon={<IconeDoJogo icone={item.icone} tamanho={22} />} onClick={() => definirSelecionado(item.id)}>{item.nome}</Button>
        ))}
      </div>
      <div className={estilos.quadro} ref={quadroRef}>
        <svg className={estilos.mapa} viewBox={`0 0 ${LARGURA_DO_MAPA} ${ALTURA_DO_MAPA}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <g className={estilos.camera} style={transformacao}>
            <CenarioDoMapa partida={partida} selecionado={selecionado} aoEscolher={definirSelecionado} />
          </g>
        </svg>
        <CamadaDoClima clima={clima} />
      </div>
      <FaixaDoClima clima={clima} />
      <div aria-live="polite">
        {lugar ? (
          <Card className={estilos.cartao} key={lugar.id}>
            <div className={estilos.titulo}>
              <span className={estilos.emblema}><IconeDoJogo icone={lugar.icone} tamanho={36} /></span>
              <div><h2>{lugar.nome}</h2><p>{lugar.resumo}</p></div>
            </div>
            <dl className={estilos.dados}>
              {obterDadosDoLugar(lugar, partida).map(dado => <div key={dado.rotulo}><dt>{dado.rotulo}</dt><dd>{dado.valor}</dd></div>)}
            </dl>
            <Button variant="primary" fullWidth onClick={() => aoVisitar(lugar.destino)}>{lugar.acao}</Button>
          </Card>
        ) : null}
      </div>
    </section>
  )
}
