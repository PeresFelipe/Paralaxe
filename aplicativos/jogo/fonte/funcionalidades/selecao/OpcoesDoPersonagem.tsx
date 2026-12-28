/** @file Renomear e excluir um personagem, sempre fora do botão que abre o jogo. Excluir pede confirmação. */
import { useId, useState } from 'react'
import { LIMITE_DO_NOME_DO_PERSONAGEM } from '@paralaxe/dominio'
import { Button, Modal, TextField } from '@/compartilhado/componentes/interface'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import estilos from './OpcoesDoPersonagem.module.css'

export default function OpcoesDoPersonagem({ nome, nivel, avisoDaConta, aoRenomear, aoExcluir }: {
  nome: string
  nivel: number
  avisoDaConta: string | null
  aoRenomear: (nome: string) => Promise<void>
  aoExcluir: () => Promise<void>
}) {
  const [aberta, definirAberta] = useState<'renomear' | 'excluir' | null>(null)
  const [novoNome, definirNovoNome] = useState(nome)
  const { executar, pendente, erro, mensagem, limparMensagem } = useAcaoAssincrona()
  const id = useId()
  const renomeando = aberta === 'renomear'
  const nomeValido = novoNome.trim() !== '' && novoNome.trim() !== nome

  function abrir(qual: 'renomear' | 'excluir') { limparMensagem(); definirNovoNome(nome); definirAberta(qual) }
  function confirmar() {
    if (pendente || (renomeando && !nomeValido)) return
    void executar(async () => {
      if (renomeando) await aoRenomear(novoNome)
      else await aoExcluir()
      definirAberta(null)
    })
  }

  return (
    <div className={estilos.opcoes}>
      <Button variant="ghost" size="sm" aria-haspopup="dialog" aria-label={`Renomear ${nome}`} onClick={() => abrir('renomear')}>Renomear</Button>
      <Button variant="ghost" size="sm" aria-haspopup="dialog" aria-label={`Excluir ${nome}`} onClick={() => abrir('excluir')}>Excluir</Button>
      {aberta ? (
        <Modal className={estilos.janela} labelledBy={`${id}-titulo`} onClose={() => { if (!pendente) definirAberta(null) }}>
          <h2 id={`${id}-titulo`}>{renomeando ? 'Renomear personagem' : `Excluir ${nome}?`}</h2>
          {renomeando ? (
            <TextField label="Nome" autoFocus autoComplete="off" maxLength={LIMITE_DO_NOME_DO_PERSONAGEM} value={novoNome}
              onChange={evento => definirNovoNome(evento.target.value)}
              onKeyDown={evento => { if (evento.key === 'Enter' && !evento.nativeEvent.isComposing) { evento.preventDefault(); confirmar() } }} />
          ) : <>
            <p>O personagem de nível {nivel} e tudo o que ele tem serão apagados. <span data-tom="perigo">Não dá para desfazer.</span></p>
            {avisoDaConta ? <p>{avisoDaConta}</p> : null}
            <p className={estilos.nota}>Se quiser poder voltar atrás, cancele e use “Salvar cópia” antes.</p>
          </>}
          {erro && mensagem ? <p role="alert" className="informacao-alerta">{mensagem}</p> : null}
          <div className={estilos.acoes}>
            <Button variant="secondary" autoFocus={!renomeando} disabled={pendente} onClick={() => definirAberta(null)}>Cancelar</Button>
            <Button variant={renomeando ? 'primary' : 'danger'} loading={pendente} disabled={pendente || (renomeando && !nomeValido)} onClick={confirmar}>
              {renomeando ? 'Salvar nome' : 'Excluir personagem'}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
