import { obterTomDaVida, obterTomDoDesfecho } from '@/compartilhado/apresentacao/tons'
import type { PersistirAlteracaoDaPartida } from "@/compartilhado/partida/alteracoesDaPartida"
/** @file Grupo, formação e prévia tática não-canônica até a segunda Masmorra. */
import { useState } from 'react'
import {
  obterDefinicaoDeCarta, obterDefinicaoDeConsumivelDeCombate, obterDefinicaoDeEquipamento,
  obterDefinicaoDeHabilidadeDeCombate, obterDefinicaoDeInimigo, obterDefinicaoDeParceiro,
} from '@paralaxe/conteudo'
import {
  configurarFormacaoDoGrupo, recrutarMira, simularCombateEmGrupo, ID_DE_MIRA,
  type DefinicaoDeParceiroDeCombate, type PartidaLocal, type ResultadoDeCombateEmGrupo,
} from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import estilos from './PainelDeGrupo.module.css'

interface Propriedades {
  partida: PartidaLocal
  aoPersistir: PersistirAlteracaoDaPartida
}
const catalogo = {
  obterDefinicaoDeCarta,
  obterDefinicaoDeEquipamento,
  obterDefinicaoDeHabilidade: obterDefinicaoDeHabilidadeDeCombate,
  obterDefinicaoDeInimigo,
  obterDefinicaoDeConsumivel: obterDefinicaoDeConsumivelDeCombate,
}
/** Combatentes não narrativos usados só para demonstrar Provocação e cura. */
const TREINO: readonly DefinicaoDeParceiroDeCombate[] = [
  { id: 'treino.guardiao', nome: 'Guardião de treinamento', papel: 'guardiao',
    vidaMaxima: 210, defesa: 25, evasao: 95, precisao: 105, poder: 9,
    intervaloDeAcaoEmSegundos: 2.2, chanceDeCritico: 0.03 },
  { id: 'treino.curandeiro', nome: 'Curandeira de treinamento', papel: 'curandeiro',
    vidaMaxima: 100, defesa: 7, evasao: 110, precisao: 100, poder: 12,
    intervaloDeAcaoEmSegundos: 2.6, chanceDeCritico: 0.05 },
]
const NOMES_DOS_MARCOS: Record<PartidaLocal['grupo']['marcoDeMira'], string> = {
  'desconhecida': 'Ainda não encontrada',
  'rastros-na-segunda-masmorra': 'Sinais de uma exploradora',
  'encontro-em-combate': 'Encontro em combate',
  'cooperacao-temporaria': 'Cooperação temporária',
  'divergencia-sobre-monstros': 'Uma divergência registrada',
  'chefe-em-dupla': 'Chefe enfrentado em dupla',
  'reencontro-na-taverna': 'Reencontro na Taverna',
  'recrutavel': 'Recrutamento disponível',
}

export default function PainelDeGrupo({ partida, aoPersistir }: Propriedades) {
  const [ocupado, definirOcupado] = useState(false)
  const [resultado, definirResultado] = useState<ResultadoDeCombateEmGrupo | null>(null)
  const [mensagem, definirTextoDaMensagem] = useState<string | null>(null)
  const [mensagemDeErro, definirMensagemDeErro] = useState(false)
  function definirMensagem(texto: string | null, erro = false) { definirTextoDaMensagem(texto); definirMensagemDeErro(erro) }
  const mira = partida.grupo.parceiros[ID_DE_MIRA]
  const ativos = partida.grupo.idsDosParceirosAtivos
  const disponivel = partida.masmorra.dunLiathFacilConquistado
  const emRisco = Boolean(partida.masmorra.expedicaoAtiva || partida.masmorra.incursaoAutomaticaAtiva)
  const miraConhecida = partida.grupo.marcoDeMira !== 'desconhecida'

  async function alternarMira() {
    if (ocupado || emRisco || !mira?.recrutado) return
    definirOcupado(true)
    try {
      await aoPersistir(atual => {
        const formacao = atual.grupo.idsDosParceirosAtivos
        const novo = formacao.includes(ID_DE_MIRA) ? formacao.filter(id => id !== ID_DE_MIRA) : [...formacao, ID_DE_MIRA]
        return configurarFormacaoDoGrupo(atual, novo, new Date().toISOString())
      }, 'Formação de Grupo atualizada.')
      definirMensagem('Formação salva.')
      definirResultado(null)
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível alterar a formação.', true)
    } finally {
      definirOcupado(false)
    }
  }

  async function tratarRecrutarMira() {
    if (ocupado || emRisco || partida.grupo.marcoDeMira !== 'recrutavel') return
    definirOcupado(true)
    try {
      await aoPersistir(atual => recrutarMira(atual, new Date().toISOString()), 'Mira foi recrutada.')
      definirMensagem('Mira é agora uma parceira recrutada. Escolha incluí-la na formação.')
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível recrutar Mira.', true)
    } finally {
      definirOcupado(false)
    }
  }

  function ensaiar() {
    if (ocupado || !disponivel || emRisco) return
    try {
      const definidos = ativos.map(id => obterDefinicaoDeParceiro(id))
      const membros = definidos.every((p): p is DefinicaoDeParceiroDeCombate => Boolean(p))
        ? definidos.filter((p): p is DefinicaoDeParceiroDeCombate => Boolean(p))
        : []
      // Sem grupo recrutado, demonstra a mecânica com dois combatentes hipotéticos, sem alterar o save.
      const demonstracao = membros.length === 0
      const selecionados = demonstracao ? TREINO : membros
      const simulado = simularCombateEmGrupo(partida, catalogo, 'inimigo.crubach',
        selecionados, Date.now() >>> 0, 90, demonstracao)
      definirResultado(simulado)
      definirMensagem('Treino encerrado.')
    } catch (erro) {
      definirMensagem(erro instanceof Error ? erro.message : 'Não foi possível fazer o treino.', true)
    }
  }

  return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="grupo-titulo">
      <div className="telaDoJogo-tituloDaSecao">
        <h2 id="grupo-titulo" className="destaque-titulo">Grupo</h2>
      </div>
      <div className={estilos.grade ?? ""}>
        <Card appearance="framed" className={estilos.painel ?? ""}>
          <h3>{ativos.length} de 3 parceiros</h3>
          <ol className={estilos.formacao} aria-label="Ordem da formação">
            <li><span>Líder</span><strong>{partida.personagem.nome}</strong></li>
            {[0, 1, 2].map(indice => {
              const id = ativos[indice]
              return <li key={indice}><span>Parceiro {indice + 1}</span><strong>{id ? obterDefinicaoDeParceiro(id)?.nome ?? id : 'Espaço livre'}</strong></li>
            })}
          </ol>
          {miraConhecida ? (
            <>
              <div className="informacao-linhaDeDados">
                <span>Mira</span>
                <strong>{NOMES_DOS_MARCOS[partida.grupo.marcoDeMira]}</strong>
              </div>
              <div className="informacao-linhaDeDados">
                <span>Vínculo</span>
                <strong>{mira?.vinculo ?? 'desconhecido'}</strong>
              </div>
              <p className="atenuado">Ex-soldada e arqueira. Dá ao grupo +5% de chance de golpe crítico.</p>
              {mira?.recrutado ? (
                <Button size="sm" variant="secondary" disabled={ocupado || emRisco} onClick={() => void alternarMira()}>
                  {ativos.includes(ID_DE_MIRA) ? 'Retirar Mira do grupo' : 'Adicionar Mira ao grupo'}
                </Button>
              ) : partida.grupo.marcoDeMira === 'recrutavel' ? (
                <Button size="sm" variant="primary" disabled={ocupado || emRisco} onClick={() => void tratarRecrutarMira()}>Recrutar Mira</Button>
              ) : null}
            </>
          ) : <p className="atenuado">Você ainda luta sem companhia. A primeira parceira chega em uma próxima masmorra.</p>}
        </Card>
        <Card className={estilos.painel ?? ''}>
          <h3>Treino em grupo</h3>
          <p className="atenuado">Uma luta de mentira contra um Crúbach: nada é ganho nem perdido.</p>
          <ul className={estilos.regras}>
            <li>O inimigo ataca quem mais o ameaça.</li>
            <li>Causar dano ameaça muito; curar, um pouco.</li>
            <li>Provocar atrai o inimigo por 3 segundos.</li>
          </ul>
          <Button variant="primary" size="sm" disabled={!disponivel || ocupado || emRisco}
            onClick={ensaiar}>
            Começar treino
          </Button>
          {resultado ? (
            <div className={estilos.resultado ?? ""}>
                            <h3 data-tom={obterTomDoDesfecho(resultado.desfecho)}>{resultado.desfecho === 'vitoria' ? 'Vitória' :
                resultado.desfecho === 'derrota' ? 'Derrota' : 'Tempo esgotado'}</h3>
              <p className="atenuado">
                {resultado.duracaoEmSegundos}s de luta
              </p>
              {resultado.combatentes.map(c => (
                <div className="informacao-linhaDeDados" key={c.id}>
                  <span>{c.nome}</span><strong data-tom={obterTomDaVida(c.vida, c.vidaMaxima)}>{Math.ceil(c.vida)}/{c.vidaMaxima} Vida</strong>
                </div>
              ))}
              <p className="secao-chamada">Quem o inimigo atacou</p>
              <ol className={estilos.log ?? ""}>
                {resultado.registro.filter(e => e.tipo === 'foco' || e.tipo === 'provocacao')
                  .slice(-8).map((entrada, indice) => (
                    <li key={indice}>{entrada.segundo.toFixed(1)}s · {entrada.mensagem}</li>
                  ))}
              </ol>
            </div>
          ) : null}
        </Card>
      </div>
      {mensagem ? <p className="emLinha-mensagem" role={mensagemDeErro ? 'alert' : 'status'}>{mensagem}</p> : null}
    </section>
  )
}

