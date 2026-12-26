/** @file O que foi achado na expedição e ainda se perde numa derrota. */
import IconeDoJogo from "@/compartilhado/componentes/jogo/IconeDoJogo";
import { Card } from "@/compartilhado/componentes/interface";
import estilos from "./BancadaDaMasmorra.module.css";
import { obterIconeDoEquipamento, obterIconeDoItem } from "@/compartilhado/apresentacao/iconesDosRecursos";
import { rotulosDasRaridades } from "@/compartilhado/apresentacao/rotulosDoJogo";
import { obterTomDaRaridade } from "@/compartilhado/apresentacao/tons";
import { nomearItem } from "./sala/achados";
import { obterDefinicaoDeEquipamento } from "@paralaxe/conteudo";
import type { ExpedicaoNaMasmorra } from "@paralaxe/dominio";

export default function BolsaDaExpedicao({ execucao }: { execucao: ExpedicaoNaMasmorra }) {
  return (
    <Card appearance="framed" className="expedicao-bolsa">
      <h3 data-tom={execucao.bolsaDaExpedicao.length + execucao.equipamentosDaExpedicao.length > 0 ? 'perigo' : undefined}>Em risco na bolsa</h3>
      {execucao.bolsaDaExpedicao.length === 0 &&
      execucao.equipamentosDaExpedicao.length === 0 ? (
        <p className="atenuado">Nada encontrado nesta expedição ainda.</p>
      ) : null}
      {execucao.bolsaDaExpedicao.map((pilha) => (
        <div className={estilos.linhaSaque} key={pilha.idDaDefinicao}>
          <IconeDoJogo icone={obterIconeDoItem(pilha.idDaDefinicao)} tamanho={24} />
          <span>{nomearItem(pilha.idDaDefinicao)}</span>
          <strong>×{pilha.quantidade}</strong>
        </div>
      ))}
      {execucao.equipamentosDaExpedicao.map((item, indice) => (
        <div className={estilos.linhaSaque} key={`${item.idDaDefinicao}-${indice}`}>
          <IconeDoJogo icone={obterIconeDoEquipamento(item.idDaDefinicao)} tamanho={24} />
          <span>{obterDefinicaoDeEquipamento(item.idDaDefinicao)?.nome ?? item.idDaDefinicao}</span>
          <strong data-tom={obterTomDaRaridade(item.raridade)}>{rotulosDasRaridades[item.raridade]}</strong>
        </div>
      ))}
      <p className="risco-texto">
        <strong>Se perder a luta, você perde o que está aqui.</strong>
      </p>
    </Card>
  );
}
