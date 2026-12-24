/** @file Grupo "Conta" das Configurações: mostra quem está jogando e permite conectar, desconectar ou sair. */
import { IconeDoJogo } from '@/components/jogo'
import { Button, Card } from '@/components/ui'
import type { ContaGoogle, DisponibilidadeDoGoogle } from './contaGoogle'
import { BotaoDoGoogle, RetratoDaConta } from './PecasDaConta'
import estilos from './CartaoDaConta.module.css'

export interface AcessoDoJogador {
  /** Vazio para quem entrou como convidado. */
  conta: ContaGoogle | null
  disponibilidade: DisponibilidadeDoGoogle
  conectando: boolean
  aoConectar: () => void
  aoDesconectar: () => void
}

export default function CartaoDaConta({ acesso, indisponivel, aoSair }: { acesso: AcessoDoJogador; indisponivel: boolean; aoSair: () => void }) {
  const { conta } = acesso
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
      {conta ? null : <BotaoDoGoogle disponibilidade={acesso.disponibilidade} conectando={acesso.conectando} desativado={indisponivel} aoConectar={acesso.aoConectar} />}
      <p className={estilos.nota}>{indisponivel ? 'Indisponível durante combate ou expedição.'
        : conta ? 'Desconectar não apaga seus personagens. O progresso fica salvo neste navegador.'
          : 'Conectar não muda seus personagens. O progresso fica salvo neste navegador.'} <a href="/privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a></p>
      <div className={estilos.acoes}>
        {conta ? <Button variant="secondary" disabled={indisponivel} onClick={acesso.aoDesconectar}>Desconectar</Button> : null}
        <Button variant={conta ? 'ghost' : 'secondary'} disabled={indisponivel} onClick={aoSair}>Voltar à tela de entrada</Button>
      </div>
    </Card>
  )
}
