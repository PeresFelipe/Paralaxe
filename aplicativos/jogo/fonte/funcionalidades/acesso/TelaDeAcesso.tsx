/** @file Primeira tela: entrar como convidado ou com o Google, e a situação da conexão. */
import { useState } from 'react'
import { Button } from '@/compartilhado/componentes/interface'
import { IconeDoJogo } from '@/compartilhado/componentes/jogo'
import { BotaoDoGoogle, RetratoDaConta } from '@/funcionalidades/conta/PecasDaConta'
import CreditosDosRecursos from '@/funcionalidades/creditos/CreditosDosRecursos'
import type { ContaGoogle, DisponibilidadeDoGoogle } from '@/funcionalidades/conta/contaGoogle'
import type { Conexao } from '@/funcionalidades/conta/useConexao'
import { medidor } from '@/funcionalidades/medicao/medidor'
import LogoDoParalaxe from '@/compartilhado/componentes/marca/LogoDoParalaxe'
import CenaDoAcesso from './CenaDoAcesso'
import estilos from './TelaDeAcesso.module.css'

interface Propriedades {
  /** Conta usada na última visita, se houver. */
  conta: ContaGoogle | null
  disponibilidade: DisponibilidadeDoGoogle
  conectando: boolean
  conexao: Conexao
  /** Já existem personagens neste navegador. */
  temPersonagens: boolean
  erro: string | null
  aoContinuar: () => void
  aoConectar: () => void
  aoEntrarComoConvidado: () => void
}

const SITUACOES: Record<Conexao, { titulo: string; convidado: string; conta: string }> = {
  verificando: { titulo: 'Verificando a conexão…', convidado: 'Você já pode entrar.', conta: 'Você já pode entrar.' },
  online: { titulo: 'Online', convidado: 'Com o Google, seu progresso fica na conta.', conta: 'Seu progresso fica guardado na conta.' },
  'sem-internet': { titulo: 'Offline', convidado: 'Sem internet. Jogue como convidado neste navegador.', conta: 'Sem internet. O progresso vai para a conta quando ela voltar.' },
  'sem-servidor': { titulo: 'Conta fora do ar', convidado: 'Jogue como convidado e conecte o Google depois.', conta: 'Pode jogar. O progresso vai para a conta quando ela voltar.' },
}

function SinalDaConexao({ conexao, comConta }: { conexao: Conexao; comConta: boolean }) {
  const situacao = SITUACOES[conexao]
  return (
    <div className={estilos.conexao} data-conexao={conexao} role="status">
      <span className={estilos.sinal} aria-hidden="true"><i /><i /><i /></span>
      <p><strong>{situacao.titulo}</strong><span>{comConta ? situacao.conta : situacao.convidado}</span></p>
    </div>
  )
}

/** Entrada do jogo: conta Google ou convidado. Nenhuma senha passa por aqui. */
export default function TelaDeAcesso({ conta, disponibilidade, conectando, conexao, temPersonagens, erro, aoContinuar, aoConectar, aoEntrarComoConvidado }: Propriedades) {
  const [medicao, definirMedicao] = useState(medidor.estaLigado)
  const semInternet = conexao === 'sem-internet'
  return (
    <main className={estilos.pagina}>
      <a className={estilos.pular} href="#acesso-formulario">Ir para o acesso</a>
      <CenaDoAcesso />
      <div className={estilos.moldura}>
        <section className={estilos.historia} aria-label="Bem-vindo a Paralaxe">
            <div className={estilos.assinatura}>
              <p className={estilos.marca}><LogoDoParalaxe /></p>
            </div>
            <div className={estilos.convite}>
              <p className={estilos.chamada}>Trabalhe, lute e<br />reerga a Cidade Livre.</p>
              <p className={estilos.descricao}>RPG idle em pixel art. Seus ofícios rendem até com o jogo fechado.</p>
            </div>
        </section>
        <section className={estilos.acesso} aria-labelledby="acesso-titulo">
          <div className={estilos.painel}>
          <div className={estilos.conteudo} id="acesso-formulario" tabIndex={-1}>
            <SinalDaConexao conexao={conexao} comConta={conta !== null} />
            <h1 id="acesso-titulo">{conta ? 'Que bom ver você!' : 'Entrar no jogo'}</h1>
            <p className={estilos.introducao}>{conta ? 'Continue de onde parou.' : temPersonagens && disponibilidade === 'pronto' && !semInternet
              ? 'Você já tem personagens aqui. Entre com seu Gmail para guardá-los na sua conta.' : 'Escolha como quer entrar.'}</p>
            {erro ? <p className={estilos.erro} role="alert">{erro}</p> : null}
            {conta ? <>
              <div className={estilos.conta}>
                <RetratoDaConta conta={conta} />
                <div><strong>{conta.nome}</strong><span>{conta.email}</span></div>
              </div>
              <Button className={estilos.entrar} fullWidth size="lg" disabled={conectando} icon={<IconeDoJogo icone="espada-longa" tamanho={24} />} onClick={aoContinuar}>Continuar</Button>
              <div className={estilos.outras}>
                <Button variant="ghost" size="sm" disabled={conectando || semInternet || disponibilidade !== 'pronto'} onClick={aoConectar}>Usar outra conta</Button>
                <Button variant="ghost" size="sm" disabled={conectando} onClick={aoEntrarComoConvidado}>Entrar como convidado</Button>
              </div>
            </> : <>
              <BotaoDoGoogle larguraTotal disponibilidade={disponibilidade} conectando={conectando} desativado={semInternet} aoConectar={aoConectar} />
              <p className={estilos.separador}>ou</p>
              <Button className={estilos.entrar} fullWidth size="lg" disabled={conectando} icon={<IconeDoJogo icone="espada-longa" tamanho={24} />} onClick={aoEntrarComoConvidado}>Entrar como convidado</Button>
            </>}
            <p className={estilos.privacidade}>Convidado salva só neste navegador. <a href="/privacidade">Privacidade</a></p>
            <div className={estilos.medicao}>
              <p role="status">{medicao ? 'O jogo conta visitas e tempo de tela, sem dizer quem você é.' : 'A contagem de visitas está desligada.'}</p>
              <Button variant="ghost" size="sm" onClick={() => { medidor.escolher(!medicao); definirMedicao(medidor.estaLigado()) }}>{medicao ? 'Não contar' : 'Contar'}</Button>
            </div>
          </div>
          <footer className={estilos.rodape}><CreditosDosRecursos /></footer>
          </div>
        </section>
      </div>
    </main>
  )
}
