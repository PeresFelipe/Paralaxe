import { useState } from 'react'
import { obterTomDaOcupacao } from '@/compartilhado/apresentacao/tons'
import { useAcaoAssincrona } from '@/compartilhado/ganchos/useAcaoAssincrona'
import { useListaAnimada } from '@/compartilhado/animacao/useListaAnimada'
/**
 * @file Consulta e transferência entre mochila e banco da Cidade Livre.
 * A tela mostra capacidades calculadas pelo domínio e envia quantidade ou ID de instância
 * aos callbacks; estoque e validação de espaço permanecem na camada de regras.
 */
import { IconeDoJogo } from "@/compartilhado/componentes/jogo";
import { Button, Card, TextField } from '@/compartilhado/componentes/interface';
import { obterIconeDoEquipamento, obterIconeDoItem } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { rotulosDasRaridades, rotulosDosItens } from '@/compartilhado/apresentacao/rotulosDoJogo';
import { agruparPecas } from '@/funcionalidades/inventario/agruparPecas';
import { medirPeca, medirPilha, ordenarBolsa } from '@/funcionalidades/inventario/ordemDaBolsa';
import Organizar, { useOrdemDaBolsa } from '@/funcionalidades/inventario/Organizar';
import EscolhaDeQuantidade from '@/funcionalidades/inventario/EscolhaDeQuantidade';
import { normalizarParaBusca } from '@/compartilhado/apresentacao/textoDeBusca';
import { obterDefinicaoDeEquipamento } from "@paralaxe/conteudo";
import {
  obterLimiteDeEspacosDoBanco,
  obterProximaAmpliacao,
  obterLimiteDeEspacosDoInventario,
  obterUsoDeEspacosDoBanco,
  obterUsoDeEspacosDoInventario,
  type LugarAmpliavel,
  type PartidaLocal,
} from "@paralaxe/dominio";
import estilos from './PainelDoBanco.module.css';

type PropriedadesDePainelDoBanco = {
  partida: PartidaLocal;
  aoDepositarPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoRetirarPilha: (idDaDefinicao: string, quantidade: number) => Promise<void>;
  aoDepositarEquipamento: (idDaInstancia: string) => Promise<void>;
  aoRetirarEquipamento: (idDaInstancia: string) => Promise<void>;
  aoAmpliar: (lugar: LugarAmpliavel) => Promise<void>;
};

/** A partir desta quantidade, achar um item rolando a lista já é trabalhoso. */
const ITENS_PARA_MOSTRAR_BUSCA = 12;

/** Dois lados com a mesma linha: o que muda é o verbo, a origem e o destino. */
export default function PainelDoBanco({
  partida,
  aoDepositarPilha,
  aoRetirarPilha,
  aoDepositarEquipamento,
  aoRetirarEquipamento,
  aoAmpliar,
}: PropriedadesDePainelDoBanco) {
  const { executar, pendente, mensagem, erro } = useAcaoAssincrona();
  const listaAnimada = useListaAnimada();
  const [ordem, definirOrdem] = useOrdemDaBolsa();
  const [busca, definirBusca] = useState('');
  const [escolha, definirEscolha] = useState<{ verbo: string; nome: string; maximo: number; mover: (quantidade: number) => Promise<void> } | null>(null);
  const { personagem } = partida;
  const equipados = new Set(Object.values(personagem.equipamento));
  const lados = [
    {
      lugar: 'bolsa' as const, titulo: 'Na bolsa', verbo: 'Guardar', vazio: 'Nada para guardar.',
      uso: obterUsoDeEspacosDoInventario(partida), limite: obterLimiteDeEspacosDoInventario(partida),
      pilhas: personagem.inventario,
      // Equipamentos vestidos não aparecem como candidatos ao depósito; o domínio também impede guardá-los enquanto equipados.
      equipamentos: personagem.itensDeEquipamento.filter((item) => !equipados.has(item.idDaInstancia)),
      moverPilha: aoDepositarPilha, moverEquipamento: aoDepositarEquipamento,
    },
    {
      lugar: 'banco' as const, titulo: 'No banco', verbo: 'Retirar', vazio: 'O banco está vazio.',
      uso: obterUsoDeEspacosDoBanco(partida), limite: obterLimiteDeEspacosDoBanco(partida),
      pilhas: personagem.banco.inventario, equipamentos: personagem.banco.itensDeEquipamento,
      moverPilha: aoRetirarPilha, moverEquipamento: aoRetirarEquipamento,
    },
  ];
  const mostrarBusca = lados.some((lado) => lado.pilhas.length + lado.equipamentos.length > ITENS_PARA_MOSTRAR_BUSCA);
  const corresponde = (nome: string) => normalizarParaBusca(nome).includes(normalizarParaBusca(busca));

  return (
    <section className={`funcionalidade-telaDoJogo ${estilos.raiz}`}>
      <div className="telaDoJogo-tituloDaSecao"><h1 className="destaque-titulo">Banco</h1></div>
      {mensagem ? <p className="emLinha-mensagem" role={erro ? "alert" : "status"}>{mensagem}</p> : null}
      {mostrarBusca ? <TextField type="search" label="Procurar item" value={busca} onChange={(evento) => definirBusca(evento.target.value)} /> : null}
      {lados.some(({ pilhas, equipamentos }) => pilhas.length + equipamentos.length > 1) ? <Organizar ordem={ordem} aoOrganizar={definirOrdem} /> : null}
      <div className={estilos.columns}>
        {lados.map(({ lugar, titulo, verbo, vazio, uso, limite, pilhas, equipamentos, moverPilha, moverEquipamento }) => {
          const linhas = ordenarBolsa([
            ...pilhas.map(({ idDaDefinicao, quantidade }) => ({
              chave: idDaDefinicao, ...medirPilha(idDaDefinicao, quantidade), nome: rotulosDosItens[idDaDefinicao] ?? idDaDefinicao, detalhe: `×${quantidade}`,
              icone: obterIconeDoItem(idDaDefinicao),
              acoes: quantidade > 1
                ? [{ rotulo: `${verbo}…`, escolher: () => definirEscolha({ verbo, nome: rotulosDosItens[idDaDefinicao] ?? idDaDefinicao, maximo: quantidade, mover: valor => moverPilha(idDaDefinicao, valor) }) }, { rotulo: 'Tudo', mover: () => moverPilha(idDaDefinicao, quantidade) }]
                : [{ rotulo: verbo, mover: () => moverPilha(idDaDefinicao, 1) }],
            })),
            ...agruparPecas(partida, equipamentos).map(({ chave, quantidade, peca, peca: { idDaDefinicao, idDaInstancia, nivelDeReforco, raridade } }) => ({
              chave, ...medirPeca(peca, quantidade), nome: obterDefinicaoDeEquipamento(idDaDefinicao)?.nome ?? idDaDefinicao, detalhe: [raridade === 'reliquia' ? null : `+${nivelDeReforco}`, raridade && raridade !== 'comum' ? rotulosDasRaridades[raridade] : null, quantidade > 1 ? `×${quantidade}` : null].filter(Boolean).join(' · '),
              icone: obterIconeDoEquipamento(idDaDefinicao),
              acoes: [{ rotulo: verbo, mover: () => moverEquipamento(idDaInstancia) }],
            })),
          ], ordem);
          const ampliacao = obterProximaAmpliacao(partida, lugar);
          const visiveis = linhas.filter((linha) => corresponde(linha.nome));
          return (
            <Card as="section" className={estilos.listCard} key={titulo} aria-label={titulo}>
              <div className={estilos.titulo}>
                <h2>{titulo}</h2>
                <span data-tom={obterTomDaOcupacao(uso, limite)}>{uso} / {limite} espaços</span>
              </div>
              {ampliacao ? (
                <div className={estilos.ampliacao}>
                  <span>Mais {ampliacao.espacos} espaços por {ampliacao.preco} moedas.</span>
                  <Button variant="secondary" size="sm" disabled={pendente || personagem.ouro < ampliacao.preco}
                    aria-label={`Ampliar ${lugar === 'bolsa' ? 'a bolsa' : 'o banco'} em ${ampliacao.espacos} espaços por ${ampliacao.preco} moedas`}
                    onClick={() => void executar(() => aoAmpliar(lugar), `Você ganhou ${ampliacao.espacos} espaços ${lugar === 'bolsa' ? 'na bolsa' : 'no banco'}.`)}>
                    Ampliar
                  </Button>
                </div>
              ) : null}
              <div ref={listaAnimada}>
                {visiveis.map((linha) => (
                  <div className={estilos.row} key={linha.chave}>
                    <IconeDoJogo icone={linha.icone} tamanho={32} />
                    <div className={estilos.nome}><strong>{linha.nome}</strong><small>{linha.detalhe}</small></div>
                    <div className={estilos.acoes}>
                      {linha.acoes.map((acao) => (
                        <Button key={acao.rotulo} variant="secondary" size="sm" disabled={pendente}
                          aria-label={`${acao.rotulo}: ${linha.nome} ${linha.detalhe}`}
                          {...('escolher' in acao ? { 'aria-haspopup': 'dialog' as const, onClick: acao.escolher } : { onClick: () => void executar(acao.mover) })}>{acao.rotulo}</Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {visiveis.length ? null : <p className="atenuado">{linhas.length ? 'Nenhum item com esse nome.' : vazio}</p>}
            </Card>
          );
        })}
      </div>
      {escolha ? <EscolhaDeQuantidade verbo={escolha.verbo} nome={escolha.nome} maximo={escolha.maximo} aoConfirmar={escolha.mover} aoFechar={() => definirEscolha(null)} /> : null}
    </section>
  );
}
