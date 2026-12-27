/** @file Lista de personagens: continuar, criar, renomear, excluir e guardar ou restaurar uma cópia. */
/** Seleção visual das partidas existentes; nenhuma ação altera os dados salvos até o clique. */
import LogoDoParalaxe from '@/compartilhado/componentes/marca/LogoDoParalaxe'
import type { ReactNode } from 'react'
import { obterLugarDaExpedicao, type IdDaClasseDoPersonagem, type IdDoPresente, type PartidaLocal } from '@paralaxe/dominio'
import { Button, TextField } from '@/compartilhado/componentes/interface'
import OpcoesDoPersonagem from './OpcoesDoPersonagem'
import estilos from './TelaDeSelecaoDePersonagens.module.css'

interface Propriedades {
  partidas: PartidaLocal[]
  mensagem: string | null
  aoCriar: () => void
  aoExportarBackup: () => void
  aoImportarBackup: (arquivo: File) => Promise<void>
  aoCarregar: (id: PartidaLocal['idDaPartida']) => void
  aoRenomear: (id: string, nome: string) => Promise<void>
  aoExcluir: (id: string, nome: string) => Promise<void>
  /** O que acontece com a cópia da conta; nulo quando o personagem só existe aqui. */
  obterAvisoDaExclusao: (id: string) => string | null
  aoSair?: () => void
  saidaIndisponivel: boolean
  obterNomeDaClasse: (id: IdDaClasseDoPersonagem) => string
  obterNomeDoPresente: (id: IdDoPresente) => string
  avisoDoAplicativo?: ReactNode
  avisoDaConta?: ReactNode
}

export default function TelaDeSelecaoDePersonagens({
  partidas, mensagem, aoCriar, aoCarregar, aoSair, saidaIndisponivel, aoExportarBackup, aoImportarBackup,
  aoRenomear, aoExcluir, obterAvisoDaExclusao, obterNomeDaClasse, obterNomeDoPresente, avisoDoAplicativo, avisoDaConta,
}: Propriedades) {
  return (
    <main className={"entrada-estrutura " + estilos.tela}>
      {avisoDoAplicativo}
      <header className={estilos.cabecalho}>
        <div className={estilos.identidade}>
          <p className={estilos.marca}><LogoDoParalaxe /></p>
          <span className={estilos.rotuloMarca}>Sua jornada</span>
        </div>
        <Button variant="primary" size="md" className={estilos.novo} onClick={aoCriar}>
          <span aria-hidden="true">+</span> Novo personagem
        </Button>
      </header>

      <section className={estilos.introducao} aria-labelledby="selecao-titulo">
        <h1 className={estilos.titulo} id="selecao-titulo">Escolha um personagem</h1>
      </section>

      {mensagem ? <p className="emLinha-mensagem" role="status">{mensagem}</p> : null}

      {avisoDaConta}

      {partidas.length > 0 ? (
        <section className={estilos.grade} aria-label="Personagens salvos">
          {partidas.map((partida) => {
            const emExpedicao = partida.masmorra.expedicaoAtiva
            const classe = obterNomeDaClasse(partida.personagem.idDaClasse)
            return (
              <div className={estilos.personagem} key={partida.idDaPartida}>
              <Button
                variant="saveCard"
                className={estilos.cartao}
                data-expedicao={emExpedicao ? 'true' : 'false'}
                aria-label={partida.personagem.nome + ', ' + classe + ' nível ' + partida.personagem.nivel +
                  (emExpedicao ? `. Retomar expedição em ${obterLugarDaExpedicao(partida.masmorra).nome}` : '. Continuar jornada')}
                onClick={() => aoCarregar(partida.idDaPartida)}
              >
                <span className={estilos.detalhes}>
                  <span className={estilos.classe}>{classe}</span>
                  <span className={estilos.nivel}>Nv. {partida.personagem.nivel}</span>
                </span>
                <strong className={estilos.nome}>{partida.personagem.nome}</strong>
                <small className={estilos.presente}>{obterNomeDoPresente(partida.personagem.idDoPresente)}</small>
                <span className={estilos.acao} data-tom={emExpedicao ? 'atencao' : undefined}>
                  {emExpedicao ? `Retomar ${obterLugarDaExpedicao(partida.masmorra).nome}` : 'Continuar jornada'}
                  <span aria-hidden="true">↗</span>
                </span>
              </Button>
              <OpcoesDoPersonagem nome={partida.personagem.nome} nivel={partida.personagem.nivel} avisoDaConta={obterAvisoDaExclusao(partida.idDaPartida)}
                aoRenomear={nome => aoRenomear(partida.idDaPartida, nome)} aoExcluir={() => aoExcluir(partida.idDaPartida, partida.personagem.nome)} />
              </div>
            )
          })}
        </section>
      ) : (
        <div className={estilos.vazio} role="status">
          <p>Você ainda não tem personagens.</p>
          <span>Crie um personagem para começar sua jornada.</span>
        </div>
      )}

      <footer className={estilos.rodape}>
        <div className={estilos.backupActions}>
          <Button variant="secondary" size="sm" onClick={aoExportarBackup} disabled={partidas.length === 0}>Salvar cópia</Button>
          <TextField
            label="Restaurar cópia"
            type="file"
            accept="application/json,.json"
            aria-label="Restaurar cópia: escolher arquivo"
            className={estilos.importBackup ?? ''}
            onChange={evento => {
              const arquivo = evento.currentTarget.files?.[0]
              if (arquivo) void aoImportarBackup(arquivo)
              evento.currentTarget.value = ''
            }}
          />
        </div>
        {aoSair ? (
          <Button variant="ghost" className={estilos.sair} disabled={saidaIndisponivel} onClick={aoSair}>
            Voltar à tela de entrada
          </Button>
        ) : null}
      </footer>
    </main>
  )
}
