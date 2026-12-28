/** @file Canvas do lugar. Os botões abaixo da cena oferecem as mesmas criaturas a quem não usa o toque. */
import { useEffect, useRef } from 'react'
import type { IdDaClasseDoPersonagem } from '@paralaxe/dominio'
import { ALTURA_DO_PALCO, LARGURA_DO_PALCO } from '@/funcionalidades/aventura/duelo/motorDoDuelo'
import estilosDaEstrada from '@/funcionalidades/aventura/duelo/estrada.module.css'
import { useMovimentoReduzido } from '@/compartilhado/animacao/useMovimentoReduzido'
import CamadaDoClima from '@/funcionalidades/clima/CamadaDoClima'
import estilosDoClima from '@/funcionalidades/clima/clima.module.css'
import { useClima } from '@/funcionalidades/clima/useClima'
import { ficaAoArLivre, obterCenario } from './lugares'
import { criarCenaDoLugar, type ControleDoLugar, type CriaturaNaCena } from './motorDoLugar'

export default function CenaDoLugar({ classe, idDoCaminho, criaturas, selecionada, aoEscolher }: {
  classe: IdDaClasseDoPersonagem; idDoCaminho: string; criaturas: readonly CriaturaNaCena[]; selecionada: string; aoEscolher: (id: string) => void
}) {
  const tela = useRef<HTMLCanvasElement>(null)
  const cena = useRef<ControleDoLugar | null>(null)
  const atual = useRef({ selecionada, aoEscolher })
  const clima = useClima()
  const reduzido = useMovimentoReduzido()
  useEffect(() => { atual.current = { selecionada, aoEscolher } })
  useEffect(() => {
    if (!tela.current) return
    const controle = criarCenaDoLugar(tela.current, {
      classe, cenario: obterCenario(idDoCaminho), criaturas, reduzido, selecionada: atual.current.selecionada, aoEscolher: id => atual.current.aoEscolher(id),
    })
    cena.current = controle
    return () => { controle.destruir(); cena.current = null }
  }, [classe, criaturas, idDoCaminho, reduzido])
  useEffect(() => { cena.current?.selecionar(selecionada) }, [selecionada])
  return (
    <div className={estilosDoClima.cena}>
      <canvas ref={tela} className={estilosDaEstrada.palco} width={LARGURA_DO_PALCO} height={ALTURA_DO_PALCO} aria-hidden="true" />
      {ficaAoArLivre(idDoCaminho) ? <CamadaDoClima clima={clima} /> : null}
    </div>
  )
}
