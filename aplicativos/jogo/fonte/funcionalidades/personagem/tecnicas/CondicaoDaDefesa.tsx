/** @file Quando uma técnica defensiva entra na luta: a barra vigiada e o limite. */
import { obterCondicaoDefensiva, type CondicaoDefensiva, type DefinicaoDeHabilidadeDeCombate, type PartidaLocal } from '@paralaxe/dominio'
import { SelectField } from '@/compartilhado/componentes/interface'
import { descreverCondicao } from './tecnicas'
import estilos from './PainelDeTecnicas.module.css'

const PORCENTAGENS = [20, 30, 40, 50, 60, 70, 80, 90]
const RECURSOS = ['vida', 'mana', 'folego'] as const

export default function CondicaoDaDefesa({ partida, tecnica, pendente, aoEscolher }: {
  partida: PartidaLocal; tecnica: DefinicaoDeHabilidadeDeCombate; pendente: boolean; aoEscolher: (condicao: CondicaoDefensiva | null) => void
}) {
  const { condicoesDefensivas, ...preferencias } = partida.combate.preferencias
  const escolhida = condicoesDefensivas?.[tecnica.id]
  const padrao = obterCondicaoDefensiva({ ...partida, combate: { ...partida.combate, preferencias } }, tecnica)
  return (
    <div className={estilos.condicao}>
      <SelectField label="Usar com" aria-label={`${tecnica.nome}: quando usar`} disabled={pendente}
        value={escolhida ? `${escolhida.recurso}:${escolhida.porcentagem}` : ''}
        onChange={evento => {
          const [recurso, porcentagem] = evento.target.value.split(':')
          aoEscolher(recurso ? { recurso: recurso as CondicaoDefensiva['recurso'], porcentagem: Number(porcentagem) } : null)
        }}>
        <option value="">Padrão: {descreverCondicao(padrao)}</option>
        {RECURSOS.flatMap(recurso => PORCENTAGENS.map(porcentagem => (
          <option key={`${recurso}:${porcentagem}`} value={`${recurso}:${porcentagem}`}>{descreverCondicao({ recurso, porcentagem })}</option>
        )))}
      </SelectField>
    </div>
  )
}
