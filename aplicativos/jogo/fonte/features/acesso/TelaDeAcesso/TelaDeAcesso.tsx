import { Button } from '@/components/ui'
import { IconeDoJogo } from '@/components/jogo'
import { BotaoDoGoogle, RetratoDaConta } from '@/conta/PecasDaConta'
import CreditosDosRecursos from '@/components/jogo/CreditosDosRecursos'
import type { ContaGoogle, DisponibilidadeDoGoogle } from '@/conta/contaGoogle'
import type { Conexao } from '@/conta/useConexao'
import BrasaoDoParalaxe from '@/vida/BrasaoDoParalaxe'
import LogoDoParalaxe from '@/vida/LogoDoParalaxe'
import CenaDoAcesso from '@/vida/CenaDoAcesso'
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
  const semInternet = conexao === 'sem-internet'
  return (
    <main className={estilos.pagina}>
      <a className={estilos.pular} href="#acesso-formulario">Ir para o acesso</a>
      <CenaDoAcesso />
      <div className={estilos.moldura}>
        <section className={estilos.historia} aria-label="Bem-vindo a Paralaxe">
            <div className={estilos.assinatura}>
              <p className={estilos.marca}><LogoDoParalaxe /></p>
              <p className={estilos.lema}>Um refúgio entre as sombras</p>
            </div>
            <div className={estilos.convite}>
              <span className={estilos.emblema} aria-hidden="true">
                <BrasaoDoParalaxe tamanho={44} />
              </span>
              <p className={estilos.categoria}>Fantasia sombria · RPG idle</p>
              <p className={estilos.chamada}>Cada escolha<br />deixa um legado.</p>
              <p className={estilos.descricao}>Domine seus ofícios. Desbrave ruínas.<br />Reerga a Cidade Livre, no seu ritmo.</p>
            </div>
        </section>
        <section className={estilos.acesso} aria-labelledby="acesso-titulo">
          <div className={estilos.painel}>
          <div className={estilos.conteudo} id="acesso-formulario" tabIndex={-1}>
            <SinalDaConexao conexao={conexao} comConta={conta !== null} />
            <h1 id="acesso-titulo">{conta ? 'Que bom ver você!' : 'Comece sua jornada'}</h1>
            <p className={estilos.introducao}>{conta ? 'Continue de onde parou.' : temPersonagens && disponibilidade === 'pronto' && !semInternet
              ? 'Você já tem personagens aqui. Entre com seu Gmail para guardá-los na sua conta.' : 'Escolha como quer entrar.'}</p>
            {erro ? <p className={estilos.erro} role="alert">{erro}</p> : null}
            {conta ? <>
              <div className={estilos.conta}>
                <RetratoDaConta conta={conta} />
                <div><strong>{conta.nome}</strong><span>{conta.email}</span></div>
              </div>
              <Button className={estilos.entrar} fullWidth size="lg" disabled={conectando} icon={<IconeDoJogo icone="espada-longa" tamanho={24} />} onClick={aoContinuar}>Continuar <span aria-hidden="true">→</span></Button>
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
          </div>
          <footer className={estilos.rodape}><CreditosDosRecursos /></footer>
          </div>
        </section>
      </div>
    </main>
  )
}
