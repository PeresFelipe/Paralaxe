/** @file Faixa da lista de personagens: convida quem só tem save no navegador e avisa quando a conta precisa de atenção. */
import { useState } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import { TEXTO_DA_SITUACAO, type AcessoDoJogador } from './acessoDoJogador'
import { BotaoDoGoogle } from './PecasDaConta'
import estilos from './AvisoDaConta.module.css'

const CHAVE_DO_CONVITE = 'paralaxe.ui.convite-da-conta'

function foiDispensado() { try { return localStorage.getItem(CHAVE_DO_CONVITE) === 'dispensado' } catch { return false } }

export default function AvisoDaConta({ acesso, temPersonagens }: { acesso: AcessoDoJogador; temPersonagens: boolean }) {
  const [dispensado, definirDispensado] = useState(foiDispensado)
  const { conta, saveNaConta, disponibilidade, conectando, aoConectar } = acesso
  const botao = <BotaoDoGoogle disponibilidade={disponibilidade} conectando={conectando} aoConectar={aoConectar} />

  if (saveNaConta) {
    const { situacao } = saveNaConta
    if (situacao === 'em-dia' || situacao === 'enviando') return null
    return <aside className={estilos.aviso} role="status"><p>{TEXTO_DA_SITUACAO[situacao]}</p>{situacao === 'sem-sessao' ? botao : null}</aside>
  }
  if (conta || !temPersonagens || dispensado || disponibilidade !== 'pronto') return null

  function dispensar() {
    try { localStorage.setItem(CHAVE_DO_CONVITE, 'dispensado') } catch { /* O convite volta na próxima visita. */ }
    definirDispensado(true)
  }
  return (
    <aside className={estilos.aviso} aria-labelledby="convite-da-conta">
      <div>
        <h2 id="convite-da-conta">Seus personagens estão só neste navegador</h2>
        <p>Agora você pode entrar com seu Gmail para guardá-los na sua conta e continuar em outro aparelho.</p>
      </div>
      <div className={estilos.acoes}>
        {botao}
        <Button variant="ghost" onClick={dispensar}>Agora não</Button>
      </div>
    </aside>
  )
}
