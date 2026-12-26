/** @file Botões dos caminhos seguintes, com a mesma escolha feita nas portas da cena. */
import { useId, useState } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import { selectAction, selectCell } from '@/terceiros/hexa-battle/selecaoDeAlvos'
import estilos from '@/funcionalidades/aventura/masmorra/BancadaDaMasmorra.module.css'

export interface EscolhaDaMasmorra {
  id: string
  titulo: string
  detalhe: string
  bloqueio?: string
  confirmar?: string
}

export default function EscolhasDaMasmorra({ titulo, escolhas, ocupado, selecionada, aoSelecionar, aoConfirmar }: {
  titulo: string
  escolhas: readonly EscolhaDaMasmorra[]
  ocupado: boolean
  /** Seleção compartilhada com as portas da cena. */
  selecionada: string | null
  aoSelecionar: (id: string | null) => void
  aoConfirmar: (id: string) => Promise<void>
}) {
  const rotulo = useId()
  const [erro, definirErro] = useState(false)
  const escolha = escolhas.find(item => item.id === selecionada && !item.bloqueio)
  const acao = selectAction({
    targets: () => escolhas.filter(item => !item.bloqueio).map(item => item.id),
    execute: aoConfirmar,
  })

  async function confirmar() {
    if (!escolha || ocupado) return
    definirErro(false)
    try {
      await selectCell(acao, escolha.id)
    } catch {
      definirErro(true)
    }
  }

  return <section className={estilos.caminhos} aria-labelledby={rotulo}>
    <h3 id={rotulo}>{titulo}</h3>
    <div data-alvo="rota" className={`${estilos.opcoes} ${escolhas.length > 1 ? estilos.caminhosRamo : ''}`}>
      {escolhas.map(item => <Button
        key={item.id}
        variant="route"
        aria-pressed={escolha?.id === item.id}
        disabled={ocupado || Boolean(item.bloqueio)}
        onClick={() => { definirErro(false); aoSelecionar(item.id) }}
      >
        <strong>{item.titulo}</strong>
        {escolha?.id === item.id && <small aria-hidden="true">Selecionada</small>}
        <small data-tom={item.bloqueio ? 'atencao' : undefined}>{item.bloqueio ?? item.detalhe}</small>
      </Button>)}
    </div>
    <p className="atenuado" role="status">
      {ocupado ? 'Salvando escolha…' : escolha ? `Selecionado: ${escolha.titulo}` : 'Selecione uma opção para continuar.'}
    </p>
    <div className="botao-linhaDeDados" data-alvo="confirmar-rota">
      <Button
        variant="primary"
        disabled={!escolha || ocupado}
        onClick={() => void confirmar()}
      >
        {escolha?.confirmar ?? 'Confirmar escolha'}
      </Button>
      <Button variant="secondary" disabled={ocupado || !escolha} onClick={() => { definirErro(false); aoSelecionar(null) }}>
        Limpar seleção
      </Button>
    </div>
    {erro && <p role="alert" className="informacao-alerta">A escolha não foi salva. Tente novamente.</p>}
  </section>
}
