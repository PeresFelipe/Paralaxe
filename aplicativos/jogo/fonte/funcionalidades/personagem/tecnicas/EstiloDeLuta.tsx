/**
 * @file O que o herói tenta primeiro e quando ele passa a se defender.
 * As regras têm três valores, mas "misto" e "defensivo" escolhem sempre a mesma técnica: a tela oferece só as duas escolhas que mudam a luta.
 */
import type { EstiloDeCombate, PartidaLocal } from '@paralaxe/dominio'
import { Button, Card, SelectField } from '@/compartilhado/componentes/interface'
import { BotaoDoGlossario } from '@/funcionalidades/glossario/Glossario'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import { rotulosDosEstilos } from '@/compartilhado/apresentacao/rotulosDoJogo'
import estilos from './EstiloDeLuta.module.css'

const LIMITES = [20, 30, 40, 50, 60, 70, 80, 90]
const ESCOLHAS = ['misto', 'agressivo'] as const

export default function EstiloDeLuta({ partida, aoConfigurar }: { partida: PartidaLocal; aoConfigurar: (estilo: EstiloDeCombate, limite: number) => Promise<void> }) {
  const { executar, pendente, erro, mensagem } = useAcaoAssincrona()
  const { estilo, porcentagemDoLimiarDeVidaDefensiva: limite } = partida.combate.preferencias
  const atacaPrimeiro = estilo === 'agressivo'
  const limites = [...new Set([...LIMITES, limite])].toSorted((a, b) => a - b)
  return (
    <Card as="section" className={estilos.raiz} aria-labelledby="estilo-titulo">
      <h2 id="estilo-titulo">Estilo de luta</h2>
      <div className={estilos.escolhas}>
        <div className={estilos.botoes} role="group" aria-label="O que o herói tenta primeiro">
          {ESCOLHAS.map(opcao => (
            <Button key={opcao} variant="filter" aria-pressed={atacaPrimeiro === (opcao === 'agressivo')} disabled={pendente}
              onClick={() => { if (atacaPrimeiro !== (opcao === 'agressivo')) void executar(() => aoConfigurar(opcao, limite)) }}>{rotulosDosEstilos[opcao]}</Button>
          ))}
        </div>
        <SelectField label="Defender com Vida em" value={limite} disabled={pendente} onChange={evento => { const novo = Number(evento.target.value); void executar(() => aoConfigurar(estilo, novo)) }}>
          {limites.map(valor => <option key={valor} value={valor}>{valor}% ou menos</option>)}
        </SelectField>
      </div>
      <p>{atacaPrimeiro
        ? 'Usa os ataques prontos antes das defesas e curas. Os inimigos caem mais rápido, mas quem vive de cura pode sofrer.'
        : 'Com a Vida nesse limite, usa as defesas e curas antes dos ataques.'}</p>
      <BotaoDoGlossario ids={['vida', 'mana', 'folego', 'tecnica', 'espera', 'aviso', 'interromper']} />
      {erro && mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
    </Card>
  )
}
