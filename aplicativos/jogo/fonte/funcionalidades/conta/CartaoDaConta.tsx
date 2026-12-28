/** @file Grupo "Conta" das Configurações: mostra quem está jogando e permite conectar, desconectar ou sair. */
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { useState } from 'react'
import { Button, Card, Modal } from '@/compartilhado/componentes/interface'
import { TEXTO_DA_SITUACAO, type AcessoDoJogador } from './acessoDoJogador'
import { BotaoDoGoogle, RetratoDaConta } from './PecasDaConta'
import estilos from './CartaoDaConta.module.css'

export type { AcessoDoJogador }

export default function CartaoDaConta({ acesso, indisponivel, aoSair }: { acesso: AcessoDoJogador; indisponivel: boolean; aoSair: () => void }) {
  const { conta, saveNaConta } = acesso
  const [confirmando, definirConfirmando] = useState(false)
  const [apagando, definirApagando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [salvando, definirSalvando] = useState(false)
  const [salvoAs, definirSalvoAs] = useState<string | null>(null)
  async function salvar() {
    definirSalvando(true)
    try { await saveNaConta?.aoSalvar(); definirSalvoAs(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })) }
    finally { definirSalvando(false) }
  }
  async function apagar() {
    definirApagando(true)
    definirErro(null)
    try { await saveNaConta?.aoApagar(); definirConfirmando(false) }
    catch { definirErro('Não foi possível apagar agora. Tente de novo.') }
    finally { definirApagando(false) }
  }
  return (
    <Card as="section" className={estilos.cartao} aria-labelledby="configuracoes-conta">
      <h2 id="configuracoes-conta">Conta</h2>
      <div className={estilos.perfil}>
        {conta ? <RetratoDaConta conta={conta} /> : <span className={estilos.convidado}><IconeDoJogo icone="elmo-barbuta" tamanho={36} /></span>}
        <div className={estilos.dados}>
          <strong>{conta ? conta.nome : 'Convidado'}</strong>
          <span>{conta ? conta.email : 'Você está jogando sem conta.'}</span>
          {conta ? <span className={estilos.conectado} data-tom="ganho">✓ Conectado com o Google</span> : null}
        </div>
      </div>
      {saveNaConta ? (
        <div className={estilos.levar}>
          <p className={estilos.situacao} role="status" data-situacao={saveNaConta.situacao}>{saveNaConta.situacao === 'em-dia' && salvoAs ? `Salvo na conta às ${salvoAs}.` : TEXTO_DA_SITUACAO[saveNaConta.situacao]}</p>
          {saveNaConta.situacao === 'sem-sessao' || saveNaConta.situacao === 'conflito' ? null
            : <Button variant="secondary" size="sm" loading={salvando} disabled={salvando} onClick={() => { void salvar() }}>Salvar agora</Button>}
        </div>
      ) : null}
      {saveNaConta?.situacao === 'sem-sessao' ? <BotaoDoGoogle disponibilidade={acesso.disponibilidade} conectando={acesso.conectando} desativado={indisponivel} aoConectar={acesso.aoConectar} /> : null}
      {saveNaConta && saveNaConta.soDoNavegador > 0 && saveNaConta.situacao !== 'sem-sessao' ? (
        <div className={estilos.levar}>
          <p>{saveNaConta.soDoNavegador === 1 ? '1 personagem está só neste navegador.' : `${saveNaConta.soDoNavegador} personagens estão só neste navegador.`}</p>
          <Button variant="secondary" size="sm" onClick={saveNaConta.aoLevar}>Levar para a conta</Button>
        </div>
      ) : null}
      {conta ? null : <BotaoDoGoogle disponibilidade={acesso.disponibilidade} conectando={acesso.conectando} desativado={indisponivel} aoConectar={acesso.aoConectar} />}
      <p className={estilos.nota}>{indisponivel ? 'Indisponível durante combate ou expedição.'
        : conta ? 'Desconectar não apaga seus personagens deste navegador.'
          : 'Conecte seu Gmail para guardar seus personagens na conta e continuar em outro aparelho.'} <a href="/privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a></p>
      <div className={estilos.acoes}>
        {conta ? <Button variant="secondary" disabled={indisponivel} onClick={acesso.aoDesconectar}>Desconectar</Button> : null}
        <Button variant={conta ? 'ghost' : 'secondary'} disabled={indisponivel} onClick={aoSair}>Voltar à tela de entrada</Button>
        {saveNaConta && saveNaConta.situacao !== 'sem-sessao' ? <Button variant="ghost" disabled={indisponivel} aria-haspopup="dialog" onClick={() => definirConfirmando(true)}>Apagar dados da conta</Button> : null}
      </div>
      {confirmando ? (
        <Modal className={estilos.confirmacao} labelledBy="conta-apagar-titulo" describedBy="conta-apagar-descricao" onClose={() => definirConfirmando(false)}>
          <h2 id="conta-apagar-titulo">Apagar dados da conta?</h2>
          <p id="conta-apagar-descricao">Os personagens guardados na conta serão apagados e você será desconectado. Os que estão neste navegador continuam aqui.</p>
          {erro ? <p role="alert" className={estilos.erro}>{erro}</p> : null}
          <div className={estilos.acoes}>
            <Button variant="secondary" autoFocus onClick={() => definirConfirmando(false)}>Cancelar</Button>
            <Button variant="danger" loading={apagando} disabled={apagando} onClick={() => { void apagar() }}>Apagar da conta</Button>
          </div>
        </Modal>
      ) : null}
    </Card>
  )
}
