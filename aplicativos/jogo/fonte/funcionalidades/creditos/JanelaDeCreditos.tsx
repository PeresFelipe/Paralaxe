/**
 * @file Créditos apresentados a partir do catálogo único de recursos.
 * A janela reúne autoria, origem, adaptações e avisos sem duplicar esses dados no JSX.
 */
import { useId } from 'react'
import catalogo from './catalogoDeCreditos.json'
import estilos from './JanelaDeCreditos.module.css'
import { Button, Modal } from '@/compartilhado/componentes/interface'

type Recurso = (typeof catalogo.recursos)[number]

function LinkExterno({ href, rotulo, children }: { href: string; rotulo?: string; children: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={rotulo ? `${rotulo} (abre em nova aba)` : undefined}>
    {children}{rotulo ? null : <span className={estilos.visuallyHidden}> (abre em nova aba)</span>}
  </a>
}

/** Título, autoria e licença ficam sempre à vista; adaptações e páginas originais abrem ao tocar. */
function Contribuicao({ recurso: { titulo, autores, licenca, contribuicao, modificacoes, origem, avisos, creditosComplementares } }: { recurso: Recurso }) {
  return <li><details className={estilos.contribution}>
    <summary>
      <span className={estilos.authorship}><strong>{titulo}</strong><span>{autores.map(autor => autor.nome).join(', ')}</span></span>
      <span className={estilos.license}>{licenca.nome}</span>
    </summary>
    <div className={estilos.description}>
      <p>{contribuicao}</p>
      <p className={estilos.adaptation}>{modificacoes}</p>
      <div className={estilos.references}>
        {autores.map(autor => autor.url ? <LinkExterno key={autor.nome} href={autor.url}>{autor.nome}</LinkExterno> : null)}
        {licenca.url ? <LinkExterno href={licenca.url} rotulo={`Licença ${licenca.nome} · ${titulo}`}>Licença</LinkExterno> : null}
        {origem ? <LinkExterno href={origem} rotulo={`Página original · ${titulo}`}>Página original</LinkExterno> : null}
        {avisos.map(aviso => <LinkExterno key={aviso.url} href={aviso.url} rotulo={`${aviso.rotulo} · ${titulo}`}>{aviso.rotulo}</LinkExterno>)}
      </div>
      {creditosComplementares.map(credito => <div key={credito.url} className={estilos.complementaryOrigin}>
        <p><LinkExterno href={credito.url}>{credito.nome}</LinkExterno>{' · '}<LinkExterno href={credito.urlLicenca}>{credito.licenca}</LinkExterno></p>
        <p>{credito.observacao}</p>
      </div>)}
    </div>
  </details></li>
}

/** Modal acessível com título exclusivo e devolução do foco ao elemento que o abriu. */
export default function JanelaDeCreditos({ aoFechar }: { aoFechar: () => void }) {
  const id = useId()

  // O portal coloca o diálogo fora da navegação lateral, evitando recortes ou
  // ocultação herdada de contêineres responsivos. Modal centraliza foco, Escape e portal.
  return <Modal className={estilos.dialog} labelledBy={`${id}-titulo`} describedBy={`${id}-descricao`} closeOnBackdropClick onClose={aoFechar}>
    <header className={estilos.header}>
      <div>
        <p className={estilos.brand}>Paralaxe</p>
        <h2 id={`${id}-titulo`}>Créditos e licenças</h2>
        <p id={`${id}-descricao`}>Arte, autoria e contribuições que dão vida à jornada.</p>
      </div>
      <Button variant="secondary" size="sm" aria-label="Fechar créditos" onClick={aoFechar}>Fechar</Button>
    </header>
    <div className={estilos.content} tabIndex={0} role="region" aria-label="Contribuições ao Paralaxe">
      {catalogo.grupos.map((grupo) => {
        const recursos = catalogo.recursos.filter((recurso) => recurso.grupo === grupo.id)
        // O mesmo nome faz o navegador fechar um grupo quando outro abre.
        return <details key={grupo.id} name={id} className={estilos.group}>
          <summary><h3>{grupo.titulo}</h3><span>{recursos.length}</span></summary>
          {grupo.id === 'referencias' ? <p className={estilos.adaptation}>Trechos de código MIT adaptados de Universal-AI, IktahMetrics, Idle Game Template e Skill Issue Chronicles, com as licenças completas abaixo. Os demais projetos são referências conceituais; nenhum asset foi copiado.</p> : null}
          <ul className={estilos.list}>{recursos.map((recurso) => <Contribuicao key={recurso.id} recurso={recurso} />)}</ul>
        </details>
      })}
      <p className={estilos.thanks}>Obrigado aos artistas e colaboradores por compartilharem seu trabalho.</p>
    </div>
    <footer className={estilos.footer}>
      <span>Cada contribuição mantém seus próprios termos de uso.</span>
      <a href="/creditos/LEIA-ME.txt" target="_blank" rel="noopener noreferrer">Consultar os avisos<span className={estilos.visuallyHidden}> (abre em nova aba)</span> <span aria-hidden="true">↗</span></a>
    </footer>
  </Modal>
}
