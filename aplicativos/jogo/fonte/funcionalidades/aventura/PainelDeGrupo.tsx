/** @file Grupo: quem já cruzou o caminho do herói, o que cada parceiro faz na luta e a formação. */
import { useState } from 'react'
import { MIRA } from '@paralaxe/conteudo'
import { configurarFormacaoDoGrupo, ID_DE_MIRA, obterReencontroComMira, type PartidaLocal, type Vinculo } from '@paralaxe/dominio'
import { Button, Card } from '@/compartilhado/componentes/interface'
import type { PersistirAlteracaoDaPartida } from '@/compartilhado/partida/alteracoesDaPartida'
import RetratoDoMorador from '@/funcionalidades/cidade/retratos/RetratoDoMorador'
import estilos from './PainelDeGrupo.module.css'

const NOMES_DOS_VINCULOS: Record<Vinculo, string> = { desconhecido: 'Desconhecida', conhecido: 'Conhecida', aliado: 'Aliada', companheiro: 'Companheira', leal: 'Leal' }
/** Onde a história parou, enquanto ela ainda não faz parte do grupo. */
const SITUACOES: Record<PartidaLocal['grupo']['marcoDeMira'], string> = {
  'desconhecida': '',
  'rastros-na-segunda-masmorra': 'Alguém com botas militares e um arco está em Cill Bháite.',
  'encontro-em-combate': 'Vocês se encontraram em Cill Bháite.',
  'cooperacao-temporaria': 'Vocês têm um acordo: juntos até o sino de Cill Bháite.',
  'divergencia-sobre-monstros': 'Vocês têm um acordo: juntos até o sino de Cill Bháite.',
  'chefe-em-dupla': 'Ela espera na Taverna.',
  'reencontro-na-taverna': 'Ela espera na Taverna.',
  'recrutavel': 'Ela espera na Taverna.',
}

export default function PainelDeGrupo({ partida, aoPersistir, aoIrParaTaverna }: { partida: PartidaLocal; aoPersistir: PersistirAlteracaoDaPartida; aoIrParaTaverna: () => void }) {
  const [ocupado, definirOcupado] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const { grupo, masmorra, personagem } = partida
  const mira = grupo.parceiros[ID_DE_MIRA]
  const conhecida = mira !== undefined && mira.vinculo !== 'desconhecido'
  const ativa = grupo.idsDosParceirosAtivos.includes(ID_DE_MIRA)
  const emRisco = Boolean(masmorra.expedicaoAtiva || masmorra.incursaoAutomaticaAtiva)

  async function alternarMira() {
    if (ocupado || emRisco) return
    definirOcupado(true)
    definirErro(null)
    try {
      await aoPersistir(atual => {
        const formacao = atual.grupo.idsDosParceirosAtivos
        return configurarFormacaoDoGrupo(atual, formacao.includes(ID_DE_MIRA) ? formacao.filter(id => id !== ID_DE_MIRA) : [...formacao, ID_DE_MIRA], new Date().toISOString())
      }, ativa ? 'Mira ficou na cidade.' : 'Mira vai com você.')
    } catch (motivo) { definirErro(motivo instanceof Error ? motivo.message : 'Não foi possível alterar o grupo.') }
    finally { definirOcupado(false) }
  }

  return (
    <section className="funcionalidade-telaDoJogo" aria-labelledby="grupo-titulo">
      <div className="telaDoJogo-tituloDaSecao"><h1 id="grupo-titulo" className="destaque-titulo">Grupo</h1></div>
      <div className={estilos.grade}>
        <Card appearance="framed" className={estilos.painel}>
          <header className={estilos.parceira}>
            {conhecida ? <RetratoDoMorador modo="mira" grande /> : null}
            <div>
              <h2>{conhecida ? 'Mira' : 'Alguém com um arco'}</h2>
              <p>{conhecida ? `Arqueira · ${NOMES_DOS_VINCULOS[mira.vinculo]}` : 'Você só viu rastros.'}</p>
            </div>
          </header>
          {mira?.recrutado ? <>
            <p>{ativa ? `Vai com ${personagem.nome} em Cill Bháite.` : 'Está na cidade, à sua espera.'}</p>
            <Button variant="secondary" disabled={ocupado || emRisco} onClick={() => void alternarMira()}>{ativa ? 'Deixar na cidade' : 'Levar comigo'}</Button>
            {emRisco ? <p className="atenuado">O grupo só muda fora da expedição.</p> : null}
          </> : <p>{SITUACOES[grupo.marcoDeMira]}</p>}
          {obterReencontroComMira(partida) ? <Button variant="primary" onClick={aoIrParaTaverna}>Ir para a Taverna</Button> : null}
          {erro ? <p className="informacao-alerta" role="alert">{erro}</p> : null}
        </Card>
        {conhecida ? <Card className={estilos.painel}>
          <h2>Na luta</h2>
          <ul className={estilos.regras}>
            <li><strong>Olho de Caçadora:</strong> vocês dois ganham +{Math.round(MIRA.bonusDeCriticoParaGrupo * 100)}% de chance de golpe crítico.</li>
            <li><strong>{MIRA.tecnica.nome}:</strong> a cada {MIRA.tecnica.segundosDeRecarga} segundos, um tiro com o dobro da força.</li>
            <li>O inimigo ataca quem mais o ameaça. Erguer a guarda chama o golpe para você.</li>
            <li>Contra dois, os inimigos têm mais Vida e batem mais forte.</li>
            <li>Dún Liath e as estradas você enfrenta sem ela.</li>
          </ul>
        </Card> : null}
      </div>
    </section>
  )
}
