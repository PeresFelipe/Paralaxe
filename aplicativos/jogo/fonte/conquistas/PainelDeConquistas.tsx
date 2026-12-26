/** @file Todas as conquistas: o total, as mais próximas e a lista por assunto. */
import { useEffect, useState } from 'react'
import { CATEGORIAS_DAS_CONQUISTAS, CONQUISTAS, type CategoriaDaConquista, type Conquista } from '@paralaxe/conteudo'
import type { PartidaLocal } from '@paralaxe/dominio'
import { Button, Card, Checkbox, ProgressBar } from '@/components/ui'
import { obterMaisProximas, somarMoedas } from './conquistasLiberadas'
import DesenhoDaConquista from './DesenhoDaConquista'
import estilos from './conquistas.module.css'

const numero = (valor: number) => valor.toLocaleString('pt-BR')

function CartaoDaConquista({ conquista: { id, nome, descricao, alvo, moedas, progresso }, partida, feita, nova }: { conquista: Conquista; partida: PartidaLocal; feita: boolean; nova: boolean }) {
  const atual = feita ? alvo : Math.min(alvo, progresso(partida))
  return (
    <li className={estilos.conquista} data-feita={feita}>
      <DesenhoDaConquista id={id} feita={feita} />
      <div className={estilos.texto}>
        <h3>{nome}{nova ? <span className={estilos.nova}>Nova</span> : null}</h3>
        <p>{descricao}</p>
        {!feita && alvo > 1 ? (
          <div className={estilos.progresso}><ProgressBar max={alvo} value={atual} label={`Progresso: ${nome}`} /><span>{numero(atual)} / {numero(alvo)}</span></div>
        ) : null}
        <p className={estilos.premio} data-tom={feita ? 'ganho' : undefined}>{feita ? `Feita: +${moedas} moedas` : `Prêmio: ${moedas} moedas`}</p>
      </div>
    </li>
  )
}

export default function PainelDeConquistas({ partida, semVer, aoVer }: { partida: PartidaLocal; semVer: readonly string[]; aoVer: () => void }) {
  const [categoria, definirCategoria] = useState<CategoriaDaConquista | null>(null)
  const [soAsQueFaltam, definirSoAsQueFaltam] = useState(false)
  // A marca de nova continua até sair da tela; o número na aba some ao chegar aqui.
  const [novas, definirNovas] = useState<readonly string[]>(semVer)
  useEffect(() => {
    if (!semVer.length) return
    definirNovas(atuais => [...new Set([...atuais, ...semVer])])
    aoVer()
  }, [semVer, aoVer])

  const idsFeitos = new Set(partida.desafios.idsConcluidos)
  const feitas = CONQUISTAS.filter(({ id }) => idsFeitos.has(id))
  const proximas = obterMaisProximas(partida)
  const cartao = (conquista: Conquista) => (
    <CartaoDaConquista key={conquista.id} conquista={conquista} partida={partida} feita={idsFeitos.has(conquista.id)} nova={novas.includes(conquista.id)} />
  )
  const grupos = CATEGORIAS_DAS_CONQUISTAS.map(({ id, nome }) => {
    const todas = CONQUISTAS.filter(conquista => conquista.categoria === id)
    return { id, nome, total: todas.length, feitas: todas.filter(conquista => idsFeitos.has(conquista.id)).length, visiveis: todas.filter(conquista => !soAsQueFaltam || !idsFeitos.has(conquista.id)) }
  })
  const mostrados = grupos.filter(({ id, visiveis }) => (categoria === null || id === categoria) && visiveis.length > 0)

  return (
    <div className={estilos.painel}>
      <Card className={estilos.resumo}>
        <h2>{feitas.length} de {CONQUISTAS.length} conquistas</h2>
        <ProgressBar max={CONQUISTAS.length} value={feitas.length} label="Conquistas feitas" />
        <p>{feitas.length ? `Elas já renderam ${numero(somarMoedas(feitas))} moedas. ` : 'Cada uma paga moedas uma vez. '}Algumas também abrem obras na Cidade.</p>
      </Card>

      {proximas.length && categoria === null ? (
        <section className={estilos.grupo} aria-labelledby="conquistas-proximas">
          <h2 id="conquistas-proximas">Mais perto de você</h2>
          <ul className={estilos.lista}>{proximas.map(cartao)}</ul>
        </section>
      ) : null}

      <div className={estilos.filtros}>
        <div className={estilos.categorias} role="group" aria-label="Assunto das conquistas">
          <Button variant="tab" size="sm" aria-pressed={categoria === null} onClick={() => definirCategoria(null)}>Todas</Button>
          {grupos.map(grupo => (
            <Button variant="tab" size="sm" key={grupo.id} aria-pressed={categoria === grupo.id} onClick={() => definirCategoria(grupo.id)}>{grupo.nome}</Button>
          ))}
        </div>
        <Checkbox label="Só as que faltam" checked={soAsQueFaltam} onChange={evento => definirSoAsQueFaltam(evento.target.checked)} />
      </div>

      {mostrados.map(grupo => (
        <section key={grupo.id} className={estilos.grupo} aria-labelledby={`conquistas-${grupo.id}`}>
          <h2 id={`conquistas-${grupo.id}`}>{grupo.nome} <span>{grupo.feitas} de {grupo.total}</span></h2>
          <ul className={estilos.lista}>{grupo.visiveis.map(cartao)}</ul>
        </section>
      ))}
      {mostrados.length ? null : <p className={estilos.vazio}>Nenhuma falta aqui.</p>}
    </div>
  )
}
