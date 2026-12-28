/** @file Escolha das comidas e poções levadas para a luta. Serve à Estrada Baixa e à expedição. */
import { CONSUMIVEIS_DE_COMBATE } from '@paralaxe/conteudo'
import { configurarEspacoDeConsumivelDeCombate, type PartidaLocal, type RecursoDoLimiarDeCombate } from '@paralaxe/dominio'
import { Button, Card, SelectField, TextField } from '@/compartilhado/componentes/interface'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import { descreverEfeito } from '@/funcionalidades/inventario/informacoesDosItens'
import { contarNaBolsa, LIMITE_PADRAO, obterRecursoPrincipal, podePrepararCuras, prepararCuras } from './suprimentos'
import estilos from './PreparoDeSuprimentos.module.css'

interface Valores { idDaDefinicao?: string | null; recurso?: RecursoDoLimiarDeCombate | null; limiar?: number | null }

export default function PreparoDeSuprimentos({ partida, bloqueado = false, aoAlterarPartida }: {
  partida: PartidaLocal
  bloqueado?: boolean
  aoAlterarPartida: PersistirAlteracaoDaPartida
}) {
  const { executar, pendente, mensagem } = useAcaoAssincrona()
  const { espacosDeConsumiveis } = partida.combate.preferencias
  const temOpcoes = espacosDeConsumiveis.some(({ idDaDefinicao }) => idDaDefinicao)
    || CONSUMIVEIS_DE_COMBATE.some(({ id }) => contarNaBolsa(partida, id) > 0)

  function alterar(indice: 0 | 1, valores: Valores) {
    void executar(async () => {
      await aoAlterarPartida(atual => {
        const espaco = atual.combate.preferencias.espacosDeConsumiveis[indice]
        const id = valores.idDaDefinicao === undefined ? espaco.idDaDefinicao : valores.idDaDefinicao
        // Item escolhido em espaço vazio já sai pronto para ser usado sozinho.
        const recurso = valores.recurso !== undefined ? valores.recurso
          : id && !espaco.idDaDefinicao ? obterRecursoPrincipal(id) : espaco.recursoDeUsoAutomatico
        const limiar = recurso ? valores.limiar ?? espaco.porcentagemDoLimiarDeUsoAutomatico ?? LIMITE_PADRAO : null
        return configurarEspacoDeConsumivelDeCombate(atual, indice, id, recurso, limiar, new Date().toISOString())
      }, 'Comidas e poções atualizadas.')
    })
  }

  return (
    <Card as="section" className={`${estilos.raiz} secao-espacamento`} aria-labelledby="consumiveis-titulo" data-alvo="suprimentos">
      <div className={estilos.topo}>
        <h3 id="consumiveis-titulo">Comidas e poções</h3>
        {podePrepararCuras(partida) ? (
          <Button variant="secondary" size="sm" disabled={bloqueado || pendente} loading={pendente}
            onClick={() => void executar(async () => { await aoAlterarPartida(atual => prepararCuras(atual, new Date().toISOString()), 'Poções prontas para a luta.') })}>
            Preparar para mim
          </Button>
        ) : null}
      </div>
      {mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
      {temOpcoes ? (
        <>
          <p className="atenuado">Só o que estiver aqui é usado na luta. O herói usa sozinho quando a barra escolhida baixar até o limite.</p>
          {espacosDeConsumiveis.map((espaco, posicao) => {
            const indice = posicao as 0 | 1
            const rotulo = `Item ${indice + 1}`
            const opcoes = CONSUMIVEIS_DE_COMBATE.filter(({ id }) => id === espaco.idDaDefinicao || contarNaBolsa(partida, id) > 0)
            return (
              <div className={estilos.item} key={indice}>
                <SelectField label={rotulo} aria-label={rotulo} disabled={bloqueado} value={espaco.idDaDefinicao ?? ''}
                  onChange={evento => alterar(indice, { idDaDefinicao: evento.target.value || null })}>
                  <option value="">Nenhum</option>
                  {opcoes.map(({ id, nome }) => <option key={id} value={id}>{nome} ×{contarNaBolsa(partida, id)} ({descreverEfeito(id)})</option>)}
                </SelectField>
                {espaco.idDaDefinicao ? (
                  <SelectField label="Usar quando baixar" aria-label={`${rotulo}: usar quando baixar`} disabled={bloqueado}
                    value={espaco.recursoDeUsoAutomatico ?? ''}
                    onChange={evento => alterar(indice, { recurso: (evento.target.value || null) as RecursoDoLimiarDeCombate | null })}>
                    <option value="">Não usar sozinho</option>
                    <option value="vida">Vida</option>
                    <option value="mana">Mana</option>
                    <option value="folego">Fôlego</option>
                  </SelectField>
                ) : null}
                {espaco.idDaDefinicao && espaco.recursoDeUsoAutomatico ? (
                  <TextField label="Limite (%)" aria-label={`${rotulo}: limite em porcentagem`} type="number" min="1" max="100" disabled={bloqueado}
                    value={espaco.porcentagemDoLimiarDeUsoAutomatico ?? LIMITE_PADRAO}
                    onChange={evento => alterar(indice, { limiar: Number(evento.target.value) })} />
                ) : null}
              </div>
            )
          })}
        </>
      ) : <p className="atenuado">Você não tem nenhuma. Cozinhe na Culinária ou compre no Mercado para usar na luta.</p>}
    </Card>
  )
}
