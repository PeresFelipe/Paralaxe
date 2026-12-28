/** @file Passo entre o login e o jogo: busca os personagens da conta e pergunta só o que o jogo não pode decidir sozinho. */
import { useState } from 'react'
import type { PartidaLocal } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import type { Conflito } from './sincronizacao'
import estilos from './PreparoDaConta.module.css'

export interface Decisoes { conflitos: Conflito[]; semConta: PartidaLocal[] }
interface Propriedades {
  /** Vazio enquanto os personagens estão sendo buscados. */
  decisoes: Decisoes | null
  aoResolver: (conflito: Conflito, manter: 'navegador' | 'conta') => Promise<void>
  aoLevar: (levar: boolean) => Promise<void>
}

const formatarData = (data: string) => new Date(data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export default function PreparoDaConta({ decisoes, aoResolver, aoLevar }: Propriedades) {
  const [ocupado, definirOcupado] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  async function executar(acao: () => Promise<void>) {
    definirOcupado(true)
    definirErro(null)
    try { await acao() }
    catch { definirErro('Não foi possível falar com a sua conta. Confira sua internet e tente de novo.') }
    finally { definirOcupado(false) }
  }
  if (!decisoes) return <main className={estilos.tela}><p role="status">Buscando seus personagens…</p></main>

  const [conflito] = decisoes.conflitos
  const { semConta } = decisoes
  return (
    <main className={estilos.tela}>
      <Card as="section" className={estilos.cartao} aria-labelledby="preparo-titulo">
        {conflito ? <>
          <h1 id="preparo-titulo">Qual {conflito.local.personagem.nome} você quer manter?</h1>
          <p>Este personagem avançou em dois lugares. Só um deles pode continuar; o outro será apagado.</p>
          <div className={estilos.escolhas}>
            {([['navegador', 'Neste navegador', conflito.local], ['conta', 'Na sua conta', conflito.remota.partida]] as const).map(([lado, titulo, partida]) => (
              <div key={lado} className={estilos.escolha}>
                <h2>{titulo}</h2>
                <strong>Nível {partida.personagem.nivel}</strong>
                <span>Salvo em {formatarData(partida.atualizadoEm)}</span>
                <Button variant="secondary" fullWidth disabled={ocupado} aria-label={`Manter este: o que está ${titulo.toLowerCase()}`} onClick={() => { void executar(() => aoResolver(conflito, lado)) }}>Manter este</Button>
              </div>
            ))}
          </div>
        </> : <>
          <h1 id="preparo-titulo">Levar seus personagens para a conta?</h1>
          <p>Eles estão só neste navegador. Na conta, você continua de outro aparelho entrando com o mesmo Gmail.</p>
          <ul className={estilos.lista}>
            {semConta.map(({ idDaPartida, personagem }) => <li key={idDaPartida}><strong>{personagem.nome}</strong><span>Nível {personagem.nivel}</span></li>)}
          </ul>
          <div className={estilos.acoes}>
            <Button variant="primary" loading={ocupado} disabled={ocupado} onClick={() => { void executar(() => aoLevar(true)) }}>Levar para a conta</Button>
            <Button variant="ghost" disabled={ocupado} onClick={() => { void executar(() => aoLevar(false)) }}>Deixar só neste navegador</Button>
          </div>
        </>}
        {erro ? <p role="alert" className={estilos.erro}>{erro}</p> : null}
      </Card>
    </main>
  )
}
